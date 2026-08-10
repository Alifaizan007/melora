import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const BUCKET = "melora-gallery";

export const CATEGORIES = [
  "Bridal",
  "Engagement",
  "Reception",
  "Party",
  "Editorial",
  "Transformation",
] as const;

async function getServerDb() {
  const { supabaseAdmin } = await import(
    "@/integrations/supabase/client.server"
  );
  return supabaseAdmin as any;
}

async function getStaffDb(userId: string) {
  const db = await getServerDb();
  const { data: roleRows, error } = await db
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);

  if (error) throw new Error(`Failed to verify role: ${error.message}`);

  const roles = (roleRows ?? []).map((row: any) =>
    String(row.role ?? "").toLowerCase(),
  );
  const allowedRoles = new Set(["owner", "admin", "staff", "super_admin"]);

  if (!roles.some((role: string) => allowedRoles.has(role))) {
    throw new Error(
      roles.length > 0
        ? `Forbidden role: ${roles.join(", ")}`
        : "Forbidden: no staff role assigned",
    );
  }

  return db;
}

function publicUrlFor(db: any, path: string) {
  return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl as string;
}

function normaliseExtension(name: string) {
  return (name.split(".").pop()?.toLowerCase() || "").replace(/[^a-z0-9]/g, "");
}

function validateUploadMeta(input: {
  scope: "gallery" | "testimonial";
  media_type: "image" | "video";
  file_name: string;
  file_size: number;
  mime_type: string;
}) {
  const imageMimes = new Set(["image/jpeg", "image/png", "image/webp"]);
  const videoMimes = new Set(["video/mp4", "video/webm"]);

  if (input.scope === "testimonial" && input.media_type !== "image") {
    throw new Error("Testimonials support image uploads only.");
  }

  if (input.media_type === "image" && !imageMimes.has(input.mime_type)) {
    throw new Error("Use JPG, PNG or WEBP images.");
  }
  if (input.media_type === "video" && !videoMimes.has(input.mime_type)) {
    throw new Error("Use MP4 or WEBM videos.");
  }

  const maxBytes = input.media_type === "image" ? 15 * 1024 * 1024 : 120 * 1024 * 1024;
  if (input.file_size <= 0 || input.file_size > maxBytes) {
    throw new Error(
      input.media_type === "image"
        ? "Image must be 15 MB or smaller."
        : "Video must be 120 MB or smaller.",
    );
  }

  const ext = normaliseExtension(input.file_name);
  const allowed = input.media_type === "image"
    ? new Set(["jpg", "jpeg", "png", "webp"])
    : new Set(["mp4", "webm"]);
  if (!allowed.has(ext)) throw new Error("Unsupported file extension.");

  return ext;
}

const galleryPublicSchema = z.object({
  category: z.string().max(80).optional(),
  featured: z.boolean().optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(48).default(24),
});

export const listPublicGallery = createServerFn({ method: "GET" })
  .inputValidator((raw: unknown) => galleryPublicSchema.parse(raw ?? {}))
  .handler(async ({ data }) => {
    const db = await getServerDb();
    const start = (data.page - 1) * data.pageSize;
    let q = db
      .from("gallery_items")
      .select(
        "id,media_type,public_url,title,caption,category,alt_text,is_featured,sort_order,created_at",
        { count: "exact" },
      )
      .eq("is_published", true);

    if (data.category) q = q.eq("category", data.category);
    if (data.featured) q = q.eq("is_featured", true);

    q = q
      .order("is_featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .range(start, start + data.pageSize - 1);

    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    return { rows: rows ?? [], total: count ?? 0, page: data.page, pageSize: data.pageSize };
  });

const testimonialPublicSchema = z.object({
  featured: z.boolean().optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(24).default(12),
});

export const listPublicTestimonials = createServerFn({ method: "GET" })
  .inputValidator((raw: unknown) => testimonialPublicSchema.parse(raw ?? {}))
  .handler(async ({ data }) => {
    const db = await getServerDb();
    const start = (data.page - 1) * data.pageSize;
    let q = db
      .from("testimonials")
      .select(
        "id,client_name,occasion,city,testimonial,rating,client_image_url,is_featured,sort_order,created_at",
        { count: "exact" },
      )
      .eq("is_published", true);

    if (data.featured) q = q.eq("is_featured", true);

    q = q
      .order("is_featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .range(start, start + data.pageSize - 1);

    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    return { rows: rows ?? [], total: count ?? 0, page: data.page, pageSize: data.pageSize };
  });

const uploadTicketSchema = z.object({
  scope: z.enum(["gallery", "testimonial"]),
  media_type: z.enum(["image", "video"]),
  file_name: z.string().min(1).max(240),
  file_size: z.number().int().positive(),
  mime_type: z.string().min(3).max(120),
});

export const createContentUploadTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => uploadTicketSchema.parse(raw))
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const ext = validateUploadMeta(data);
    const path = `${data.scope}/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;
    const { data: signed, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !signed?.token) {
      throw new Error(error?.message || "Could not create upload ticket.");
    }
    return { bucket: BUCKET, path, token: signed.token };
  });

export const listAdminGallery = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await getStaffDb(context.userId);
    const { data, error } = await db
      .from("gallery_items")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(250);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const galleryCreateSchema = z.object({
  media_type: z.enum(["image", "video"]),
  storage_path: z.string().min(3).max(500),
  title: z.string().trim().max(160).optional(),
  caption: z.string().trim().max(1200).optional(),
  category: z.string().trim().max(80).optional(),
  alt_text: z.string().trim().max(240).optional(),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(false),
  sort_order: z.number().int().min(0).max(9999).default(0),
});

export const createGalleryItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => galleryCreateSchema.parse(raw))
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { data: row, error } = await db
      .from("gallery_items")
      .insert({
        ...data,
        public_url: publicUrlFor(db, data.storage_path),
        title: data.title || null,
        caption: data.caption || null,
        category: data.category || null,
        alt_text: data.alt_text || null,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

const galleryUpdateSchema = galleryCreateSchema
  .omit({ media_type: true, storage_path: true })
  .extend({ id: z.string().uuid() });

export const updateGalleryItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => galleryUpdateSchema.parse(raw))
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { id, ...patch } = data;
    const { data: row, error } = await db
      .from("gallery_items")
      .update({
        ...patch,
        title: patch.title || null,
        caption: patch.caption || null,
        category: patch.category || null,
        alt_text: patch.alt_text || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteGalleryItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => z.object({ id: z.string().uuid() }).parse(raw))
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { data: row, error: findError } = await db
      .from("gallery_items")
      .select("id,storage_path")
      .eq("id", data.id)
      .maybeSingle();
    if (findError) throw new Error(findError.message);
    if (!row) throw new Error("Gallery item not found.");

    const { error: storageError } = await db.storage.from(BUCKET).remove([row.storage_path]);
    if (storageError) throw new Error(storageError.message);

    const { error } = await db.from("gallery_items").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listAdminTestimonials = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await getStaffDb(context.userId);
    const { data, error } = await db
      .from("testimonials")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(250);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const testimonialSchema = z.object({
  client_name: z.string().trim().min(2).max(120),
  occasion: z.string().trim().max(120).optional(),
  city: z.string().trim().max(120).optional(),
  testimonial: z.string().trim().min(5).max(2400),
  rating: z.number().int().min(1).max(5).optional(),
  client_image_path: z.string().max(500).optional(),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(false),
  sort_order: z.number().int().min(0).max(9999).default(0),
});

export const createTestimonial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => testimonialSchema.parse(raw))
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { data: row, error } = await db
      .from("testimonials")
      .insert({
        ...data,
        occasion: data.occasion || null,
        city: data.city || null,
        client_image_path: data.client_image_path || null,
        client_image_url: data.client_image_path ? publicUrlFor(db, data.client_image_path) : null,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateTestimonial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) =>
    testimonialSchema.partial().extend({ id: z.string().uuid() }).parse(raw),
  )
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { id, ...patch } = data;
    const update: any = { ...patch, updated_at: new Date().toISOString() };

    if (patch.client_image_path !== undefined) {
      update.client_image_path = patch.client_image_path || null;
      update.client_image_url = patch.client_image_path
        ? publicUrlFor(db, patch.client_image_path)
        : null;
    }

    const { data: row, error } = await db
      .from("testimonials")
      .update(update)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteTestimonial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => z.object({ id: z.string().uuid() }).parse(raw))
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { data: row, error: findError } = await db
      .from("testimonials")
      .select("id,client_image_path")
      .eq("id", data.id)
      .maybeSingle();
    if (findError) throw new Error(findError.message);
    if (!row) throw new Error("Testimonial not found.");

    if (row.client_image_path) {
      const { error: storageError } = await db.storage.from(BUCKET).remove([row.client_image_path]);
      if (storageError) throw new Error(storageError.message);
    }

    const { error } = await db.from("testimonials").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
