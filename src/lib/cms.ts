import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { OperationType, auth, db, handleFirestoreError } from './firebase';

// Single fixed administrator Google email (mirrored verbatim in firestore.rules & server.ts)
export const ADMIN_EMAIL = 'truclinh3028@gmail.com';

export function isAdminUser(user: User | null | undefined): boolean {
  return Boolean(
    user &&
      user.emailVerified === true &&
      user.email?.toLowerCase() === ADMIN_EMAIL,
  );
}

export type AccentTone = 'gold' | 'ruby' | 'emerald';
export type PostBadge = 'NONE' | 'NEW' | 'HOT';
export type PostStatus = 'draft' | 'published' | 'hidden';

export interface CmsCategory {
  slug: string;
  titleEn: string;
  titleVi: string;
  description: string;
  coverImage: string;
  accentTone: AccentTone;
  sortOrder: number;
  isFromDb?: boolean;
}

export interface CmsPost {
  id: string;
  title: string;
  coverImage: string;
  shortDescription: string;
  content: string;
  categorySlug: string;
  tags: string[];
  badge: PostBadge;
  externalUrl: string;
  status: PostStatus;
  likesCount: number;
  authorEmail: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface MediaAsset {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
  createdAtMs: number;
}

export const ROYAL_ARTWORK_LIBRARY: Array<{ label: string; url: string }> = [
  { label: 'The Royal Library', url: '/src/assets/images/cat_royal_library_1798034568633.jpg' },
  { label: 'The Poisoned Garden', url: '/src/assets/images/cat_poisoned_apple_1798033678320.jpg' },
  { label: 'The Magic Mirror', url: '/src/assets/images/cat_magic_mirror_1798033679161.jpg' },
  { label: "The Queen's Palace", url: '/src/assets/images/cat_evil_queen_1798033679394.jpg' },
  { label: 'The Enchanted Forest', url: '/src/assets/images/cat_enchanted_forest_1798033682306.jpg' },
  { label: 'The Secret Chamber', url: '/src/assets/images/cat_secret_chamber_1798034569364.jpg' },
  { label: 'Golden Apple Jewel', url: '/src/assets/images/golden_apple_hero_1798033679480.jpg' },
  { label: 'Gothic Royal Castle', url: '/src/assets/images/palace_hero_castle_1798033678396.jpg' },
];

export const DEFAULT_CATEGORIES: CmsCategory[] = [
  {
    slug: 'royal-library',
    titleEn: 'The Royal Library',
    titleVi: 'Thư Viện Hoàng Gia',
    description:
      "A place where the kingdom's stories, secrets, and ancient records are preserved.",
    coverImage: '/src/assets/images/cat_royal_library_1798034568633.jpg',
    accentTone: 'gold',
    sortOrder: 1,
  },
  {
    slug: 'poisoned-garden',
    titleEn: 'The Poisoned Garden',
    titleVi: 'Khu Vườn Táo Độc',
    description:
      'A mysterious garden filled with golden apples, ruby-red apples, and enchanted fruits carrying hidden curses.',
    coverImage: '/src/assets/images/cat_poisoned_apple_1798033678320.jpg',
    accentTone: 'ruby',
    sortOrder: 2,
  },
  {
    slug: 'magic-mirror',
    titleEn: 'The Magic Mirror',
    titleVi: 'Gương Thần',
    description:
      'A mysterious realm of prophecies, secrets, and hidden truths.',
    coverImage: '/src/assets/images/cat_magic_mirror_1798033679161.jpg',
    accentTone: 'gold',
    sortOrder: 3,
  },
  {
    slug: 'queens-palace',
    titleEn: "The Queen's Palace",
    titleVi: 'Cung Điện Hoàng Hậu',
    description:
      'A magnificent royal sanctuary filled with luxury, elegance, power, and mystery.',
    coverImage: '/src/assets/images/cat_evil_queen_1798033679394.jpg',
    accentTone: 'ruby',
    sortOrder: 4,
  },
  {
    slug: 'enchanted-forest',
    titleEn: 'The Enchanted Forest',
    titleVi: 'Khu Rừng Phép Thuật',
    description:
      'A magical fairytale forest filled with mystical creatures and mysterious wonders.',
    coverImage: '/src/assets/images/cat_enchanted_forest_1798033682306.jpg',
    accentTone: 'emerald',
    sortOrder: 5,
  },
  {
    slug: 'secret-chamber',
    titleEn: 'The Secret Chamber',
    titleVi: 'Căn Phòng Bí Mật',
    description:
      'A hidden place where the most extraordinary secrets of the Golden Apple world are kept.',
    coverImage: '/src/assets/images/cat_secret_chamber_1798034569364.jpg',
    accentTone: 'gold',
    sortOrder: 6,
  },
];

const SLUG_PATTERN = /^[a-z0-9\-]+$/;
const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;

export function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function isSafeExternalUrl(url: string): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (trimmed.length > 512) return false;
  return /^https?:\/\/.+/i.test(trimmed);
}

export function isSafeImageUrl(url: string): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (trimmed.length > 512) return false;
  if (/^https?:\/\/.+/i.test(trimmed)) return true;
  return /^\/[^/][a-zA-Z0-9_\-./]*$/.test(trimmed);
}

export function resolveAssetUrl(url: string): string {
  if (!url) return '';
  if (url.startsWith('/src/assets/')) {
    return `.${url}`;
  }
  return url;
}

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    return Number((value as { seconds: number }).seconds) * 1000;
  }
  return 0;
}

function parsePostDoc(id: string, data: Record<string, unknown>): CmsPost {
  const rawTags = Array.isArray(data['tags']) ? data['tags'] : [];
  const tags = rawTags
    .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
    .slice(0, 12);

  return {
    id,
    title: typeof data['title'] === 'string' ? data['title'] : '',
    coverImage: typeof data['coverImage'] === 'string' ? data['coverImage'] : '',
    shortDescription:
      typeof data['shortDescription'] === 'string' ? data['shortDescription'] : '',
    content: typeof data['content'] === 'string' ? data['content'] : '',
    categorySlug:
      typeof data['categorySlug'] === 'string' ? data['categorySlug'] : 'royal-library',
    tags,
    badge:
      data['badge'] === 'NEW' || data['badge'] === 'HOT' ? data['badge'] : 'NONE',
    externalUrl:
      typeof data['externalUrl'] === 'string' ? data['externalUrl'] : '',
    status:
      data['status'] === 'published' || data['status'] === 'hidden'
        ? data['status']
        : 'draft',
    likesCount:
      typeof data['likesCount'] === 'number' && Number.isFinite(data['likesCount'])
        ? Math.max(0, Math.floor(data['likesCount']))
        : 0,
    authorEmail:
      typeof data['authorEmail'] === 'string' ? data['authorEmail'] : ADMIN_EMAIL,
    createdAtMs: toMillis(data['createdAt']),
    updatedAtMs: toMillis(data['updatedAt']),
  };
}

export async function fetchCategories(): Promise<CmsCategory[]> {
  try {
    const q = query(collection(db, 'categories'), limit(50));
    const snap = await getDocs(q);
    const dbMap = new Map<string, CmsCategory>();

    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const slug = typeof d['slug'] === 'string' ? d['slug'] : docSnap.id;
      if (!SLUG_PATTERN.test(slug)) return;
      dbMap.set(slug, {
        slug,
        titleEn: typeof d['titleEn'] === 'string' ? d['titleEn'] : slug,
        titleVi: typeof d['titleVi'] === 'string' ? d['titleVi'] : slug,
        description: typeof d['description'] === 'string' ? d['description'] : '',
        coverImage: typeof d['coverImage'] === 'string' ? d['coverImage'] : '',
        accentTone:
          d['accentTone'] === 'ruby' || d['accentTone'] === 'emerald'
            ? d['accentTone']
            : 'gold',
        sortOrder: typeof d['sortOrder'] === 'number' ? d['sortOrder'] : 99,
        isFromDb: true,
      });
    });

    // Keep the 6 default categories always present, overlaid by DB edits, plus any new CMS categories
    const merged: CmsCategory[] = [];
    for (const def of DEFAULT_CATEGORIES) {
      merged.push(dbMap.get(def.slug) ?? def);
      dbMap.delete(def.slug);
    }
    for (const extra of dbMap.values()) {
      merged.push(extra);
    }

    return merged.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    console.warn('Falling back to default categories:', error);
    return DEFAULT_CATEGORIES;
  }
}

export async function seedDefaultCategories(): Promise<void> {
  const path = 'categories';
  try {
    for (const cat of DEFAULT_CATEGORIES) {
      const ref = doc(db, 'categories', cat.slug);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          slug: cat.slug,
          titleEn: cat.titleEn,
          titleVi: cat.titleVi,
          description: cat.description,
          coverImage: cat.coverImage,
          accentTone: cat.accentTone,
          sortOrder: cat.sortOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCategory(
  input: Omit<CmsCategory, 'isFromDb'>,
  isEdit: boolean,
): Promise<void> {
  const slug = sanitizeSlug(input.slug);
  if (!slug || !SLUG_PATTERN.test(slug)) {
    throw new Error('Slug danh mục không hợp lệ (chỉ gồm chữ thường, số và dấu gạch ngang).');
  }
  const coverImage = input.coverImage.trim().slice(0, 512);
  if (!isSafeImageUrl(coverImage)) {
    throw new Error('Đường dẫn ảnh bìa không hợp lệ.');
  }

  const ref = doc(db, 'categories', slug);
  const docPath = `categories/${slug}`;
  const payload = {
    titleEn: input.titleEn.trim().slice(0, 120),
    titleVi: input.titleVi.trim().slice(0, 120),
    description: input.description.trim().slice(0, 300),
    coverImage,
    accentTone: input.accentTone,
    sortOrder: Math.max(0, Math.min(999, Math.floor(input.sortOrder))),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isEdit) {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, payload);
        return;
      }
    }
    await setDoc(ref, {
      slug,
      ...payload,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function deleteCategory(slug: string): Promise<void> {
  if (!SLUG_PATTERN.test(slug)) return;
  const docPath = `categories/${slug}`;
  try {
    await deleteDoc(doc(db, 'categories', slug));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function fetchPublishedPosts(): Promise<CmsPost[]> {
  const colPath = 'posts';
  try {
    const q = query(
      collection(db, 'posts'),
      where('status', '==', 'published'),
      limit(100),
    );
    const snap = await getDocs(q);
    const items: CmsPost[] = [];
    snap.forEach((docSnap) => {
      items.push(parsePostDoc(docSnap.id, docSnap.data()));
    });
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function fetchAllPostsForAdmin(): Promise<CmsPost[]> {
  const colPath = 'posts';
  try {
    const q = query(collection(db, 'posts'), limit(150));
    const snap = await getDocs(q);
    const items: CmsPost[] = [];
    snap.forEach((docSnap) => {
      items.push(parsePostDoc(docSnap.id, docSnap.data()));
    });
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export interface PostInput {
  title: string;
  coverImage: string;
  shortDescription: string;
  content: string;
  categorySlug: string;
  tags: string[];
  badge: PostBadge;
  externalUrl: string;
  status: PostStatus;
}

function normalizePostInput(input: PostInput) {
  const title = input.title.trim().slice(0, 180);
  if (!title) throw new Error('Vui lòng nhập tiêu đề bài viết.');

  const shortDescription = input.shortDescription.trim().slice(0, 400);
  if (!shortDescription) throw new Error('Vui lòng nhập mô tả ngắn.');

  const coverImage = input.coverImage.trim().slice(0, 512);
  if (!isSafeImageUrl(coverImage)) {
    throw new Error('Đường dẫn ảnh bìa không hợp lệ (chỉ chấp nhận https://, http:// hoặc ảnh đã tải lên).');
  }

  const externalUrl = input.externalUrl.trim().slice(0, 512);
  if (!isSafeExternalUrl(externalUrl)) {
    throw new Error('Liên kết ngoài phải bắt đầu bằng https:// hoặc http://.');
  }

  const categorySlug = sanitizeSlug(input.categorySlug);
  if (!categorySlug) throw new Error('Vui lòng chọn danh mục.');

  const tags = Array.from(
    new Set(
      input.tags
        .map((t) => t.trim().slice(0, 40))
        .filter((t) => t.length > 0),
    ),
  ).slice(0, 12);

  return {
    title,
    coverImage,
    shortDescription,
    content: input.content.trim().slice(0, 12000),
    categorySlug,
    tags,
    badge: input.badge,
    externalUrl,
    status: input.status,
  };
}

export async function createPost(input: PostInput): Promise<string> {
  const clean = normalizePostInput(input);
  const id = `post_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const docPath = `posts/${id}`;

  try {
    await setDoc(doc(db, 'posts', id), {
      ...clean,
      likesCount: 0,
      authorEmail: ADMIN_EMAIL,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updatePost(id: string, input: PostInput): Promise<void> {
  if (!ID_PATTERN.test(id)) throw new Error('Mã bài viết không hợp lệ.');
  const clean = normalizePostInput(input);
  const docPath = `posts/${id}`;

  try {
    await updateDoc(doc(db, 'posts', id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function updatePostStatus(id: string, status: PostStatus): Promise<void> {
  if (!ID_PATTERN.test(id)) return;
  const docPath = `posts/${id}`;
  try {
    await updateDoc(doc(db, 'posts', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deletePost(id: string): Promise<void> {
  if (!ID_PATTERN.test(id)) return;
  const docPath = `posts/${id}`;
  try {
    await deleteDoc(doc(db, 'posts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function checkUserLikedPosts(
  postIds: string[],
  uid: string,
): Promise<Set<string>> {
  const liked = new Set<string>();
  if (!uid || !ID_PATTERN.test(uid)) return liked;

  const limitedIds = postIds.filter((id) => ID_PATTERN.test(id)).slice(0, 30);
  await Promise.all(
    limitedIds.map(async (postId) => {
      try {
        const snap = await getDoc(doc(db, 'posts', postId, 'likes', uid));
        if (snap.exists()) liked.add(postId);
      } catch {
        // Ignore single read failure
      }
    }),
  );
  return liked;
}

export async function togglePostLike(
  postId: string,
  uid: string,
  currentlyLiked: boolean,
): Promise<void> {
  if (!ID_PATTERN.test(postId) || !ID_PATTERN.test(uid)) return;
  const docPath = `posts/${postId}`;
  const postRef = doc(db, 'posts', postId);
  const likeRef = doc(db, 'posts', postId, 'likes', uid);

  try {
    const batch = writeBatch(db);
    if (currentlyLiked) {
      batch.delete(likeRef);
      batch.update(postRef, { likesCount: increment(-1) });
    } else {
      batch.set(likeRef, { ownerId: uid, createdAt: serverTimestamp() });
      batch.update(postRef, { likesCount: increment(1) });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function fetchMediaAssets(): Promise<MediaAsset[]> {
  const colPath = 'media';
  try {
    const q = query(collection(db, 'media'), limit(60));
    const snap = await getDocs(q);
    const assets: MediaAsset[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      if (typeof d['url'] !== 'string' || typeof d['filename'] !== 'string') return;
      assets.push({
        id: docSnap.id,
        url: d['url'],
        filename: d['filename'],
        mimeType: typeof d['mimeType'] === 'string' ? d['mimeType'] : 'image/jpeg',
        sizeBytes: typeof d['sizeBytes'] === 'number' ? d['sizeBytes'] : 0,
        uploadedBy: typeof d['uploadedBy'] === 'string' ? d['uploadedBy'] : ADMIN_EMAIL,
        createdAtMs: toMillis(d['createdAt']),
      });
    });
    return assets.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadMediaFile(file: File): Promise<MediaAsset> {
  if (!auth.currentUser) {
    throw new Error('Vui lòng đăng nhập tài khoản quản trị để tải ảnh lên.');
  }
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
    throw new Error('Chỉ hỗ trợ ảnh định dạng JPG, PNG, WebP hoặc GIF.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Kích thước ảnh tối đa là 5 MB.');
  }

  const dataUrl = await readFileAsDataUrl(file);
  const idToken = await auth.currentUser.getIdToken();

  const resp = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ dataUrl }),
  });

  const payload = (await resp.json()) as {
    url?: string;
    filename?: string;
    mimeType?: string;
    sizeBytes?: number;
    uploadedBy?: string;
    error?: string;
  };

  if (!resp.ok || !payload.url || !payload.filename) {
    throw new Error(payload.error || 'Tải ảnh lên thất bại.');
  }

  const mediaId = `med_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const docPath = `media/${mediaId}`;

  try {
    await setDoc(doc(db, 'media', mediaId), {
      url: payload.url,
      filename: payload.filename,
      mimeType: payload.mimeType || file.type,
      sizeBytes: payload.sizeBytes || file.size,
      uploadedBy: ADMIN_EMAIL,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }

  return {
    id: mediaId,
    url: payload.url,
    filename: payload.filename,
    mimeType: payload.mimeType || file.type,
    sizeBytes: payload.sizeBytes || file.size,
    uploadedBy: ADMIN_EMAIL,
    createdAtMs: Date.now(),
  };
}

export async function deleteMediaAsset(asset: MediaAsset): Promise<void> {
  if (!auth.currentUser) return;
  const idToken = await auth.currentUser.getIdToken();

  if (asset.url.startsWith('/uploads/')) {
    await fetch(`/api/admin/upload/${encodeURIComponent(asset.filename)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${idToken}` },
    });
  }

  const docPath = `media/${asset.id}`;
  try {
    await deleteDoc(doc(db, 'media', asset.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
