import { useCallback, useEffect, useState } from "react";
import { getAdminPosts } from "../api/posts.api";

export function useAdminPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getAdminPosts();
      setPosts(data);
    } catch (err) {
      setError(err.message || "Failed to load posts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshPosts();
  }, [refreshPosts]);

  return { posts, loading, error, refreshPosts };
}
