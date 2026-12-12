import { useEffect } from "react";
import { X, CalendarDays } from "lucide-react";

function renderContent(node, index = 0) {
  if (!node) return null;

  if (node.type === "text") {
    let content = node.text || "";

    if (node.marks?.some((mark) => mark.type === "bold")) {
      content = <strong>{content}</strong>;
    }

    if (node.marks?.some((mark) => mark.type === "italic")) {
      content = <em>{content}</em>;
    }

    if (node.marks?.some((mark) => mark.type === "code")) {
      content = (
        <code className="rounded bg-midnight px-1.5 py-1 text-steelteal">
          {content}
        </code>
      );
    }

    return <span key={index}>{content}</span>;
  }

  if (node.type === "hardBreak") {
    return <br key={index} />;
  }

  const children = (node.content || []).map((child, childIndex) =>
    renderContent(child, childIndex),
  );

  switch (node.type) {
    case "doc":
      return (
        <div key={index} className="space-y-5">
          {children}
        </div>
      );

    case "paragraph":
      return (
        <p
          key={index}
          className="text-sm leading-8 text-seafoam/80 sm:text-base"
        >
          {children}
        </p>
      );

    case "heading": {
      const level = Math.min(Math.max(node.attrs?.level || 2, 2), 4);
      const Heading = `h${level}`;

      return (
        <Heading
          key={index}
          className="font-display text-xl font-bold text-white sm:text-2xl"
        >
          {children}
        </Heading>
      );
    }

    case "bulletList":
      return (
        <ul key={index} className="list-disc space-y-2 pl-6 text-seafoam/80">
          {children}
        </ul>
      );

    case "orderedList":
      return (
        <ol key={index} className="list-decimal space-y-2 pl-6 text-seafoam/80">
          {children}
        </ol>
      );

    case "listItem":
      return (
        <li key={index} className="text-sm leading-7">
          {children}
        </li>
      );

    case "blockquote":
      return (
        <blockquote
          key={index}
          className="border-l-2 border-steelteal pl-4 italic text-seafoam/60"
        >
          {children}
        </blockquote>
      );

    case "codeBlock":
      return (
        <pre
          key={index}
          className="overflow-x-auto rounded-xl bg-obsidian p-4 text-sm text-seafoam"
        >
          <code>{children}</code>
        </pre>
      );

    default:
      return children;
  }
}

function formatDate(date) {
  if (!date) return null;

  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function PostModal({ post, onClose }) {
  useEffect(() => {
    if (!post) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [post, onClose]);

  if (!post) return null;

  const content = post.content;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian/85 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <article
        role="dialog"
        aria-modal="true"
        aria-labelledby="post-modal-title"
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slateocean/60 bg-void shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close post"
          className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-obsidian/80 p-2 text-white backdrop-blur transition hover:bg-steelteal hover:text-obsidian"
        >
          <X size={20} />
        </button>

        <div className="overflow-y-auto">
          {post.imageUrl && (
            <div className="relative">
              <img
                src={post.imageUrl}
                alt={post.imageCaption || post.title}
                className="block max-h-[65vh] w-full object-contain"
              />

              {post.imageCaption && (
                <p className="bg-obsidian/80 px-5 py-2 text-xs text-seafoam/60">
                  {post.imageCaption}
                </p>
              )}
            </div>
          )}

          <div className="space-y-6 p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs uppercase tracking-widest text-steelteal">
                {post.category || "Uncategorized"}
              </span>

              <span className="rounded border border-seafoam/20 px-2 py-1 font-mono text-[9px] text-seafoam/60">
                {post.type === "quick" ? "QUICK NOTE" : "ARTICLE"}
              </span>
            </div>

            <header className="space-y-4">
              <h2
                id="post-modal-title"
                className="font-display text-2xl font-bold leading-tight text-white sm:text-4xl"
              >
                {post.title}
              </h2>

              {post.publishedAt && (
                <p className="flex items-center gap-2 font-mono text-xs text-seafoam/50">
                  <CalendarDays size={14} />
                  {formatDate(post.publishedAt)}
                </p>
              )}

              {post.excerpt && (
                <p className="border-l-2 border-steelteal/60 pl-4 text-sm leading-7 text-seafoam/60 sm:text-base">
                  {post.excerpt}
                </p>
              )}
            </header>

            <div className="h-px bg-slateocean/50" />

            <div className="min-h-20">
              {typeof content === "string" ? (
                <div className="whitespace-pre-wrap text-sm leading-8 text-seafoam/80 sm:text-base">
                  {content}
                </div>
              ) : content?.content?.length ? (
                renderContent(content)
              ) : (
                <p className="text-sm italic text-seafoam/40">
                  No additional content for this post.
                </p>
              )}
            </div>

            {post.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-slateocean/50 pt-5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-slateocean/70 px-3 py-1.5 font-mono text-xs text-seafoam/60"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
