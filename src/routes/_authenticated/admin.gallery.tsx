import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { MessageSquareQuote, Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  CATEGORIES,
  createContentUploadTicket,
  createGalleryItem,
  createTestimonial,
  deleteGalleryItem,
  deleteTestimonial,
  listAdminGallery,
  listAdminTestimonials,
  updateGalleryItem,
  updateTestimonial,
} from "@/lib/content.functions";

export const Route = createFileRoute("/_authenticated/admin/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery CMS · Studio · Melora Luxe" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminGalleryPage,
});

function AdminGalleryPage() {
  const [tab, setTab] = useState<"gallery" | "testimonials">("gallery");

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 text-[#2b211a] md:px-8 md:py-9">
      <div className="mb-7 flex flex-col gap-5 border-b border-[#7b6250]/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[0.56rem] tracking-[0.32em] uppercase text-[#a07955]">Content Studio</p>
          <h1 className="mt-2 font-serif text-3xl font-light tracking-[-0.03em] md:text-5xl">Gallery & Client Love</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#655347]/58">
            Upload portfolio work and manage testimonials without editing site code.
          </p>
        </div>

        <div className="flex rounded-full border border-[#7b6250]/10 bg-white/56 p-1">
          {(["gallery", "testimonials"] as const).map((value) => (
            <button
              key={value}
              onClick={() => setTab(value)}
              className={`rounded-full px-4 py-2 text-[0.58rem] tracking-[0.2em] uppercase transition ${
                tab === value ? "bg-[#251b16] text-[#fffaf5]" : "text-[#655347]/60"
              }`}
            >
              {value === "gallery" ? "Gallery" : "Testimonials"}
            </button>
          ))}
        </div>
      </div>

      {tab === "gallery" ? <GalleryAdmin /> : <TestimonialsAdmin />}
    </div>
  );
}

function GalleryAdmin() {
  const list = useServerFn(listAdminGallery);
  const ticketFn = useServerFn(createContentUploadTicket);
  const createFn = useServerFn(createGalleryItem);
  const updateFn = useServerFn(updateGalleryItem);
  const deleteFn = useServerFn(deleteGalleryItem);
  const qc = useQueryClient();

  const q = useQuery({ queryKey: ["admin-gallery-cms"], queryFn: () => list() });

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("");
  const [altText, setAltText] = useState("");
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(false);
  const [sortOrder, setSortOrder] = useState(0);
  const [progress, setProgress] = useState(0);
  const [filterCategory, setFilterCategory] = useState("");
  const [filterState, setFilterState] = useState("");

  const upload = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Choose an image or video first.");
      const mediaType = file.type.startsWith("video/") ? "video" : "image";
      setProgress(10);
      const ticket = await ticketFn({
        data: {
          scope: "gallery",
          media_type: mediaType,
          file_name: file.name,
          file_size: file.size,
          mime_type: file.type,
        },
      });
      setProgress(35);
      const pulse = window.setInterval(() => setProgress((v) => (v < 82 ? v + 6 : v)), 220);
      try {
        const { error } = await supabase.storage
          .from(ticket.bucket)
          .uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: file.type });
        if (error) throw new Error(error.message);
      } finally {
        window.clearInterval(pulse);
      }
      setProgress(90);
      await createFn({
        data: {
          media_type: mediaType,
          storage_path: ticket.path,
          title: title.trim() || undefined,
          caption: caption.trim() || undefined,
          category: category || undefined,
          alt_text: altText.trim() || undefined,
          is_featured: featured,
          is_published: published,
          sort_order: sortOrder,
        },
      });
      setProgress(100);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["admin-gallery-cms"] });
      setFile(null); setTitle(""); setCaption(""); setCategory(""); setAltText("");
      setFeatured(false); setPublished(false); setSortOrder(0);
      window.setTimeout(() => setProgress(0), 700);
    },
    onError: () => setProgress(0),
  });

  const save = useMutation({
    mutationFn: (data: any) => updateFn({ data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-gallery-cms"] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-gallery-cms"] }),
  });

  const filteredRows = (q.data ?? []).filter((item: any) => {
    if (filterCategory && item.category !== filterCategory) return false;
    if (filterState === "published" && !item.is_published) return false;
    if (filterState === "draft" && item.is_published) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <section className="rounded-[1.35rem] border border-white/72 bg-white/62 p-5 shadow-[0_18px_55px_rgba(78,52,36,.055)] md:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f1e1d4]/72"><Upload className="h-4 w-4 text-[#a47a55]" /></div>
          <div>
            <h2 className="font-serif text-2xl">Upload new work</h2>
            <p className="mt-1 text-xs text-[#655347]/48">JPG/PNG/WEBP ≤15 MB · MP4/WEBM ≤120 MB</p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="rounded-xl border border-dashed border-[#b68a62]/24 bg-[#f7eee6]/54 p-4 text-sm" />
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (optional)" className="rounded-xl border border-[#7b6250]/10 bg-white/82 px-4 py-3 text-sm" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-[#7b6250]/10 bg-white/82 px-4 py-3 text-sm">
            <option value="">Category (optional)</option>
            {CATEGORIES.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <input value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="Alt text" className="rounded-xl border border-[#7b6250]/10 bg-white/82 px-4 py-3 text-sm" />
          <textarea value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption" rows={3} className="md:col-span-2 rounded-xl border border-[#7b6250]/10 bg-white/82 px-4 py-3 text-sm" />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-[#655347]/68">
          <label className="flex items-center gap-2"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />Featured</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />Publish now</label>
          <label className="flex items-center gap-2">Order <input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value) || 0)} className="w-20 rounded-lg border border-[#7b6250]/10 bg-white/82 px-2 py-1.5" /></label>
        </div>

        {progress > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-[#655347]/48"><span>{progress < 100 ? "Uploading…" : "Uploaded"}</span><span>{progress}%</span></div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#7b6250]/8"><div className="h-full bg-[#ad8154] transition-all" style={{ width: `${progress}%` }} /></div>
          </div>
        )}

        {upload.isError && <p className="mt-4 text-sm text-[#a65f66]">{(upload.error as Error).message}</p>}
        <button onClick={() => upload.mutate()} disabled={!file || upload.isPending} className="mt-5 rounded-full bg-[#251b16] px-6 py-3 text-[0.6rem] tracking-[0.24em] uppercase text-[#fffaf5] hover:bg-[#ad8154] disabled:opacity-45">{upload.isPending ? "Uploading…" : "Upload media"}</button>
      </section>

      {q.isError && <p className="rounded-xl border border-[#c98e94]/20 bg-[#fff1f2]/76 px-4 py-3 text-sm text-[#a65f66]">{(q.error as Error).message}</p>}

      <div className="flex flex-wrap gap-2 rounded-[1rem] border border-[#7b6250]/8 bg-white/48 p-3">
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="rounded-lg border border-[#7b6250]/10 bg-white/82 px-3 py-2 text-sm">
          <option value="">All categories</option>
          {CATEGORIES.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
        <select value={filterState} onChange={(e) => setFilterState(e.target.value)} className="rounded-lg border border-[#7b6250]/10 bg-white/82 px-3 py-2 text-sm">
          <option value="">All states</option>
          <option value="published">Published</option>
          <option value="draft">Unpublished</option>
        </select>
        <span className="ml-auto self-center text-xs text-[#655347]/48">{filteredRows.length} shown</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredRows.map((item: any) => (
          <GalleryEditor key={item.id} item={item} onSave={(payload) => save.mutate(payload)} onDelete={() => {
            if (window.confirm("Permanently delete this media from the gallery and storage?")) remove.mutate(item.id);
          }} />
        ))}
      </div>
    </div>
  );
}

function GalleryEditor({ item, onSave, onDelete }: { item: any; onSave: (payload: any) => void; onDelete: () => void }) {
  const [title, setTitle] = useState(item.title ?? "");
  const [caption, setCaption] = useState(item.caption ?? "");
  const [category, setCategory] = useState(item.category ?? "");
  const [altText, setAltText] = useState(item.alt_text ?? "");
  const [featured, setFeatured] = useState(Boolean(item.is_featured));
  const [published, setPublished] = useState(Boolean(item.is_published));
  const [sortOrder, setSortOrder] = useState(Number(item.sort_order ?? 0));

  return (
    <article className="overflow-hidden rounded-[1.3rem] border border-white/72 bg-white/62 shadow-[0_18px_55px_rgba(78,52,36,.055)]">
      <div className="aspect-[4/3] overflow-hidden bg-[#efe3d7]">
        {item.media_type === "video" ? (
          <video src={item.public_url} muted playsInline preload="metadata" controls className="h-full w-full object-cover" />
        ) : (
          <img src={item.public_url} alt={item.alt_text || item.title || "Melora Luxe gallery"} loading="lazy" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="space-y-3 p-4">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="w-full rounded-lg border border-[#7b6250]/10 bg-white/82 px-3 py-2 text-sm" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-[#7b6250]/10 bg-white/82 px-3 py-2 text-sm"><option value="">No category</option>{CATEGORIES.map((value) => <option key={value}>{value}</option>)}</select>
        <textarea value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption" rows={2} className="w-full rounded-lg border border-[#7b6250]/10 bg-white/82 px-3 py-2 text-sm" />
        <textarea value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="Alt text" rows={2} className="w-full rounded-lg border border-[#7b6250]/10 bg-white/82 px-3 py-2 text-sm" />
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#655347]/64">
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />Featured</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />Published</label>
          <label className="ml-auto flex items-center gap-1.5">Order <input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value) || 0)} className="w-16 rounded-md border border-[#7b6250]/10 bg-white/82 px-2 py-1" /></label>
        </div>
        <div className="flex gap-2 border-t border-[#7b6250]/8 pt-3">
          <button onClick={() => onSave({ id: item.id, title: title.trim() || undefined, caption: caption.trim() || undefined, category: category || undefined, alt_text: altText.trim() || undefined, is_featured: featured, is_published: published, sort_order: sortOrder })} className="flex-1 rounded-full bg-[#251b16] px-4 py-2.5 text-[0.55rem] tracking-[0.2em] uppercase text-[#fffaf5] hover:bg-[#ad8154]">Save</button>
          <button onClick={onDelete} className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c98e94]/20 bg-[#fff1f2]/72 text-[#a65f66]" aria-label="Delete media"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>
    </article>
  );
}

function TestimonialsAdmin() {
  const list = useServerFn(listAdminTestimonials);
  const ticketFn = useServerFn(createContentUploadTicket);
  const createFn = useServerFn(createTestimonial);
  const updateFn = useServerFn(updateTestimonial);
  const deleteFn = useServerFn(deleteTestimonial);
  const qc = useQueryClient();

  const q = useQuery({ queryKey: ["admin-testimonials-cms"], queryFn: () => list() });
  const [name, setName] = useState("");
  const [occasion, setOccasion] = useState("");
  const [city, setCity] = useState("");
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(5);
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(false);
  const [sortOrder, setSortOrder] = useState(0);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const create = useMutation({
    mutationFn: async () => {
      if (!name.trim()) throw new Error("Client name is required.");
      if (!review.trim()) throw new Error("Testimonial is required.");
      let imagePath: string | undefined;
      if (imageFile) {
        const ticket = await ticketFn({ data: { scope: "testimonial", media_type: "image", file_name: imageFile.name, file_size: imageFile.size, mime_type: imageFile.type } });
        const { error } = await supabase.storage.from(ticket.bucket).uploadToSignedUrl(ticket.path, ticket.token, imageFile, { contentType: imageFile.type });
        if (error) throw new Error(error.message);
        imagePath = ticket.path;
      }
      await createFn({ data: { client_name: name.trim(), occasion: occasion.trim() || undefined, city: city.trim() || undefined, testimonial: review.trim(), rating, client_image_path: imagePath, is_featured: featured, is_published: published, sort_order: sortOrder } });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["admin-testimonials-cms"] });
      setName(""); setOccasion(""); setCity(""); setReview(""); setRating(5); setFeatured(false); setPublished(false); setSortOrder(0); setImageFile(null);
    },
  });

  const save = useMutation({ mutationFn: (data: any) => updateFn({ data }), onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-testimonials-cms"] }) });
  const remove = useMutation({ mutationFn: (id: string) => deleteFn({ data: { id } }), onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-testimonials-cms"] }) });

  return (
    <div className="space-y-6">
      <section className="rounded-[1.35rem] border border-white/72 bg-white/62 p-5 shadow-[0_18px_55px_rgba(78,52,36,.055)] md:p-6">
        <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f1e1d4]/72"><MessageSquareQuote className="h-4 w-4 text-[#a47a55]" /></div><h2 className="font-serif text-2xl">Add client love</h2></div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Client name" className="rounded-xl border border-[#7b6250]/10 bg-white/82 px-4 py-3 text-sm" />
          <input value={occasion} onChange={(e) => setOccasion(e.target.value)} placeholder="Occasion e.g. Bridal" className="rounded-xl border border-[#7b6250]/10 bg-white/82 px-4 py-3 text-sm" />
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="rounded-xl border border-[#7b6250]/10 bg-white/82 px-4 py-3 text-sm" />
          <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="rounded-xl border border-[#7b6250]/10 bg-white/82 px-4 py-3 text-sm">{[5,4,3,2,1].map((value) => <option key={value} value={value}>{value} / 5</option>)}</select>
          <textarea value={review} onChange={(e) => setReview(e.target.value)} placeholder="Testimonial" rows={5} className="md:col-span-2 rounded-xl border border-[#7b6250]/10 bg-white/82 px-4 py-3 text-sm" />
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} className="rounded-xl border border-dashed border-[#b68a62]/24 bg-[#f7eee6]/54 p-4 text-sm" />
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#7b6250]/8 bg-white/50 p-4 text-sm text-[#655347]/64">
            <label className="flex items-center gap-2"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />Featured</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />Publish</label>
            <label className="ml-auto flex items-center gap-2">Order <input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value) || 0)} className="w-20 rounded-lg border border-[#7b6250]/10 bg-white/82 px-2 py-1.5" /></label>
          </div>
        </div>
        {create.isError && <p className="mt-4 text-sm text-[#a65f66]">{(create.error as Error).message}</p>}
        <button onClick={() => create.mutate()} disabled={create.isPending} className="mt-5 rounded-full bg-[#251b16] px-6 py-3 text-[0.6rem] tracking-[0.24em] uppercase text-[#fffaf5] hover:bg-[#ad8154] disabled:opacity-45">{create.isPending ? "Saving…" : "Add testimonial"}</button>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {(q.data ?? []).map((item: any) => (
          <TestimonialEditor key={item.id} item={item} onSave={(payload) => save.mutate(payload)} onDelete={() => {
            if (window.confirm("Permanently delete this testimonial?")) remove.mutate(item.id);
          }} />
        ))}
      </div>
    </div>
  );
}

function TestimonialEditor({ item, onSave, onDelete }: { item: any; onSave: (payload: any) => void; onDelete: () => void }) {
  const [name, setName] = useState(item.client_name ?? "");
  const [occasion, setOccasion] = useState(item.occasion ?? "");
  const [city, setCity] = useState(item.city ?? "");
  const [review, setReview] = useState(item.testimonial ?? "");
  const [rating, setRating] = useState(Number(item.rating ?? 5));
  const [featured, setFeatured] = useState(Boolean(item.is_featured));
  const [published, setPublished] = useState(Boolean(item.is_published));
  const [sortOrder, setSortOrder] = useState(Number(item.sort_order ?? 0));

  return (
    <article className="rounded-[1.3rem] border border-white/72 bg-white/62 p-5 shadow-[0_18px_55px_rgba(78,52,36,.055)]">
      <div className="flex gap-4">
        {item.client_image_url ? <img src={item.client_image_url} alt="" className="h-16 w-16 rounded-full object-cover" /> : <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f1e1d4]/72"><MessageSquareQuote className="h-5 w-5 text-[#a47a55]" /></div>}
        <div className="min-w-0 flex-1">
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-[#7b6250]/10 bg-white/82 px-3 py-2 font-serif text-lg" />
          <div className="mt-2 grid grid-cols-2 gap-2"><input value={occasion} onChange={(e) => setOccasion(e.target.value)} placeholder="Occasion" className="rounded-lg border border-[#7b6250]/10 bg-white/82 px-3 py-2 text-sm" /><input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="rounded-lg border border-[#7b6250]/10 bg-white/82 px-3 py-2 text-sm" /></div>
        </div>
      </div>
      <textarea value={review} onChange={(e) => setReview(e.target.value)} rows={4} className="mt-3 w-full rounded-lg border border-[#7b6250]/10 bg-white/82 px-3 py-2 text-sm" />
      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#655347]/64">
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="rounded-lg border border-[#7b6250]/10 bg-white/82 px-2 py-1.5">{[5,4,3,2,1].map((value) => <option key={value} value={value}>{value} / 5</option>)}</select>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />Featured</label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />Published</label>
        <label className="ml-auto flex items-center gap-1.5">Order <input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value) || 0)} className="w-16 rounded-md border border-[#7b6250]/10 bg-white/82 px-2 py-1" /></label>
      </div>
      <div className="mt-4 flex gap-2 border-t border-[#7b6250]/8 pt-3">
        <button onClick={() => onSave({ id: item.id, client_name: name.trim(), occasion: occasion.trim() || undefined, city: city.trim() || undefined, testimonial: review.trim(), rating, is_featured: featured, is_published: published, sort_order: sortOrder })} className="flex-1 rounded-full bg-[#251b16] px-4 py-2.5 text-[0.55rem] tracking-[0.2em] uppercase text-[#fffaf5] hover:bg-[#ad8154]">Save</button>
        <button onClick={onDelete} className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c98e94]/20 bg-[#fff1f2]/72 text-[#a65f66]"><Trash2 className="h-4 w-4" /></button>
      </div>
    </article>
  );
}
