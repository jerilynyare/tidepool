import { useEffect, useState } from "react";
import { getPublishedPosts } from "../api/posts.api";

export function usePosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchPosts() {
      try {
        setLoading(true);
        setError(null);

        const data = await getPublishedPosts();

        if (active) {
          setPosts(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load posts.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchPosts();

    return () => {
      active = false;
    };
  }, []);

  return { posts, loading, error };
}
