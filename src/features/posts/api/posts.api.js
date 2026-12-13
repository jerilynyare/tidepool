import { supabase } from "../../../lib/supabase";

function mapPost(post) {
  return {
    id: post.id,
    slug: post.slug,
    type: post.post_type === "quick" ? "quick" : "long",
    category: post.category,

    status: post.status,
    projectStatus: post.project_status,

    title: post.title,
    excerpt: post.excerpt,
    content: post.content,
    imageUrl: post.image_url,
    imageCaption: post.image_caption,
    highlight: post.highlight,
    isPinned: post.is_pinned ?? false,
    tags: (post.post_tags ?? []).map((item) => item.tags?.name).filter(Boolean),

    publishedAt: post.published_at,
    createdAt: post.created_at,
    updatedAt: post.updated_at,
  };
}

const POST_SELECT = `
  id,
  title,
  slug,
  excerpt,
  content,
  post_type,
  category,
  project_status,
  status,
  image_url,
  image_caption,
  highlight,
  is_pinned,
  published_at,
  created_at,
  updated_at,
  post_tags (
    tags (
      name
    )
  )
`;

const POSTS_BUCKET = "tidelog-images";

// Public homepage: published posts only
export async function getPublishedPosts() {
  const { data, error } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data.map(mapPost);
}

// Admin dashboard: all posts, including drafts
export async function getAdminPosts() {
  const { data, error } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data.map(mapPost);
}

export async function createPost(post) {
  const { data, error } = await supabase
    .from("posts")
    .insert({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      post_type: post.postType,
      category: post.category,
      project_status: post.projectStatus || null,
      image_url: post.imageUrl || null,
      image_caption: post.imageCaption || null,
      status: post.status,
      published_at:
        post.status === "published" ? new Date().toISOString() : null,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Upload an image to Supabase Storage

export async function uploadPostImage(file) {
  if (!file) {
    throw new Error("No image selected.");
  }

  const filePath = `posts/${crypto.randomUUID()}-${file.name.replace(
    /[^a-zA-Z0-9._-]/g,
    "_",
  )}`;

  const { data, error } = await supabase.storage
    .from(POSTS_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    console.error("Supabase storage error:", error);
    throw error;
  }

  const { data: publicData } = supabase.storage
    .from(POSTS_BUCKET)
    .getPublicUrl(data.path);

  console.log("Public image URL:", publicData.publicUrl);

  return publicData.publicUrl;
}

// Update an existing post
export async function updatePost(id, post) {
  const { data, error } = await supabase
    .from("posts")
    .update({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      post_type: post.postType,
      category: post.category,
      project_status: post.projectStatus || null,
      image_url: post.imageUrl || null,
      image_caption: post.imageCaption || null,
      status: post.status,
      published_at:
        post.status === "published"
          ? post.publishedAt || new Date().toISOString()
          : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Pin or unpin a post
export async function setPostPinned(id, isPinned) {
  const { data, error } = await supabase
    .from("posts")
    .update({
      is_pinned: isPinned,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id, is_pinned")
    .single();

  if (error) throw error;

  return data;
}

// Delete a post
export async function deletePost(id) {
  const { error } = await supabase.from("posts").delete().eq("id", id);

  if (error) throw error;
}
