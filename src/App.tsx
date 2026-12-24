import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  CmsCategory,
  CmsPost,
  DEFAULT_CATEGORIES,
  checkUserLikedPosts,
  fetchCategories,
  fetchPublishedPosts,
  isAdminUser,
  togglePostLike,
} from './lib/cms';
import {
  SavedMirrorNote,
  auth,
  loadUserBookmarks,
  loadUserMirrorNotes,
  removeUserBookmark,
  removeUserMirrorNote,
  saveUserBookmark,
  saveUserMirrorNote,
  signInWithFacebook,
  signInWithGoogle,
  signOutGoogle,
  syncGoogleUserProfile,
  updateUserMotionPreference,
} from './lib/firebase';
import { ActiveRoute, Navbar } from './components/Navbar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomePage } from './components/HomePage';
import { CategoryListingPage } from './components/CategoryListingPage';
import { AccountPage, AuthUser } from './components/AccountPage';
import { AdminAction, AdminDashboard } from './components/AdminDashboard';
import { PostDetailPage } from './components/PostDetailPage';
import { Footer } from './components/Footer';
import { EnchantedAtmosphere } from './components/EnchantedAtmosphere';

const BOOKMARKS_KEY = 'golden_apple_bookmarks_v1';
const MOTION_KEY = 'golden_apple_reduce_motion_v1';
const SLUG_SAFE = /^[a-z0-9\-]+$/;

function getInitialRoute(): ActiveRoute {
  if (typeof window === 'undefined') return { view: 'welcome' };
  const pathname = window.location.pathname.replace(/\/+$/, '');
  const params = new URLSearchParams(window.location.search);
  const page = params.get('page');
  const slug = params.get('category');
  const postId = params.get('post');

  if (pathname === '/admin' || pathname.endsWith('/admin') || page === 'admin') {
    return { view: 'admin' };
  }
  if (page === 'account') return { view: 'account' };
  if (page === 'home') return { view: 'home' };
  if (postId && /^[a-zA-Z0-9_\-]+$/.test(postId)) {
    return { view: 'post', postId };
  }
  if (slug && SLUG_SAFE.test(slug)) {
    return { view: 'category', slug };
  }
  return { view: 'welcome' };
}

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>(getInitialRoute);
  const [reduceMotion, setReduceMotion] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(MOTION_KEY);
      if (saved !== null) return saved === 'true';
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });

  const [categories, setCategories] = useState<CmsCategory[]>(DEFAULT_CATEGORIES);
  const [publishedPosts, setPublishedPosts] = useState<CmsPost[]>([]);
  const [postsLoading, setPostsLoading] = useState<boolean>(true);
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set());

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(BOOKMARKS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((s): s is string => typeof s === 'string' && SLUG_SAFE.test(s))
        : [];
    } catch {
      return [];
    }
  });

  const [mirrorNotes, setMirrorNotes] = useState<SavedMirrorNote[]>([]);

  const [firebaseAuthReady, setFirebaseAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [facebookUser, setFacebookUser] = useState<AuthUser | null>(null);
  const [fbAuthReady, setFbAuthReady] = useState(false);
  const [facebookConfigured, setFacebookConfigured] = useState(false);
  const [adminInitialAction, setAdminInitialAction] = useState<AdminAction>('manage');
  const [previewPost, setPreviewPost] = useState<CmsPost | null>(null);

  const isAdmin = isAdminUser(firebaseUser);

  const refreshPublicData = useCallback(async () => {
    setPostsLoading(true);
    try {
      const [cats, posts] = await Promise.all([
        fetchCategories(),
        fetchPublishedPosts(),
      ]);
      setCategories(cats);
      setPublishedPosts(posts);
    } catch (err) {
      console.error('Failed to load CMS public data:', err);
    } finally {
      setPostsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const refreshFacebookStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status', { credentials: 'include' });
      if (!res.ok) {
        setFacebookUser(null);
        return;
      }
      const data = (await res.json()) as {
        connected?: boolean;
        user?: AuthUser | null;
        configured?: { facebook?: boolean };
      };
      setFacebookUser(data.connected && data.user ? data.user : null);
      setFacebookConfigured(Boolean(data.configured?.facebook));
    } catch {
      setFacebookUser(null);
    } finally {
      setFbAuthReady(true);
    }
  }, []);

  useEffect(() => {
    void refreshFacebookStatus();
  }, [refreshFacebookStatus]);

  // Auth readiness gate for Firebase Authentication (Google Sign-In)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      if (nextUser && !nextUser.emailVerified) {
        void nextUser
          .reload()
          .catch(() => undefined)
          .finally(() => {
            setFirebaseUser(auth.currentUser ?? nextUser);
            setFirebaseAuthReady(true);
          });
        return;
      }
      setFirebaseUser(nextUser);
      setFirebaseAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load Firestore profile, bookmarks, and Magic Mirror notes once authenticated
  const firebaseUid = firebaseUser?.uid;
  useEffect(() => {
    if (!firebaseAuthReady || !firebaseUser || !firebaseUid) {
      setMirrorNotes([]);
      setLikedPostIds(new Set());
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const profile = await syncGoogleUserProfile(firebaseUser, reduceMotion);
        if (!cancelled) {
          setReduceMotion(profile.reduceMotion);
        }
        const [cloudBookmarks, cloudNotes] = await Promise.all([
          loadUserBookmarks(firebaseUid),
          loadUserMirrorNotes(firebaseUid),
        ]);
        if (!cancelled) {
          setBookmarks(cloudBookmarks);
          setMirrorNotes(cloudNotes);
        }
      } catch (error) {
        console.error('Failed to sync Firebase user data:', error);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseAuthReady, firebaseUid]);

  // Check liked status for currently loaded published posts when signed in
  useEffect(() => {
    if (!firebaseUid || publishedPosts.length === 0) return;
    let cancelled = false;
    (async () => {
      const liked = await checkUserLikedPosts(
        publishedPosts.map((p) => p.id),
        firebaseUid,
      );
      if (!cancelled) setLikedPostIds(liked);
    })();
    return () => {
      cancelled = true;
    };
  }, [firebaseUid, publishedPosts]);

  // Keep browser popstate in sync with /admin and query routes
  useEffect(() => {
    const handlePop = () => setRoute(getInitialRoute());
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion);
    try {
      window.localStorage.setItem(MOTION_KEY, String(reduceMotion));
    } catch {
      // Ignore storage errors
    }
  }, [reduceMotion]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage errors
    }
  }, [bookmarks]);

  const navigate = useCallback((next: ActiveRoute, keepAdminAction = false) => {
    if (next.view === 'admin' && !keepAdminAction) {
      setAdminInitialAction('manage');
    }
    setRoute(next);
    const url = new URL(window.location.href);
    url.search = '';
    if (next.view === 'admin') {
      url.searchParams.set('page', 'admin');
    } else if (next.view === 'home') {
      url.searchParams.set('page', 'home');
    } else if (next.view === 'account') {
      url.searchParams.set('page', 'account');
    } else if (next.view === 'category') {
      url.searchParams.set('category', next.slug);
    } else if (next.view === 'post') {
      url.searchParams.set('post', next.postId);
    }
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAdminAction = useCallback(
    (action: AdminAction) => {
      setAdminInitialAction(action);
      navigate({ view: 'admin' }, true);
    },
    [navigate],
  );

  const handleOpenPost = useCallback(
    (post: CmsPost) => {
      setPreviewPost(post);
      navigate({ view: 'post', postId: post.id });
    },
    [navigate],
  );

  const handleScrollToCategories = useCallback(() => {
    if (route.view !== 'home') {
      navigate({ view: 'home' });
      window.setTimeout(() => {
        const el = document.getElementById('categories-section');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return;
    }
    const el = document.getElementById('categories-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [navigate, route.view]);

  const handleToggleMotion = useCallback(() => {
    setReduceMotion((prev) => {
      const next = !prev;
      if (firebaseUid) {
        void updateUserMotionPreference(firebaseUid, next).catch((err) =>
          console.error('Failed to update motion preference:', err),
        );
      }
      return next;
    });
  }, [firebaseUid]);

  const handleToggleBookmark = useCallback(
    (slug: string) => {
      setBookmarks((prev) => {
        const exists = prev.includes(slug);
        if (firebaseUid) {
          if (exists) {
            void removeUserBookmark(firebaseUid, slug).catch((err) =>
              console.error('Failed to remove bookmark:', err),
            );
          } else {
            const cat = categories.find((c) => c.slug === slug);
            void saveUserBookmark(firebaseUid, slug, cat?.titleVi ?? slug).catch((err) =>
              console.error('Failed to save bookmark:', err),
            );
          }
        }
        return exists ? prev.filter((item) => item !== slug) : [...prev, slug];
      });
    },
    [firebaseUid, categories],
  );

  const handleToggleLike = useCallback(
    async (post: CmsPost) => {
      if (!firebaseUid) return;
      const currentlyLiked = likedPostIds.has(post.id);
      const delta = currentlyLiked ? -1 : 1;

      // Optimistic update
      setLikedPostIds((prev) => {
        const next = new Set(prev);
        if (currentlyLiked) next.delete(post.id);
        else next.add(post.id);
        return next;
      });
      setPublishedPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? { ...p, likesCount: Math.max(0, p.likesCount + delta) }
            : p,
        ),
      );

      try {
        await togglePostLike(post.id, firebaseUid, currentlyLiked);
      } catch (err) {
        console.error('Failed to toggle like:', err);
        // Roll back on failure
        setLikedPostIds((prev) => {
          const next = new Set(prev);
          if (currentlyLiked) next.add(post.id);
          else next.delete(post.id);
          return next;
        });
        setPublishedPosts((prev) =>
          prev.map((p) =>
            p.id === post.id
              ? { ...p, likesCount: Math.max(0, p.likesCount - delta) }
              : p,
          ),
        );
      }
    },
    [firebaseUid, likedPostIds],
  );

  const handleSaveMirrorNote = useCallback(
    async (question: string, reflection: string) => {
      if (!firebaseUid) return;
      const saved = await saveUserMirrorNote(firebaseUid, question, reflection);
      setMirrorNotes((prev) => [saved, ...prev]);
    },
    [firebaseUid],
  );

  const handleDeleteMirrorNote = useCallback(
    async (noteId: string) => {
      if (!firebaseUid) return;
      await removeUserMirrorNote(firebaseUid, noteId);
      setMirrorNotes((prev) => prev.filter((n) => n.id !== noteId));
    },
    [firebaseUid],
  );

  const handleGoogleLogin = useCallback(async () => {
    await signInWithGoogle();
  }, []);

  const handleFacebookLogin = useCallback(async () => {
    await signInWithFacebook();
  }, []);

  const handleLogout = useCallback(async () => {
    if (firebaseUser) {
      await signOutGoogle();
      setMirrorNotes([]);
      setLikedPostIds(new Set());
    }
    if (facebookUser) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          credentials: 'include',
        });
      } finally {
        setFacebookUser(null);
      }
    }
  }, [facebookUser, firebaseUser]);

  const postCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of publishedPosts) {
      counts[p.categorySlug] = (counts[p.categorySlug] ?? 0) + 1;
    }
    return counts;
  }, [publishedPosts]);

  const firebaseProvider: 'facebook' | 'google' = firebaseUser?.providerData.some(
    (p) => p.providerId === 'facebook.com',
  )
    ? 'facebook'
    : 'google';

  const activeUser: AuthUser | null = firebaseUser
    ? {
        id: firebaseUser.uid,
        provider: firebaseProvider,
        name: firebaseUser.displayName || 'Quý khách Hoàng gia',
        email: firebaseUser.email,
        pictureUrl: firebaseUser.photoURL,
      }
    : facebookUser;

  const authLoading = !firebaseAuthReady || !fbAuthReady;

  if (route.view === 'welcome') {
    return (
      <WelcomeScreen
        onEnter={() => navigate({ view: 'home' })}
        reduceMotion={reduceMotion}
        onToggleMotion={handleToggleMotion}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B090A] text-[#F6F1E7] relative">
      <EnchantedAtmosphere reduceMotion={reduceMotion} density="subtle" />

      <Navbar
        route={route}
        onNavigate={navigate}
        onScrollToCategories={handleScrollToCategories}
        userDisplayName={activeUser?.name ?? null}
        isAdmin={isAdmin}
      />

      <main className="flex-1 relative z-20">
        {route.view === 'home' && (
          <HomePage
            categories={categories}
            postCounts={postCounts}
            hasAnyPublishedPosts={publishedPosts.length > 0}
            onOpenCategory={(slug) => navigate({ view: 'category', slug })}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {route.view === 'category' && (
          <CategoryListingPage
            categorySlug={route.slug}
            categories={categories}
            posts={publishedPosts}
            postsLoading={postsLoading}
            likedPostIds={likedPostIds}
            canLike={Boolean(firebaseUser)}
            onToggleLike={handleToggleLike}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onSelectCategory={(slug) => navigate({ view: 'category', slug })}
            onOpenPost={handleOpenPost}
            onNavigateHome={() => navigate({ view: 'home' })}
            onRequireLogin={() => navigate({ view: 'account' })}
            canSaveMirrorNotes={Boolean(firebaseUser)}
            onSaveMirrorNote={handleSaveMirrorNote}
          />
        )}

        {route.view === 'post' && (() => {
          const matchedPublished = publishedPosts.find((p) => p.id === route.postId) ?? null;
          const activePost =
            matchedPublished ??
            (isAdmin && previewPost?.id === route.postId ? previewPost : null);
          const activeCategory = activePost
            ? categories.find((c) => c.slug === activePost.categorySlug) ?? null
            : null;
          return (
            <PostDetailPage
              post={activePost}
              category={activeCategory}
              isLiked={activePost ? likedPostIds.has(activePost.id) : false}
              canLike={Boolean(firebaseUser)}
              onToggleLike={handleToggleLike}
              onRequireLogin={() => navigate({ view: 'account' })}
              onBackToCategory={(slug) => navigate({ view: 'category', slug })}
              onNavigateHome={() => navigate({ view: 'home' })}
            />
          );
        })()}

        {route.view === 'account' && (
          <AccountPage
            user={activeUser}
            isAdmin={isAdmin}
            onOpenAdmin={() => openAdminAction('manage')}
            onOpenAdminAction={openAdminAction}
            authLoading={authLoading}
            facebookConfigured={facebookConfigured}
            onGoogleLogin={handleGoogleLogin}
            onFacebookLogin={handleFacebookLogin}
            onAuthRefresh={refreshFacebookStatus}
            onLogout={handleLogout}
            categories={categories}
            bookmarks={bookmarks}
            mirrorNotes={mirrorNotes}
            onDeleteMirrorNote={handleDeleteMirrorNote}
            onOpenCategory={(slug) => navigate({ view: 'category', slug })}
            onNavigateHome={() => navigate({ view: 'home' })}
            reduceMotion={reduceMotion}
            onToggleMotion={handleToggleMotion}
          />
        )}

        {route.view === 'admin' && (
          <AdminDashboard
            firebaseUser={firebaseUser}
            authReady={firebaseAuthReady}
            categories={categories}
            initialAction={adminInitialAction}
            onRefreshPublicData={refreshPublicData}
            onGoogleLogin={handleGoogleLogin}
            onLogout={handleLogout}
            onNavigateHome={() => navigate({ view: 'home' })}
            onOpenPost={handleOpenPost}
          />
        )}
      </main>

      <Footer
        onNavigate={navigate}
        reduceMotion={reduceMotion}
        onToggleMotion={handleToggleMotion}
      />
    </div>
  );
}
