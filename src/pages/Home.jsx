import { useMemo, useState } from "react";
import { LayoutGrid, List, ArrowDownWideNarrow } from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import MusicWidget from "../components/widgets/MusicWidget";
import ReadingWidget from "../components/widgets/ReadingWidget";
import PostCard from "../components/feed/PostCard";
import PostModal from "../components/feed/PostModal";

import { usePosts } from "../features/posts/hooks/usePosts";
import { useWidgetSettings } from "../features/settings/hooks/useWidgetSettings";

export default function Home() {
  const { posts, loading, error } = usePosts();
  const [selectedPost, setSelectedPost] = useState(null);
  const { settings } = useWidgetSettings();

  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("tiles");

  const sortedPosts = useMemo(() => {
    const result = [...posts];

    return result.sort((a, b) => {
      // Pinned posts always appear first
      if (a.isPinned !== b.isPinned) {
        return Number(b.isPinned) - Number(a.isPinned);
      }
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.publishedAt || a.createdAt) -
            new Date(b.publishedAt || b.createdAt)
          );

        case "title":
          return (a.title || "").localeCompare(b.title || "");

        case "newest":
        default:
          return (
            new Date(b.publishedAt || b.createdAt) -
            new Date(a.publishedAt || a.createdAt)
          );
      }
    });
  }, [posts, sortBy]);

  return (
    <>
      <Navbar />

      <main className="mx-auto w-full max-w-[1536px] space-y-8 px-6 py-8 sm:px-8 lg:px-12">
        <section
          aria-label="Currently listening and reading"
          className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2"
        >
          <MusicWidget music={settings.music} />
          <ReadingWidget book={settings.reading} />
        </section>

        {/* Feed */}
        <section className="space-y-5">
          <div className="flex flex-col gap-4 border-b border-slateocean/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                The Feed
              </h2>

              <p className="font-mono text-[10px] text-seafoam/50">
                PROJECTS, HOBBIES & NOTES
              </p>

              <p className="mt-1 font-mono text-xs text-seafoam/60">
                {loading ? "Loading..." : `${posts.length} entries`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Sorting */}
              <label className="flex items-center gap-2">
                <ArrowDownWideNarrow size={15} className="text-seafoam/50" />

                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="rounded-lg border border-slateocean/50 bg-midnight px-3 py-2 text-xs text-seafoam outline-none focus:border-steelteal"
                  aria-label="Sort posts"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="title">Title A–Z</option>
                </select>
              </label>

              {/* View toggle */}
              <div className="flex rounded-lg border border-slateocean/50 bg-midnight p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("tiles")}
                  aria-label="Tile view"
                  aria-pressed={viewMode === "tiles"}
                  className={`rounded-md p-2 transition ${
                    viewMode === "tiles"
                      ? "bg-steelteal/20 text-seafoam"
                      : "text-seafoam/40 hover:text-white"
                  }`}
                >
                  <LayoutGrid size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                  className={`rounded-md p-2 transition ${
                    viewMode === "list"
                      ? "bg-steelteal/20 text-seafoam"
                      : "text-seafoam/40 hover:text-white"
                  }`}
                >
                  <List size={16} />
                </button>
              </div>
            </div>
          </div>

          {loading && (
            <p className="py-12 text-center text-sm text-seafoam/60">
              Gathering your notes...
            </p>
          )}

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              Unable to load posts: {error}
            </p>
          )}

          {!loading && !error && posts.length === 0 && (
            <p className="py-12 text-center text-sm text-seafoam/60">
              Nothing here yet. Your next entry will appear here.
            </p>
          )}

          {!loading && !error && sortedPosts.length > 0 && (
            <div
              className={
                viewMode === "tiles"
                  ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  : "flex flex-col gap-3"
              }
            >
              {sortedPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onClick={setSelectedPost}
                  view={viewMode}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />

      {selectedPost && (
        <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}
    </>
  );
}
