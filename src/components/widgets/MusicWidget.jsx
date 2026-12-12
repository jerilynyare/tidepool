import { useEffect, useRef, useState } from "react";
import { Disc3, Play, Pause, ExternalLink } from "lucide-react";

function getSpotifyUrl(spotifyUrl) {
  if (!spotifyUrl) return null;

  try {
    const url = new URL(spotifyUrl);

    if (
      url.hostname !== "open.spotify.com" &&
      url.hostname !== "www.open.spotify.com"
    ) {
      return null;
    }

    if (!/^\/(track|album|playlist)\/[a-zA-Z0-9]+/.test(url.pathname)) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

export default function MusicWidget({ music }) {
  const audioRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState("");

  const spotifyUrl = getSpotifyUrl(music.spotifyUrl);
  const previewAudioUrl = music.previewAudioUrl;

  useEffect(() => {
    const audio = audioRef.current;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsPlaying(false);
    setAudioError("");

    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }

    return () => {
      audio?.pause();
    };
  }, [previewAudioUrl]);

  async function togglePlayback() {
    const audio = audioRef.current;

    if (!audio || !previewAudioUrl) return;

    setAudioError("");

    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setAudioError("Unable to play this audio file.");
        setIsPlaying(false);
      }
    } else {
      audio.pause();
    }
  }

  return (
    <section className="flex h-full flex-col rounded-2xl border border-slateocean bg-midnight p-4 shadow-lg transition hover:border-steelteal sm:p-5">
      {previewAudioUrl && (
        <audio
          ref={audioRef}
          src={previewAudioUrl}
          preload="metadata"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onError={() => {
            setIsPlaying(false);
            setAudioError("Could not load the audio preview.");
          }}
        />
      )}

      <div className="mb-3 flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${
            isPlaying ? "animate-pulse bg-seafoam" : "bg-steelteal"
          }`}
        />

        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-seafoam">
          {isPlaying ? "Now Playing" : "Now Spinning"}
        </span>
      </div>

      <div className="flex items-center gap-3.5">
        <div
          className={`h-16 w-16 shrink-0 rounded-full border-2 border-slateocean bg-obsidian shadow-glow-seafoam ${
            isPlaying ? "animate-[spin_8s_linear_infinite]" : ""
          }`}
        >
          <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full">
            {music.coverUrl ? (
              <img
                src={music.coverUrl}
                alt={`${music.title} album cover`}
                className="h-full w-full object-cover"
              />
            ) : (
              <Disc3 size={48} className="text-steelteal" strokeWidth={1} />
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="truncate font-display text-base font-bold text-white">
            {music.title}
          </h2>

          <p className="truncate text-xs font-medium text-seafoam">
            {music.artist}
          </p>

          <p className="line-clamp-2 text-xs leading-relaxed text-white/75">
            {music.note}
          </p>
        </div>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        {music.vibe && (
          <span className="rounded-md border border-slateocean bg-void px-2 py-1 font-mono text-[10px] text-seafoam">
            #{music.vibe.replace(/^#/, "")}
          </span>
        )}

        {previewAudioUrl && (
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={isPlaying ? "Pause music" : "Play music"}
            className="inline-flex items-center gap-1.5 rounded-md border border-seafoam/30 bg-seafoam/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-seafoam transition hover:border-seafoam hover:bg-seafoam/20"
          >
            {isPlaying ? (
              <>
                <Pause size={12} fill="currentColor" />
                Pause
              </>
            ) : (
              <>
                <Play size={12} fill="currentColor" />
                Play
              </>
            )}
          </button>
        )}

        {spotifyUrl && (
          <a
            href={spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-slateocean px-2.5 py-1 font-mono text-[10px] text-seafoam/80 transition hover:border-steelteal hover:text-seafoam"
          >
            <ExternalLink size={11} />
            Spotify
          </a>
        )}
      </div>

      {audioError && (
        <p className="mt-2 text-[10px] text-red-300">{audioError}</p>
      )}
    </section>
  );
}
