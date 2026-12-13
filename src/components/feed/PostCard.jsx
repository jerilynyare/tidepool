import { Pin } from "lucide-react";

export default function PostCard({ post, onClick, view = "tiles" }) {
  // LIST VIEW
  if (view === "list") {
    return (
      <button
        type="button"
        onClick={() => onClick(post)}
        aria-label={`Read post: ${post.title}`}
        className="group flex w-full items-center gap-4 rounded-xl border border-slateocean/50 bg-midnight p-3 text-left transition-all duration-300 hover:border-steelteal/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steelteal"
      >
        {/* Thumbnail */}
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slateocean/50 bg-obsidian sm:h-24 sm:w-24">
          {post.imageUrl ? (
            <img
              src={post.imageUrl}
              alt={post.imageCaption || post.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-slateocean/80 via-midnight to-obsidian" />
          )}

          {post.isPinned && (
            <div className="absolute left-1.5 top-1.5 rounded-md border border-steelteal/40 bg-obsidian/90 p-1 text-seafoam shadow-lg backdrop-blur-sm">
              <Pin size={12} className="fill-seafoam/30" />
            </div>
          )}
        </div>

        {/* Post information */}
        <div className="min-w-0 flex-1 py-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <p className="font-mono text-[10px] uppercase tracking-widest text-steelteal">
              {post.category}
            </p>

            <span className="rounded border border-seafoam/20 px-2 py-0.5 font-mono text-[9px] text-seafoam/60">
              {post.type === "quick" ? "QUICK NOTE" : "ARTICLE"}
            </span>

            {post.isPinned && (
              <span className="inline-flex items-center gap-1 rounded border border-steelteal/40 bg-steelteal/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-seafoam">
                <Pin size={10} className="fill-seafoam/30" />
                Pinned
              </span>
            )}
          </div>

          <h3 className="line-clamp-1 font-display text-sm font-bold text-white transition group-hover:text-seafoam sm:text-base">
            {post.title}
          </h3>

          {post.excerpt && (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-seafoam/60">
              {post.excerpt}
            </p>
          )}

          <p className="mt-2 font-mono text-[9px] text-seafoam/40">
            OPEN ENTRY ↗
          </p>
        </div>
      </button>
    );
  }

  // TILE VIEW
  return (
    <button
      type="button"
      onClick={() => onClick(post)}
      aria-label={`Read post: ${post.title}`}
      className="group relative block aspect-square w-full overflow-hidden rounded-xl border border-slateocean/50 bg-midnight text-left transition-all duration-300 hover:-translate-y-1 hover:border-steelteal/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steelteal"
    >
      {post.imageUrl ? (
        <img
          src={post.imageUrl}
          alt={post.imageCaption || post.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-slateocean/80 via-midnight to-obsidian" />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />

      {/* Pinned indicator */}
      {post.isPinned && (
        <div className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-steelteal/40 bg-obsidian/90 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-seafoam shadow-lg backdrop-blur-sm">
          <Pin size={11} className="fill-seafoam/30" />
          Pinned
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 space-y-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[10px] uppercase tracking-widest text-steelteal">
            {post.category}
          </p>

          <span className="rounded border border-seafoam/20 bg-obsidian/50 px-2 py-1 font-mono text-[9px] text-seafoam/70">
            {post.type === "quick" ? "QUICK NOTE" : "ARTICLE"}
          </span>
        </div>

        <h3 className="line-clamp-2 font-display text-lg font-bold text-white">
          {post.title}
        </h3>

        <p className="line-clamp-2 text-xs leading-relaxed text-seafoam/70">
          {post.excerpt}
        </p>

        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {post.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded border border-slateocean/70 px-2 py-1 font-mono text-[9px] text-seafoam/60"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <p className="pt-1 font-mono text-[10px] text-seafoam/50 transition group-hover:text-seafoam">
          OPEN ENTRY ↗
        </p>
      </div>
    </button>
  );
}
