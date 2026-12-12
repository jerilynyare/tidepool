import { Compass } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slateocean/70 bg-obsidian/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1536px] items-center justify-between gap-4 px-6 py-3.5 sm:px-8 lg:px-12">
        <a href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-slateocean bg-midnight shadow-glow-seafoam">
            <Compass size={20} className="text-seafoam" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                tidepool<span className="text-seafoam">.log</span>
              </h1>

              <span className="rounded-full border border-slateocean bg-midnight px-2 py-0.5 font-mono text-[10px] text-seafoam">
                FEED
              </span>
            </div>

            <p className="hidden text-xs text-seafoam/75 sm:block">
              Visual field notes, project logs, analog hobbies & late-night
              spins.
            </p>
          </div>
        </a>

        <span className="font-mono text-[10px] text-seafoam/50">
          DIGITAL GARDEN
        </span>
      </div>
    </header>
  );
}
