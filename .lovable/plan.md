This refactor is large enough that I want to ship it in phases so we don't destabilise the working booking/admin stack. I'll do everything you asked, but in a deliberate order across a few turns rather than one giant unreviewable change.

## Phase 1 — Routing skeleton + shortened homepage
- Add public routes: `/artistry`, `/transformation`, `/bridal`, `/gallery`, `/about`, `/book` (already exists — keep), while `/`, `/track`, all `/admin/*` stay untouched.
- Rebuild `MeloraNav` + `MeloraFooter` to use real route `<Link>`s (Home, Artistry, Bridal, Transformations, Gallery, About, Book, Track) with active-route highlight; keep current elegant style and existing mobile full-screen menu.
- Shorten homepage to ~4–5 vh. Replace heavy full sections with lightweight teasers:
  - Hero (kept, mobile-decluttered, brush loader preserved)
  - Transformation teaser (single video, CTA → `/transformation`; no pinned scrub)
  - Artistry teaser (3 services, CTA → `/artistry`)
  - Bridal teaser (one visual, CTA → `/bridal`)
  - Recent Work (3–4 published gallery items, CTA → `/gallery`)
  - Client Love (1–2 featured testimonials)
  - Final booking CTA → `/book`
- Move existing full `TransformationSection`, `ArtistrySection`, `BridalSection` into their dedicated route pages unchanged so we don't regress those experiences.
- Add per-route `head()` SEO titles/descriptions as specified.

## Phase 2 — Gallery + Testimonials CMS (backend)
- Supabase migration:
  - `gallery_items` (media_type, storage_path, public_url, thumbnail_url, title, caption, category, alt_text, is_featured, is_published, sort_order, timestamps) with GRANTs + RLS: public SELECT where `is_published=true`; staff full via existing `private.has_role`/`is_staff`.
  - `testimonials` (client_name, occasion, city, testimonial, rating, client_image_path, client_image_url, is_featured, is_published, sort_order, timestamps) with same RLS pattern.
  - `updated_at` triggers.
- Storage bucket `melora-gallery` (private) via `supabase--storage_create_bucket`; storage.objects RLS: public read (or signed URLs via server fn); staff write/delete.
- Server functions in `src/lib/gallery.functions.ts` + `src/lib/testimonials.functions.ts`:
  - Public: `listPublishedGallery({ category?, limit? })`, `listFeaturedGallery`, `listPublishedTestimonials`, `listFeaturedTestimonials`.
  - Staff (requireSupabaseAuth + role check): create/update/publish/reorder/delete, including storage object cleanup on delete; signed upload URL helper.

## Phase 3 — Admin CMS UI
- Add `/admin/gallery` (with tabs: Gallery, Testimonials) under `_authenticated/admin.*`, matching current admin light-luxury design and sidebar. Existing admin routes untouched.
- Gallery manager: drag-and-drop upload with progress, title/caption/category/alt, Featured, Publish toggle, reorder, delete with confirm (removes storage object).
- Testimonials manager: create/edit/publish/reorder/delete, optional client image upload.

## Phase 4 — Public Gallery + Testimonials + About/Book pages
- `/gallery`: editorial varied grid, category filter chips, lazy-loaded images with responsive srcset, videos `preload="none"` + muted + IntersectionObserver play/pause + off-screen pause, elegant lightbox. Followed by editorial Client Love section.
- `/about`: personal editorial page with only content you approved (no fabricated awards/press/stats).
- `/book`: two-column editorial layout on desktop, single column mobile, reusing the existing `BookingModal` form component and `submitBookingRequest` — no changes to booking logic, refs, tracking, WhatsApp handoff.

## Phase 5 — Perf pass + acceptance sweep
- Verify: homepage only loads hero + teaser media; deferred videos use `preload="none"`; IntersectionObserver pause off-screen everywhere; Lenis config preserved; no new RAF loops; mobile hero uncluttered; sticky CTA doesn't cover content; no horizontal overflow; build passes.
- Walk through your 54-point acceptance list before closing.

## What I will NOT touch
- `submitBookingRequest`, booking schema, `public_ref` generation, `/track`, tracking token, WhatsApp continuation.
- `/admin`, `/admin/bookings`, `/admin/bookings/$id`, `/admin/calendar`, `/admin/notifications`, `/admin/settings`, existing admin auth, `_authenticated` layout.
- Existing Supabase client files, brush loader, visual identity tokens, existing videos.

## One decision I need from you
For the admin CMS placement, do you want:
- **(A)** a single `/admin/gallery` page with **Gallery / Testimonials tabs** (cleanest sidebar), or
- **(B)** two separate sidebar items `/admin/gallery` and `/admin/testimonials`?

I'll default to **(A)** if you don't specify. Reply "go" (or "go with B") and I'll start Phase 1.