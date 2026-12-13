import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  FileText,
  Save,
  Send,
  Loader2,
  ImagePlus,
  Pencil,
  Trash2,
  Pin,
  X,
} from "lucide-react";

import { useAdminPosts } from "../../features/posts/hooks/useAdminPosts";
import {
  createPost,
  updatePost,
  deletePost,
  uploadPostImage,
  setPostPinned,
} from "../../features/posts/api/posts.api";

// Convert the TipTap JSON content into readable text for the editor.
function contentToText(content) {
  if (!content) return "";

  if (typeof content === "string") return content;

  function extractText(node) {
    if (!node) return "";

    if (node.type === "text") return node.text || "";

    const children = (node.content || []).map(extractText);

    if (node.type === "paragraph" || node.type === "heading") {
      return children.join("") + "\n";
    }

    return children.join("");
  }

  return (content.content || []).map(extractText).join("").trim();
}

// Convert editor text into a TipTap-compatible JSON document.
function textToContent(text) {
  return {
    type: "doc",
    content: text
      .split("\n")
      .filter((paragraph) => paragraph.trim())
      .map((paragraph) => ({
        type: "paragraph",
        content: [{ type: "text", text: paragraph }],
      })),
  };
}

const emptyForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  postType: "article",
  category: "Uncategorized",
  projectStatus: "",
  imageUrl: "",
  imageCaption: "",
};

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function Posts() {
  const { posts, loading, error, refreshPosts } = useAdminPosts();

  const [form, setForm] = useState(emptyForm);
  const [editingPost, setEditingPost] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [pinningPostId, setPinningPostId] = useState(null);

  const fileInputRef = useRef(null);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function openNewPost() {
    setEditingPost(null);
    setForm(emptyForm);
    setFormError("");
    setMessage("");
    setShowEditor(true);
  }

  function openEditPost(post) {
    setEditingPost(post);

    setForm({
      title: post.title || "",
      slug: post.slug || "",
      excerpt: post.excerpt || "",
      content: contentToText(post.content),
      postType: post.type === "quick" ? "quick" : "article",
      category: post.category || "Uncategorized",
      projectStatus: post.projectStatus || "",
      imageUrl: post.imageUrl || "",
      imageCaption: post.imageCaption || "",
    });

    setFormError("");
    setMessage("");
    setShowEditor(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeEditor() {
    if (saving || uploading) return;

    setShowEditor(false);
    setEditingPost(null);
    setForm(emptyForm);
    setFormError("");
  }

  async function handleImageUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    console.log("Selected image:", file);
    console.log("Image type:", file.type);
    console.log("Image size:", file.size);

    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image.");
      return;
    }

    try {
      setUploading(true);
      setFormError("");

      const imageUrl = await uploadPostImage(file);

      console.log("Uploaded image URL:", imageUrl);

      if (!imageUrl) {
        throw new Error("Supabase did not return an image URL.");
      }

      setForm((current) => ({
        ...current,
        imageUrl,
      }));
    } catch (err) {
      console.error("Image upload error:", err);
      setFormError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(status) {
    if (!form.title.trim()) {
      setFormError("Please enter a post title.");
      return;
    }

    if (!form.slug.trim()) {
      setFormError("Please enter a post slug.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");
      setMessage("");

      const payload = {
        ...form,
        title: form.title.trim(),
        slug: makeSlug(form.slug),
        excerpt: form.excerpt.trim(),
        content: textToContent(form.content),
        status,
        publishedAt:
          status === "published"
            ? editingPost?.publishedAt || new Date().toISOString()
            : null,
      };

      if (editingPost) {
        await updatePost(editingPost.id, payload);
      } else {
        await createPost(payload);
      }

      await refreshPosts();

      setMessage(
        editingPost
          ? "Post updated successfully!"
          : status === "published"
            ? "Post published successfully!"
            : "Draft saved successfully!",
      );

      setShowEditor(false);
      setEditingPost(null);
      setForm(emptyForm);
    } catch (err) {
      setFormError(err.message || "Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePin(post) {
    try {
      setPinningPostId(post.id);
      setFormError("");
      setMessage("");

      await setPostPinned(post.id, !post.isPinned);

      await refreshPosts();

      setMessage(
        post.isPinned
          ? `"${post.title}" has been unpinned.`
          : `"${post.title}" has been pinned.`,
      );
    } catch (err) {
      setFormError(err.message || "Failed to update pin status.");
    } finally {
      setPinningPostId(null);
    }
  }

  async function handleDelete(post) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${post.title}"? This cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setMessage("");
      await deletePost(post.id);
      await refreshPosts();

      if (editingPost?.id === post.id) {
        closeEditor();
      }

      setMessage("Post deleted successfully.");
    } catch (err) {
      setFormError(err.message || "Failed to delete post.");
    }
  }

  return (
    <main className="min-h-screen bg-obsidian px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/admin"
          className="mb-8 inline-flex items-center gap-2 text-sm text-seafoam/60 transition hover:text-seafoam"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-steelteal">
              tidepool.log / administration
            </p>

            <h1 className="mt-3 font-display text-3xl font-bold">
              Manage your posts.
            </h1>

            <p className="mt-2 text-sm text-seafoam/60">
              Create, edit, and organize your little corner of the internet.
            </p>
          </div>

          {!showEditor && (
            <button
              onClick={openNewPost}
              className="inline-flex items-center gap-2 rounded-xl bg-steelteal px-5 py-3 text-sm font-semibold text-obsidian transition hover:bg-seafoam"
            >
              <Plus size={17} />
              New post
            </button>
          )}
        </div>

        {message && (
          <div className="mb-5 rounded-xl border border-steelteal/30 bg-steelteal/10 p-4 text-sm text-seafoam">
            {message}
          </div>
        )}

        {formError && (
          <div className="mb-5 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">
            {formError}
          </div>
        )}

        {showEditor && (
          <section className="mb-10 rounded-2xl border border-white/10 bg-void p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-steelteal">
                  {editingPost ? "Editing post" : "New entry"}
                </p>

                <h2 className="mt-2 text-xl font-semibold">
                  {editingPost ? "Update your post" : "Create something new"}
                </h2>
              </div>

              <button
                onClick={closeEditor}
                disabled={saving || uploading}
                className="rounded-lg p-2 text-seafoam/60 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
                aria-label="Close editor"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid gap-5">
              <div>
                <label className="mb-2 block text-sm text-seafoam/70">
                  Title *
                </label>

                <input
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;

                    setForm((current) => ({
                      ...current,
                      title,
                      slug: editingPost ? current.slug : makeSlug(title),
                    }));
                  }}
                  placeholder="Give your post a title..."
                  className="w-full rounded-xl border border-white/10 bg-midnight px-4 py-3 text-sm outline-none focus:border-steelteal"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-seafoam/70">
                  Slug *
                </label>

                <input
                  value={form.slug}
                  onChange={(e) => updateField("slug", e.target.value)}
                  placeholder="your-post-url"
                  className="w-full rounded-xl border border-white/10 bg-midnight px-4 py-3 text-sm outline-none focus:border-steelteal"
                />
                <p className="mt-1 text-xs text-seafoam/40">
                  This becomes the post's URL identifier.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm text-seafoam/70">
                  Excerpt
                </label>

                <textarea
                  value={form.excerpt}
                  onChange={(e) => updateField("excerpt", e.target.value)}
                  rows={2}
                  placeholder="A short introduction..."
                  className="w-full rounded-xl border border-white/10 bg-midnight px-4 py-3 text-sm outline-none focus:border-steelteal"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-seafoam/70">
                    Post type
                  </label>

                  <select
                    value={form.postType}
                    onChange={(e) => updateField("postType", e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-midnight px-4 py-3 text-sm outline-none focus:border-steelteal"
                  >
                    <option value="article">Article</option>
                    <option value="quick">Quick update</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-seafoam/70">
                    Category
                  </label>

                  <input
                    value={form.category}
                    onChange={(e) => updateField("category", e.target.value)}
                    placeholder="Personal, Development..."
                    className="w-full rounded-xl border border-white/10 bg-midnight px-4 py-3 text-sm outline-none focus:border-steelteal"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-seafoam/70">
                    Project status
                  </label>

                  <input
                    value={form.projectStatus}
                    onChange={(e) =>
                      updateField("projectStatus", e.target.value)
                    }
                    placeholder="In Progress, Completed..."
                    className="w-full rounded-xl border border-white/10 bg-midnight px-4 py-3 text-sm outline-none focus:border-steelteal"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-seafoam/70">
                  Content
                </label>

                <textarea
                  value={form.content}
                  onChange={(e) => updateField("content", e.target.value)}
                  rows={10}
                  placeholder="Write your thoughts here..."
                  className="w-full rounded-xl border border-white/10 bg-midnight px-4 py-3 text-sm leading-7 outline-none focus:border-steelteal"
                />
                <p className="mt-1 text-xs text-seafoam/40">
                  Separate paragraphs with a blank line. This is a simple text
                  editor for now; rich text formatting can come later.
                </p>
              </div>

              {/* Image upload */}
              <div>
                <label className="mb-2 block text-sm text-seafoam/70">
                  Featured image
                </label>

                {form.imageUrl && (
                  <div className="mb-4 overflow-hidden rounded-xl border border-white/10">
                    <img
                      src={form.imageUrl}
                      alt={form.imageCaption || "Post preview"}
                      className="max-h-80 w-full object-cover"
                    />

                    <div className="flex items-center justify-between gap-3 bg-midnight p-3">
                      <span className="truncate text-xs text-seafoam/60">
                        Image selected
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          updateField("imageUrl", "");
                          updateField("imageCaption", "");
                        }}
                        className="inline-flex shrink-0 items-center gap-1 text-xs text-red-300 hover:text-red-200"
                      >
                        <X size={14} />
                        Remove image
                      </button>
                    </div>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-steelteal/40 bg-midnight px-4 py-6 text-sm text-seafoam/70 transition hover:border-steelteal hover:text-seafoam disabled:opacity-50"
                >
                  {uploading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Uploading image...
                    </>
                  ) : (
                    <>
                      <ImagePlus size={18} />
                      {form.imageUrl ? "Replace image" : "Choose an image"}
                    </>
                  )}
                </button>

                <p className="mt-2 text-xs text-seafoam/40">
                  Select an image from your device. It will be uploaded to
                  Supabase Storage.
                </p>
              </div>

              {form.imageUrl && (
                <div>
                  <label className="mb-2 block text-sm text-seafoam/70">
                    Image caption
                  </label>

                  <input
                    value={form.imageCaption}
                    onChange={(e) =>
                      updateField("imageCaption", e.target.value)
                    }
                    placeholder="Describe your image..."
                    className="w-full rounded-xl border border-white/10 bg-midnight px-4 py-3 text-sm outline-none focus:border-steelteal"
                  />
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  onClick={closeEditor}
                  disabled={saving || uploading}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm text-seafoam/70 transition hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  onClick={() => handleSave("draft")}
                  disabled={saving || uploading}
                  className="inline-flex items-center gap-2 rounded-xl border border-steelteal/40 px-5 py-3 text-sm text-seafoam transition hover:bg-steelteal/10 disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  Save draft
                </button>

                <button
                  onClick={() => handleSave("published")}
                  disabled={saving || uploading}
                  className="inline-flex items-center gap-2 rounded-xl bg-steelteal px-5 py-3 text-sm font-semibold text-obsidian transition hover:bg-seafoam disabled:opacity-50"
                >
                  <Send size={16} />
                  {editingPost?.status === "published"
                    ? "Update & publish"
                    : "Publish"}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Post list */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold">All posts</h2>
            <span className="font-mono text-xs text-seafoam/50">
              {posts.length} entries
            </span>
          </div>

          {loading ? (
            <div className="flex items-center gap-3 py-12 text-sm text-seafoam/60">
              <Loader2 size={18} className="animate-spin" />
              Loading posts...
            </div>
          ) : error ? (
            <p className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-200">
              {error}
            </p>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 py-16 text-center">
              <FileText className="mx-auto mb-3 text-steelteal" size={28} />
              <p className="text-sm text-seafoam/70">No posts yet.</p>
              <p className="mt-1 text-xs text-seafoam/40">
                Create your first entry to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-void p-4 sm:flex-row sm:items-center"
                >
                  {post.imageUrl ? (
                    <img
                      src={post.imageUrl}
                      alt={post.imageCaption || post.title}
                      className="h-20 w-full rounded-lg object-cover sm:w-24"
                    />
                  ) : (
                    <div className="flex h-20 w-full items-center justify-center rounded-lg bg-midnight text-steelteal sm:w-24">
                      <FileText size={24} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      {post.isPinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-steelteal/15 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-seafoam">
                          <Pin size={11} />
                          Pinned
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-1 font-mono text-[10px] uppercase tracking-wider ${
                          post.status === "published"
                            ? "bg-steelteal/15 text-seafoam"
                            : "bg-white/10 text-white/50"
                        }`}
                      >
                        {post.status}
                      </span>

                      <span className="text-xs text-seafoam/40">
                        {post.type === "quick" ? "Quick update" : "Article"}
                      </span>

                      {post.category && (
                        <span className="text-xs text-seafoam/40">
                          · {post.category}
                        </span>
                      )}
                    </div>

                    <h3 className="truncate font-semibold">
                      {post.title || "Untitled post"}
                    </h3>

                    <p className="mt-1 truncate text-xs text-seafoam/40">
                      /{post.slug}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleTogglePin(post)}
                      disabled={pinningPostId === post.id}
                      aria-label={post.isPinned ? "Unpin post" : "Pin post"}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition disabled:opacity-50 ${
                        post.isPinned
                          ? "border-steelteal/40 bg-steelteal/10 text-seafoam"
                          : "border-white/10 text-seafoam/70 hover:bg-white/5 hover:text-seafoam"
                      }`}
                    >
                      {pinningPostId === post.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Pin size={14} />
                      )}

                      {post.isPinned ? "Unpin" : "Pin"}
                    </button>
                    <button
                      onClick={() => openEditPost(post)}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-seafoam/70 transition hover:bg-white/5 hover:text-seafoam"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(post)}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-400/20 px-3 py-2 text-xs text-red-300 transition hover:bg-red-400/10"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
