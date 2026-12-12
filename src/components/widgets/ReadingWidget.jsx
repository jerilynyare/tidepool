import { BookOpen } from "lucide-react";

export default function ReadingWidget({ book }) {
  const progress =
    book.totalPages > 0
      ? Math.min(100, Math.round((book.currentPage / book.totalPages) * 100))
      : 0;

  return (
    <section className="flex h-full flex-col rounded-2xl border border-slateocean bg-midnight p-4 shadow-lg transition hover:border-steelteal sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <BookOpen size={14} className="text-seafoam" />

        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-seafoam">
          Currently Reading
        </span>
      </div>

      <div className="flex flex-1 items-start gap-3.5">
        <div className="flex h-20 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slateocean bg-void">
          {book.coverUrl ? (
            <img
              src={book.coverUrl}
              alt={`Cover of ${book.title}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <BookOpen size={24} className="text-steelteal" />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div>
            <h2 className="truncate font-display text-base font-bold text-white">
              {book.title}
            </h2>

            <p className="truncate text-xs font-medium text-seafoam">
              {book.author}
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between font-mono text-[10px]">
              <span className="text-seafoam/80">
                Page {book.currentPage} of {book.totalPages}
              </span>

              <span className="font-semibold text-seafoam">{progress}%</span>
            </div>

            <div className="h-2 rounded-full border border-slateocean bg-obsidian p-0.5">
              <div
                className="h-full rounded-full bg-steelteal transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <p className="mt-auto line-clamp-2 text-xs leading-relaxed text-white/75">
            {book.note}
          </p>
        </div>
      </div>
    </section>
  );
}
