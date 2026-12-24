import { initializeApp } from 'firebase/app';
import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  User,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
const facebookProvider = new FacebookAuthProvider();
facebookProvider.addScope('email');
facebookProvider.addScope('public_profile');

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup Firestore connectivity validation
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

// Blueprint validation constants (mirrored verbatim from firebase-blueprint.json)
const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
const SLUG_PATTERN = /^[a-z0-9\-]+$/;
const HTTPS_URL_PATTERN = /^(https:\/\/.*|)$/;

function isValidSlugStr(slug: string): boolean {
  return slug.length >= 1 && slug.length <= 64 && SLUG_PATTERN.test(slug);
}

function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function sanitizePhotoUrl(url: string | null | undefined): string {
  if (!url) return '';
  const trimmed = url.trim().slice(0, 512);
  return HTTPS_URL_PATTERN.test(trimmed) ? trimmed : '';
}

function isValidSafeId(id: string): boolean {
  return id.length >= 1 && id.length <= 128 && ID_PATTERN.test(id);
}

export interface SavedMirrorNote {
  id: string;
  question: string;
  reflection: string;
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signInWithFacebook(): Promise<User> {
  const result = await signInWithPopup(auth, facebookProvider);
  return result.user;
}

export function formatFirebaseAuthError(
  err: unknown,
  providerLabel: 'Google' | 'Facebook',
): string | null {
  const code = (err as { code?: string } | null)?.code;
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return null;
  }
  if (code === 'auth/unauthorized-domain') {
    const host =
      typeof window !== 'undefined' ? window.location.hostname : 'tên miền hiện tại';
    return `Tên miền "${host}" chưa được phép đăng nhập ${providerLabel} trong dự án Firebase "${firebaseConfig.projectId}". Vui lòng thêm "${host}" vào Authentication → Settings → Authorized domains của đúng dự án ${firebaseConfig.projectId}.`;
  }
  if (code === 'auth/popup-blocked') {
    return `Trình duyệt đã chặn cửa sổ đăng nhập ${providerLabel}. Vui lòng cho phép popup cho trang web này.`;
  }
  if (code === 'auth/operation-not-allowed') {
    return `Phương thức đăng nhập ${providerLabel} chưa được bật trong Firebase Console (dự án ${firebaseConfig.projectId}) → Authentication → Sign-in method.`;
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return 'Email này đã được đăng ký bằng phương thức đăng nhập khác (ví dụ Google). Vui lòng đăng nhập bằng phương thức đã dùng trước đó.';
  }
  if (code === 'auth/network-request-failed') {
    return `Không thể kết nối tới dịch vụ ${providerLabel}. Vui lòng kiểm tra mạng và thử lại.`;
  }
  if (code) {
    return `Đăng nhập ${providerLabel} chưa hoàn tất (${code}). Vui lòng thử lại.`;
  }
  return `Đăng nhập ${providerLabel} chưa hoàn tất. Vui lòng thử lại.`;
}

export function formatGoogleAuthError(err: unknown): string | null {
  return formatFirebaseAuthError(err, 'Google');
}

export function formatFacebookAuthError(err: unknown): string | null {
  return formatFirebaseAuthError(err, 'Facebook');
}

export async function signOutGoogle(): Promise<void> {
  await signOut(auth);
}

export async function syncGoogleUserProfile(
  user: User,
  fallbackReduceMotion: boolean,
): Promise<{ reduceMotion: boolean }> {
  if (!isValidSafeId(user.uid)) {
    throw new Error('Mã định danh tài khoản không hợp lệ.');
  }

  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName = sanitizeText(user.displayName || 'Quý khách Hoàng gia', 120) || 'Quý khách Hoàng gia';
  const email = user.email ? sanitizeText(user.email, 254) : undefined;
  const photoURL = sanitizePhotoUrl(user.photoURL);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const detectedProvider = user.providerData.some(
        (p) => p.providerId === 'facebook.com',
      )
        ? 'facebook'
        : 'google';
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName,
        provider: detectedProvider,
        reduceMotion: fallbackReduceMotion,
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (email) payload['email'] = email;
      await setDoc(userRef, payload);
      return { reduceMotion: fallbackReduceMotion };
    }

    const existingData = snap.data();
    const currentReduceMotion =
      typeof existingData['reduceMotion'] === 'boolean'
        ? existingData['reduceMotion']
        : fallbackReduceMotion;

    const updatePayload: Record<string, unknown> = {
      displayName,
      photoURL,
      reduceMotion: currentReduceMotion,
      updatedAt: serverTimestamp(),
    };
    if (email) updatePayload['email'] = email;
    await updateDoc(userRef, updatePayload);
    return { reduceMotion: currentReduceMotion };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updateUserMotionPreference(
  uid: string,
  reduceMotion: boolean,
): Promise<void> {
  if (!isValidSafeId(uid)) return;
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      reduceMotion,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function loadUserBookmarks(uid: string): Promise<string[]> {
  if (!isValidSafeId(uid)) return [];
  const colPath = `users/${uid}/bookmarks`;
  try {
    const q = query(
      collection(db, 'users', uid, 'bookmarks'),
      where('ownerId', '==', uid),
      limit(40),
    );
    const snapshot = await getDocs(q);
    const slugs: string[] = [];
    snapshot.forEach((docSnap) => {
      const raw = docSnap.data()['slug'];
      if (typeof raw === 'string' && isValidSlugStr(raw)) {
        slugs.push(raw);
      }
    });
    return slugs;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveUserBookmark(
  uid: string,
  slug: string,
  titleVi: string,
): Promise<void> {
  if (!isValidSafeId(uid) || !isValidSlugStr(slug)) return;
  const docPath = `users/${uid}/bookmarks/${slug}`;
  try {
    await setDoc(doc(db, 'users', uid, 'bookmarks', slug), {
      ownerId: uid,
      slug,
      titleVi: sanitizeText(titleVi, 120) || slug,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function removeUserBookmark(
  uid: string,
  slug: string,
): Promise<void> {
  if (!isValidSafeId(uid) || !isValidSlugStr(slug)) return;
  const docPath = `users/${uid}/bookmarks/${slug}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bookmarks', slug));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function loadUserMirrorNotes(uid: string): Promise<SavedMirrorNote[]> {
  if (!isValidSafeId(uid)) return [];
  const colPath = `users/${uid}/mirrorNotes`;
  try {
    const q = query(
      collection(db, 'users', uid, 'mirrorNotes'),
      where('ownerId', '==', uid),
      limit(25),
    );
    const snapshot = await getDocs(q);
    const notes: SavedMirrorNote[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (typeof data['question'] === 'string' && typeof data['reflection'] === 'string') {
        notes.push({
          id: docSnap.id,
          question: data['question'],
          reflection: data['reflection'],
        });
      }
    });
    return notes;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveUserMirrorNote(
  uid: string,
  question: string,
  reflection: string,
): Promise<SavedMirrorNote> {
  if (!isValidSafeId(uid)) {
    throw new Error('Mã định danh tài khoản không hợp lệ.');
  }
  const safeId = `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const safeQuestion = sanitizeText(question, 200);
  const safeReflection = sanitizeText(reflection, 500);
  const docPath = `users/${uid}/mirrorNotes/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'mirrorNotes', safeId), {
      ownerId: uid,
      question: safeQuestion,
      reflection: safeReflection,
      createdAt: serverTimestamp(),
    });
    return {
      id: safeId,
      question: safeQuestion,
      reflection: safeReflection,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function removeUserMirrorNote(
  uid: string,
  noteId: string,
): Promise<void> {
  if (!isValidSafeId(uid) || !isValidSafeId(noteId)) return;
  const docPath = `users/${uid}/mirrorNotes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'mirrorNotes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
