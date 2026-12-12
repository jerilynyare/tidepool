import { supabase } from "../../../lib/supabase";

const WIDGETS_BUCKET = "tidelog-images";

export const DEFAULT_MUSIC = {
  title: "Midnight Pretenders",
  artist: "Tomoko Aran • Fuyü-Kūkan (1983)",
  spotifyUrl: "",
  coverUrl: "",
  previewAudioUrl: "",
  vibe: "city-pop",
  note: "Warm analog synth pads on heavy rotation while debugging CSS grids after midnight.",
};

export const DEFAULT_BOOK = {
  title: "The Creative Act: A Way of Being",
  author: "Rick Rubin",
  coverUrl: "",
  currentPage: 276,
  totalPages: 406,
  note: "Look for what you notice but no one else sees.",
};

export async function getWidgetSettings() {
  const { data, error } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", ["music", "reading"]);

  if (error) throw error;

  const settings = Object.fromEntries(
    (data ?? []).map((item) => [item.key, item.value]),
  );

  return {
    music: { ...DEFAULT_MUSIC, ...(settings.music ?? {}) },
    reading: { ...DEFAULT_BOOK, ...(settings.reading ?? {}) },
  };
}

export async function saveWidgetSetting(key, value) {
  const { data, error } = await supabase
    .from("site_settings")
    .upsert(
      {
        key,
        value,
        is_public: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" },
    )
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function uploadWidgetImage(file) {
  if (!file) throw new Error("No image selected.");

  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file.");
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `widgets/${crypto.randomUUID()}-${safeName}`;

  const { data, error } = await supabase.storage
    .from(WIDGETS_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;

  const { data: publicData } = supabase.storage
    .from(WIDGETS_BUCKET)
    .getPublicUrl(data.path);

  return publicData.publicUrl;
}

export async function uploadWidgetAudio(file) {
  if (!file) throw new Error("No audio file selected.");

  const allowedTypes = [
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/x-wav",
    "audio/ogg",
    "audio/mp4",
    "audio/x-m4a",
  ];

  const allowedExtensions = [".mp3", ".wav", ".ogg", ".m4a"];

  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();

  if (
    !allowedTypes.includes(file.type) &&
    !allowedExtensions.includes(extension)
  ) {
    throw new Error("Please select an MP3, WAV, OGG, or M4A audio file.");
  }

  const maxSize = 20 * 1024 * 1024;

  if (file.size > maxSize) {
    throw new Error("Audio file must be 20 MB or smaller.");
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `widgets/audio/${crypto.randomUUID()}-${safeName}`;

  const { data, error } = await supabase.storage
    .from(WIDGETS_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

  if (error) throw error;

  const { data: publicData } = supabase.storage
    .from(WIDGETS_BUCKET)
    .getPublicUrl(data.path);

  return publicData.publicUrl;
}
