import { useMemo } from "react";
import { useAuth } from "../../features/auth/AuthContext";
import { useAdminPosts } from "../../features/posts/hooks/useAdminPosts";
import { Link } from "react-router-dom";
import WidgetSettings from "./WidgetSettings";

import {
  LayoutDashboard,
  FileText,
  Globe,
  FileEdit,
  LogOut,
  ArrowUpRight,
  Waves,
} from "lucide-react";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { posts = [], loading, error } = useAdminPosts();

  const publishedPosts = useMemo(
    () => posts.filter((post) => post.status === "published"),
    [posts],
  );

  const draftPosts = useMemo(
    () => posts.filter((post) => post.status === "draft"),
    [posts],
  );

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error.message);
    }
  }

  const stats = [
    {
      label: "Total entries",
      value: posts.length,
      icon: FileText,
    },
    {
      label: "Published",
      value: publishedPosts.length,
      icon: Globe,
    },
    {
      label: "Drafts",
      value: draftPosts.length,
      icon: FileEdit,
    },
  ];

  return (
    <div className="min-h-screen bg-obsidian text-white md:flex">
      {/* Sidebar */}
      <aside className="flex w-full flex-col border-b border-slateocean/40 bg-void md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="border-b border-slateocean/40 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-steelteal/10 text-steelteal">
              <Waves size={21} />
            </div>

            <div>
              <h1 className="font-display text-lg font-bold">tidepool.log</h1>
              <p className="font-mono text-[10px] uppercase tracking-widest text-seafoam/40">
                Administration
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          <p className="px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-seafoam/40">
            Workspace
          </p>

          <a
            href="#overview"
            className="flex items-center gap-3 rounded-lg bg-steelteal/10 px-3 py-3 text-sm text-seafoam"
          >
            <LayoutDashboard size={17} />
            Overview
          </a>

          <Link
            to="/admin/posts"
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-seafoam/60 transition hover:bg-midnight hover:text-white"
          >
            <FileText size={17} />
            Posts
          </Link>

          <a
            href="#widgets"
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-seafoam/60 transition hover:bg-midnight hover:text-white"
          >
            <Waves size={17} />
            Homepage Widgets
          </a>
        </nav>

        <div className="border-t border-slateocean/40 p-4">
          <p className="truncate px-3 text-xs text-seafoam/50">{user?.email}</p>

          <button
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-seafoam/60 transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-6 sm:p-8 lg:p-10">
        <div className="mx-auto max-w-6xl space-y-10">
          {/* Header */}
          <header
            id="overview"
            className="flex flex-wrap items-end justify-between gap-4"
          >
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-steelteal">
                Your little workspace
              </p>

              <h2 className="mt-3 font-display text-3xl font-bold">
                Welcome back.
              </h2>

              <p className="mt-2 text-sm text-seafoam/50">
                A quiet place to collect your thoughts and creations.
              </p>
            </div>
          </header>

          {/* Stats */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-xl border border-slateocean/40 bg-void p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-seafoam/50">{stat.label}</p>

                    <Icon size={18} className="text-steelteal" />
                  </div>

                  <p className="mt-4 font-display text-3xl font-bold">
                    {loading ? "—" : stat.value}
                  </p>
                </div>
              );
            })}
          </section>

          <WidgetSettings />

          {/* Posts */}
          <section id="posts" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold">Your entries</h3>
                <p className="mt-1 text-sm text-seafoam/50">
                  Manage your notes, projects, and articles.
                </p>
              </div>

              <span className="font-mono text-xs text-seafoam/40">
                {loading ? "Loading..." : `${posts.length} entries`}
              </span>
            </div>

            {loading && (
              <div className="rounded-xl border border-slateocean/40 bg-void p-8 text-center text-sm text-seafoam/50">
                Gathering your entries...
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-300">
                Unable to load posts: {error}
              </div>
            )}

            {!loading && !error && posts.length === 0 && (
              <div className="rounded-xl border border-dashed border-slateocean/50 bg-void p-10 text-center">
                <FileText size={28} className="mx-auto text-steelteal" />

                <h4 className="mt-4 font-display font-semibold">
                  Your collection is empty.
                </h4>

                <p className="mt-2 text-sm text-seafoam/50">
                  Your first entry will find its home here.
                </p>
              </div>
            )}

            {!loading && !error && posts.length > 0 && (
              <div className="overflow-hidden rounded-xl border border-slateocean/40 bg-void">
                <div className="hidden grid-cols-[1fr_120px_120px_40px] gap-4 border-b border-slateocean/40 px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-seafoam/40 sm:grid">
                  <span>Title</span>
                  <span>Type</span>
                  <span>Status</span>
                  <span />
                </div>

                <div className="divide-y divide-slateocean/30">
                  {posts.map((post) => (
                    <div
                      key={post.id}
                      className="grid grid-cols-1 gap-3 px-5 py-4 transition hover:bg-midnight sm:grid-cols-[1fr_120px_120px_40px] sm:items-center sm:gap-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">
                          {post.title || "Untitled entry"}
                        </p>

                        <p className="mt-1 text-xs text-seafoam/40">
                          {post.category || "Uncategorized"}
                        </p>
                      </div>

                      <span className="text-xs text-seafoam/60">
                        {post.post_type === "quick" || post.type === "quick"
                          ? "Quick update"
                          : "Article"}
                      </span>

                      <span
                        className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-medium ${
                          post.status === "published"
                            ? "bg-steelteal/10 text-steelteal"
                            : "bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        {post.status || "Draft"}
                      </span>

                      <button
                        type="button"
                        disabled
                        title="Post editing is coming next"
                        className="hidden text-seafoam/30 sm:block"
                      >
                        <ArrowUpRight size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
