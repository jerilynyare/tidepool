import { useState } from "react";
import { Music2, BookOpen, Save, Upload } from "lucide-react";

import { useWidgetSettings } from "../../features/settings/hooks/useWidgetSettings";

import {
  uploadWidgetImage,
  uploadWidgetAudio,
  DEFAULT_MUSIC,
  DEFAULT_BOOK,
} from "../../features/settings/api/siteSettings.api";

export default function WidgetSettings() {
  const { settings, loading, saveSetting } = useWidgetSettings();

  if (loading) {
    return (
      <section className="rounded-xl border border-slateocean/40 bg-void p-6 text-sm text-seafoam/50">
        Loading widget settings...
      </section>
    );
  }

  return <WidgetSettingsForm settings={settings} saveSetting={saveSetting} />;
}

function WidgetSettingsForm({ settings, saveSetting }) {
  const [music, setMusic] = useState({
    ...DEFAULT_MUSIC,
    ...settings.music,
  });

  const [book, setBook] = useState({
    ...DEFAULT_BOOK,
    ...settings.reading,
  });

  const [saving, setSaving] = useState("");
  const [uploading, setUploading] = useState("");
  const [message, setMessage] = useState("");

  function updateMusic(field, value) {
    setMusic((current) => ({ ...current, [field]: value }));
  }

  function updateBook(field, value) {
    setBook((current) => ({ ...current, [field]: value }));
  }

  async function handleSave(key) {
    try {
      setSaving(key);
      setMessage("");

      await saveSetting(key, key === "music" ? music : book);

      setMessage(
        key === "music"
          ? "Music widget saved successfully."
          : "Reading widget saved successfully.",
      );
    } catch (error) {
      console.error("Widget save error:", error);
      setMessage(error.message || "Unable to save widget settings.");
    } finally {
      setSaving("");
    }
  }

  async function handleImageUpload(event, key) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    try {
      setUploading(key);
      setMessage("");

      const imageUrl = await uploadWidgetImage(file);

      if (key === "music") {
        updateMusic("coverUrl", imageUrl);
      } else {
        updateBook("coverUrl", imageUrl);
      }

      setMessage("Image uploaded. Remember to save your widget!");
    } catch (error) {
      console.error("Widget image upload error:", error);
      setMessage(error.message || "Image upload failed.");
    } finally {
      setUploading("");
    }
  }

  async function handleAudioUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    try {
      setUploading("audio");
      setMessage("");

      const audioUrl = await uploadWidgetAudio(file);

      updateMusic("previewAudioUrl", audioUrl);

      setMessage("Audio uploaded. Remember to save your music widget!");
    } catch (error) {
      console.error("Widget audio upload error:", error);
      setMessage(error.message || "Audio upload failed.");
    } finally {
      setUploading("");
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slateocean/60 bg-obsidian px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-seafoam/30 focus:border-steelteal";

  const labelClass =
    "mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-seafoam/60";

  const saveButtonClass =
    "inline-flex items-center gap-2 rounded-lg bg-steelteal px-4 py-2.5 text-sm font-semibold text-obsidian transition hover:bg-seafoam disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <section id="widgets" className="scroll-mt-8 space-y-5">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-steelteal">
          Customize your homepage
        </p>

        <h3 className="mt-2 font-display text-xl font-bold">Widget settings</h3>

        <p className="mt-1 text-sm text-seafoam/50">
          Update what you're listening to and currently reading.
        </p>
      </div>

      {message && (
        <p className="rounded-lg border border-slateocean/50 bg-midnight p-3 text-sm text-seafoam">
          {message}
        </p>
      )}

      {/* Music settings */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSave("music");
        }}
        className="space-y-5 rounded-xl border border-slateocean/40 bg-void p-5 sm:p-6"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-steelteal/10 p-2 text-steelteal">
            <Music2 size={19} />
          </div>

          <div>
            <h4 className="font-display font-semibold">Music widget</h4>
            <p className="text-xs text-seafoam/40">Your current soundtrack</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className={labelClass}>Song title</span>
            <input
              className={inputClass}
              value={music.title}
              onChange={(event) => updateMusic("title", event.target.value)}
              placeholder="Song title"
            />
          </label>

          <label>
            <span className={labelClass}>Artist</span>
            <input
              className={inputClass}
              value={music.artist}
              onChange={(event) => updateMusic("artist", event.target.value)}
              placeholder="Artist name"
            />
          </label>
        </div>

        <label className="block">
          <span className={labelClass}>Spotify track link</span>
          <input
            className={inputClass}
            type="url"
            value={music.spotifyUrl}
            onChange={(event) => updateMusic("spotifyUrl", event.target.value)}
            placeholder="https://open.spotify.com/track/..."
          />
          <span className="mt-1 block text-xs text-seafoam/40">
            Open a track in Spotify, choose Share, then Copy link.
          </span>
        </label>

        <div className="space-y-3">
          <div>
            <span className={labelClass}>Audio preview</span>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slateocean/60 bg-obsidian px-3 py-3 text-sm text-seafoam/70 transition hover:border-steelteal hover:text-white">
              <Upload size={16} />

              {uploading === "audio"
                ? "Uploading audio..."
                : "Upload audio preview"}

              <input
                type="file"
                accept=".mp3,.wav,.ogg,.m4a,audio/mpeg,audio/wav,audio/ogg,audio/mp4"
                className="hidden"
                disabled={uploading !== ""}
                onChange={handleAudioUpload}
              />
            </label>

            <span className="mt-1 block text-xs text-seafoam/40">
              MP3, WAV, OGG, or M4A. Maximum 20 MB.
            </span>
          </div>

          {music.previewAudioUrl && (
            <div className="rounded-lg border border-slateocean/50 bg-obsidian p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-seafoam">
                  Audio preview uploaded
                </span>

                <button
                  type="button"
                  onClick={() => updateMusic("previewAudioUrl", "")}
                  className="text-xs text-red-300 hover:text-red-200"
                >
                  Remove audio
                </button>
              </div>

              <audio
                controls
                preload="metadata"
                src={music.previewAudioUrl}
                className="w-full"
              />
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className={labelClass}>Vibe / Tag</span>
            <input
              className={inputClass}
              value={music.vibe}
              onChange={(event) => updateMusic("vibe", event.target.value)}
              placeholder="city-pop"
            />
          </label>

          <div>
            <span className={labelClass}>Album cover</span>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slateocean/60 bg-obsidian px-3 py-2.5 text-sm text-seafoam/70 transition hover:border-steelteal hover:text-white">
              <Upload size={16} />
              {uploading === "music" ? "Uploading..." : "Upload cover"}

              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading !== ""}
                onChange={(event) => handleImageUpload(event, "music")}
              />
            </label>
          </div>
        </div>

        {music.coverUrl && (
          <div className="flex items-center gap-3">
            <img
              src={music.coverUrl}
              alt="Music cover preview"
              className="h-16 w-16 rounded-lg border border-slateocean object-cover"
            />

            <button
              type="button"
              onClick={() => updateMusic("coverUrl", "")}
              className="text-xs text-red-300 hover:text-red-200"
            >
              Remove cover
            </button>
          </div>
        )}

        <label className="block">
          <span className={labelClass}>Personal note</span>
          <textarea
            className={inputClass}
            rows={3}
            value={music.note}
            onChange={(event) => updateMusic("note", event.target.value)}
            placeholder="What's the story behind this track?"
          />
        </label>

        <button
          type="submit"
          disabled={saving !== "" || uploading !== ""}
          className={saveButtonClass}
        >
          <Save size={16} />
          {saving === "music" ? "Saving..." : "Save music widget"}
        </button>
      </form>

      {/* Reading settings */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSave("reading");
        }}
        className="space-y-5 rounded-xl border border-slateocean/40 bg-void p-5 sm:p-6"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-steelteal/10 p-2 text-steelteal">
            <BookOpen size={19} />
          </div>

          <div>
            <h4 className="font-display font-semibold">Reading widget</h4>
            <p className="text-xs text-seafoam/40">
              Your current read and progress
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className={labelClass}>Book title</span>
            <input
              className={inputClass}
              value={book.title}
              onChange={(event) => updateBook("title", event.target.value)}
              placeholder="Book title"
            />
          </label>

          <label>
            <span className={labelClass}>Author</span>
            <input
              className={inputClass}
              value={book.author}
              onChange={(event) => updateBook("author", event.target.value)}
              placeholder="Author"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className={labelClass}>Current page</span>
            <input
              className={inputClass}
              type="number"
              min="0"
              max={book.totalPages || undefined}
              value={book.currentPage}
              onChange={(event) =>
                updateBook("currentPage", Number(event.target.value))
              }
            />
          </label>

          <label>
            <span className={labelClass}>Total pages</span>
            <input
              className={inputClass}
              type="number"
              min="1"
              value={book.totalPages}
              onChange={(event) =>
                updateBook("totalPages", Number(event.target.value))
              }
            />
          </label>
        </div>

        <div>
          <span className={labelClass}>Book cover</span>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slateocean/60 bg-obsidian px-3 py-2.5 text-sm text-seafoam/70 transition hover:border-steelteal hover:text-white">
            <Upload size={16} />
            {uploading === "reading" ? "Uploading..." : "Upload book cover"}

            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading !== ""}
              onChange={(event) => handleImageUpload(event, "reading")}
            />
          </label>
        </div>

        {book.coverUrl && (
          <div className="flex items-center gap-3">
            <img
              src={book.coverUrl}
              alt="Book cover preview"
              className="h-20 w-14 rounded-lg border border-slateocean object-cover"
            />

            <button
              type="button"
              onClick={() => updateBook("coverUrl", "")}
              className="text-xs text-red-300 hover:text-red-200"
            >
              Remove cover
            </button>
          </div>
        )}

        <label className="block">
          <span className={labelClass}>Reading note</span>
          <textarea
            className={inputClass}
            rows={3}
            value={book.note}
            onChange={(event) => updateBook("note", event.target.value)}
            placeholder="A thought or quote from your reading..."
          />
        </label>

        <button
          type="submit"
          disabled={saving !== "" || uploading !== ""}
          className={saveButtonClass}
        >
          <Save size={16} />
          {saving === "reading" ? "Saving..." : "Save reading widget"}
        </button>
      </form>
    </section>
  );
}
