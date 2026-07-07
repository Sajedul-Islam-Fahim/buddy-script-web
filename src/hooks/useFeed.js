import { useCallback, useEffect, useRef, useState } from 'react';
import { getFeed } from '../api/posts';

/**
 * Manages the cursor-paginated feed.
 * Exposes posts array, loading states, and a load-more trigger.
 */
export default function useFeed() {
  const [posts, setPosts]         = useState([]);
  const [loading, setLoading]     = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const [hasMore, setHasMore]     = useState(true);
  const cursorRef                 = useRef(null);
  const hasStartedRef             = useRef(false);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const { data } = await getFeed(cursorRef.current);
      setPosts((prev) => [...prev, ...data.data]);
      cursorRef.current = data.next_cursor || null;
      setHasMore(data.has_more);
    } catch (e) {
      console.error('Feed load error', e);
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  }, [loading, hasMore]);

  // Initial load — guarded against StrictMode's dev-only double-invoke
  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    loadMore();
  }, []); // eslint-disable-line

  // Prepend a new post (after creation)
  const prependPost = useCallback((post) => {
    setPosts((prev) => [post, ...prev]);
  }, []);

  // Update a post in-place (after like toggle)
  const updatePost = useCallback((postId, patch) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, ...patch } : p)),
    );
  }, []);

  // Remove a post
  const removePost = useCallback((postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  }, []);

  return { posts, loading, initialLoad, hasMore, loadMore, prependPost, updatePost, removePost };
}
