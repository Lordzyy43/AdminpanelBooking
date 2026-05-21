# Aerobook Admin & Owner Panel - Supabase Requirements

Report ini merangkum kebutuhan Supabase untuk web Admin/Owner Panel Aerobook.

Tujuannya:

- Admin bisa mengelola operasional, katalog venue/court, booking, dan payment.
- Owner bisa memonitor venue miliknya secara read-only.
- Frontend web tetap memakai Supabase anon key.
- Semua akses sensitif dikontrol oleh Supabase Auth, role, RLS, dan RPC guard.

## Current Backend Status

Supabase project:

```txt
https://bncnqdpiefocyzqurlsj.supabase.co
```

Role aplikasi:

```txt
customer
admin
owner
```

Role disimpan di:

```txt
public.roles
public.users.role_id
```

Login web memakai Supabase Auth email/password.

Demo accounts:

```txt
admin1@example.com / password123
owner1@example.com / password123
customer1@example.com / password123
```

## Access Principles

- Customer hanya untuk mobile app.
- Admin bisa membaca dan mengubah data operasional lewat RPC.
- Owner hanya bisa membaca data venue miliknya.
- Frontend web tidak boleh memakai service role key.
- Service role hanya boleh dipakai untuk script lokal/server yang aman.
- Admin action seperti confirm/cancel/finish booking harus lewat RPC, bukan update tabel langsung dari UI.

## Existing Core Tables

Tabel yang sudah menjadi fondasi:

```txt
auth.users
public.users
public.roles
public.sports
public.venues
public.courts
public.time_slots
public.venue_operating_hours
public.court_available_slots
public.court_maintenance
public.amenities
public.venue_amenities
public.venue_rules
public.home_banners
public.promos
public.bookings
public.booking_slots
public.payments
public.reviews
public.notifications
```

Relasi penting:

```txt
public.users.role_id -> public.roles.id
public.venues.owner_id -> public.users.id
public.courts.venue_id -> public.venues.id
public.courts.sport_id -> public.sports.id
public.venue_operating_hours.venue_id -> public.venues.id
public.venue_amenities.venue_id -> public.venues.id
public.venue_amenities.amenity_id -> public.amenities.id
public.venue_rules.venue_id -> public.venues.id
public.bookings.user_id -> public.users.id
public.bookings.court_id -> public.courts.id
public.payments.booking_id -> public.bookings.id
```

## Existing Helper Functions

Role/security helpers:

```txt
public.current_user_role()
public.is_admin()
public.is_owner()
public.require_admin()
public.owns_venue(p_venue_id uuid)
public.owns_court(p_court_id uuid)
```

Booking helpers:

```txt
public.create_booking(...)
public.get_court_availability(...)
```

## Admin Read RPC

Sudah tersedia dan sudah dipakai web panel:

```txt
admin_dashboard_summary()
admin_users()
admin_venues()
admin_courts()
admin_bookings()
admin_payments()
admin_reviews()
```

Status frontend:

```txt
admin_dashboard_summary() -> connected
admin_bookings()          -> connected
admin_payments()          -> connected
admin_venues()            -> connected
admin_courts()            -> connected
admin_users()             -> pending UI table
admin_reviews()           -> pending UI table
```

## Admin Action RPC

Sudah tersedia dan sudah dipakai web panel:

```txt
admin_confirm_payment(p_payment_id uuid)
admin_confirm_booking(p_booking_id uuid)
admin_finish_booking(p_booking_id uuid)
admin_cancel_booking(p_booking_id uuid, p_reason text default null)
```

Status frontend:

```txt
confirm payment  -> connected and tested
confirm booking  -> connected
finish booking   -> connected and tested
cancel booking   -> connected
```

Catatan:

- `admin_confirm_payment` mengubah payment `pending -> paid`.
- Booking terkait ikut berubah `pending_payment -> confirmed`.
- `admin_finish_booking` hanya valid untuk booking `confirmed`.
- `admin_cancel_booking` valid untuk booking `pending_payment` atau `confirmed`.

## Admin Catalog RPC

Sudah dibuat dan sudah dipush ke remote Supabase:

```txt
admin_owners()
admin_sports()
admin_create_sport(...)
admin_update_sport(...)
admin_create_venue(...)
admin_update_venue(...)
admin_create_court(...)
admin_update_court(...)
admin_venue_operating_hours(...)
admin_set_venue_operating_hours(...)
admin_venue_images(...)
admin_create_venue_image(...)
admin_update_venue_image(...)
admin_delete_venue_image(...)
admin_court_images(...)
admin_create_court_image(...)
admin_update_court_image(...)
admin_delete_court_image(...)
admin_time_slots()
admin_create_time_slot(...)
admin_update_time_slot(...)
admin_court_available_slots(...)
admin_set_court_available_slots(...)
admin_court_maintenance(...)
admin_create_court_maintenance(...)
admin_delete_court_maintenance(...)
admin_amenities()
admin_create_amenity(...)
admin_update_amenity(...)
admin_venue_amenities(...)
admin_set_venue_amenities(...)
admin_venue_rules(...)
admin_create_venue_rule(...)
admin_update_venue_rule(...)
admin_delete_venue_rule(...)
admin_promos()
admin_create_promo(...)
admin_update_promo(...)
admin_delete_promo(...)
admin_home_banners()
admin_create_home_banner(...)
admin_update_home_banner(...)
admin_delete_home_banner(...)
```

Status frontend:

```txt
admin_owners()       -> connected for venue owner select
admin_sports()       -> connected for court sport select
admin_create_sport() -> connected
admin_update_sport() -> connected
admin_create_venue() -> connected
admin_update_venue() -> connected
admin_create_court() -> connected
admin_update_court() -> connected
admin_venue_operating_hours() -> connected from venue Hours dialog
admin_set_venue_operating_hours() -> connected from venue Hours dialog
admin venue image RPC -> connected from venue Images dialog
admin court image RPC -> connected from court Images dialog
admin_time_slots() -> connected at /admin/time-slots
admin_create_time_slot() -> connected at /admin/time-slots
admin_update_time_slot() -> connected at /admin/time-slots
admin_court_available_slots() -> connected at /admin/court-slots
admin_set_court_available_slots() -> connected at /admin/court-slots
admin_court_maintenance() -> connected at /admin/maintenance
admin_create_court_maintenance() -> connected at /admin/maintenance
admin_delete_court_maintenance() -> connected at /admin/maintenance
admin_amenities() -> connected at /admin/amenities and /admin/venue-content
admin_create_amenity() -> connected at /admin/amenities
admin_update_amenity() -> connected at /admin/amenities
admin_venue_amenities() -> connected at /admin/venue-content
admin_set_venue_amenities() -> connected at /admin/venue-content
admin_venue_rules() -> connected at /admin/venue-content
admin_create_venue_rule() -> connected at /admin/venue-content
admin_update_venue_rule() -> connected at /admin/venue-content
admin_delete_venue_rule() -> connected at /admin/venue-content
admin_promos() -> connected at /admin/promos
admin_create_promo() -> connected at /admin/promos
admin_update_promo() -> connected at /admin/promos
admin_delete_promo() -> connected at /admin/promos
admin_home_banners() -> connected at /admin/banners
admin_create_home_banner() -> connected at /admin/banners
admin_update_home_banner() -> connected at /admin/banners
admin_delete_home_banner() -> connected at /admin/banners
```

Smoke test backend:

```txt
create venue -> success
update venue -> success
create court -> success
update court -> success
create sport -> success
update sport -> success
set venue operating hours -> success
availability respects operating hours -> success
venue image create/update/delete -> success
court image create/update/delete -> success
time slot create/update -> success
court slot assignment -> success
maintenance create/delete -> success
amenity create/update -> success
venue amenity assignment -> success
venue rule create/update/delete -> success
promo create/update/delete -> success
home banner create/update/delete -> success
customer denied admin RPC -> success
cleanup test data -> success
```

## Owner Read RPC

Sudah tersedia:

```txt
owner_venues()
owner_courts()
owner_bookings()
owner_payments()
owner_reviews()
```

Status frontend:

```txt
owner_venues()   -> connected
owner_courts()   -> connected
owner_bookings() -> connected
owner_payments() -> connected
owner_reviews()  -> connected
```

Owner panel tetap read-only. Tidak perlu RPC create/update untuk owner.

## Supabase Work Status

### 1. Admin Sports Management

Status: done.

RPC:

```txt
admin_create_sport(
  p_name text,
  p_slug text default null,
  p_icon_url text default null,
  p_is_active boolean default true
)

admin_update_sport(
  p_sport_id uuid,
  p_name text,
  p_slug text default null,
  p_icon_url text default null,
  p_is_active boolean default true
)
```

Why:

- Court creation depends on `public.sports`.
- Admin should be able to manage sport catalog before creating courts at scale.

Frontend target:

```txt
/admin/sports
```

Route sudah dibuat dan connected.

### 2. Admin Time Slot Management

Status: done.

RPC:

```txt
admin_time_slots()

admin_create_time_slot(
  p_label text,
  p_start_time time,
  p_end_time time,
  p_sort_order integer default 0,
  p_is_active boolean default true
)

admin_update_time_slot(
  p_time_slot_id uuid,
  p_label text,
  p_start_time time,
  p_end_time time,
  p_sort_order integer default 0,
  p_is_active boolean default true
)
```

Why:

- Booking flow depends on `public.time_slots`.
- Admin needs control over available booking hours.

Frontend target:

```txt
/admin/time-slots
```

Route sudah dibuat dan connected.

### 3. Admin Court Availability Management

Status: done.

RPC:

```txt
admin_court_available_slots(p_court_id uuid)

admin_set_court_available_slots(
  p_court_id uuid,
  p_time_slot_ids uuid[]
)
```

Why:

- Court can exist but not be bookable if no slot is assigned.
- Admin needs an ergonomic way to assign active slots per court.

Frontend target:

```txt
/admin/court-slots
```

Route sudah dibuat dan connected.

### 4. Admin Maintenance Management

Status: done.

RPC:

```txt
admin_court_maintenance(p_court_id uuid default null)

admin_create_court_maintenance(
  p_court_id uuid,
  p_maintenance_date date,
  p_time_slot_id uuid default null,
  p_note text default null
)

admin_delete_court_maintenance(p_maintenance_id uuid)
```

Why:

- Booking availability needs maintenance blocks.
- Full-day maintenance can use `p_time_slot_id = null`.

Frontend target:

```txt
/admin/maintenance
```

Route sudah dibuat dan connected.

### 5. Admin Amenities and Venue Content

Status: done.

RPC:

```txt
admin_amenities()
admin_create_amenity(...)
admin_update_amenity(...)
admin_venue_amenities(p_venue_id uuid)
admin_set_venue_amenities(p_venue_id uuid, p_amenity_ids uuid[])
admin_venue_rules(p_venue_id uuid)
admin_create_venue_rule(...)
admin_update_venue_rule(...)
admin_delete_venue_rule(...)
```

Frontend target:

```txt
/admin/amenities
/admin/venue-content
```

Route sudah dibuat dan connected.

### 6. Admin Promo and Home Banner

Status: done.

RPC:

```txt
admin_promos()
admin_create_promo(...)
admin_update_promo(...)
admin_delete_promo(...)
admin_home_banners()
admin_create_home_banner(...)
admin_update_home_banner(...)
admin_delete_home_banner(...)
```

Frontend target:

```txt
/admin/promos
/admin/banners
```

Route sudah dibuat dan connected.

### 7. Admin Users UI Support

Status: read UI done.

Read RPC already exists:

```txt
admin_users()
```

Potential mutation RPC, optional:

```txt
admin_update_user_role(
  p_user_id uuid,
  p_role_name text
)
```

Use carefully:

- Role updates are sensitive.
- Should validate role name against `customer`, `owner`, `admin`.
- Should not allow removing the last admin.

### 8. Admin Review Moderation

Status: read UI done.

Read RPC already exists:

```txt
admin_reviews()
```

Potential mutation RPC, optional:

```txt
admin_delete_review(p_review_id uuid)
```

Only needed if moderation/delete is part of MVP.

### 9. Fresh / Reset Script

Needed later, after admin panel is stable.

Recommended as local/server script only, not browser button.

Goal:

- Clear demo transactional/catalog data.
- Preserve roles.
- Preserve auth demo accounts.
- Preserve admin/owner profiles needed for login.

Suggested script behavior:

```txt
delete reviews
delete payments
delete booking_slots
delete bookings
delete court_maintenance
delete court_available_slots
delete court_images
delete courts
delete venue_amenities
delete venue_images
delete venues
optional: reset sports/time_slots or keep defaults
```

Do not put service role key in frontend.

## Recommended Build Order From Here

1. Connect Owner read-only pages:

```txt
/owner
/owner/venues
/owner/courts
/owner/bookings
/owner/payments
/owner/reviews
```

Status: done.

2. Add Admin Sports:

```txt
admin_create_sport
admin_update_sport
/admin/sports
```

Status: done.

3. Add Venue Operating Hours:

```txt
admin_venue_operating_hours
admin_set_venue_operating_hours
/admin/venues -> Hours dialog
```

Status: done.

4. Add Time Slots:

```txt
admin_time_slots
admin_create_time_slot
admin_update_time_slot
/admin/time-slots
```

Status: done.

5. Add Court Availability:

```txt
admin_court_available_slots
admin_set_court_available_slots
```

Status: done.

6. Add Maintenance:

```txt
admin_court_maintenance
admin_create_court_maintenance
admin_delete_court_maintenance
```

Status: done.

7. Add Amenities, Venue Content, Promos, and Banners:

```txt
/admin/amenities
/admin/venue-content
/admin/promos
/admin/banners
```

Status: done.

8. Add fresh/reset script only after the manual admin flow is complete.

## Image Management Status

Venue and court image management is now connected in admin panel:

```txt
/admin/venues -> Images dialog
/admin/courts -> Images dialog
```

Current implementation stores image URLs in `venue_images` and `court_images`.

Supported now:

```txt
upload image file to Supabase Storage
list images
add image URL
edit image URL / alt / sort order / primary
set primary
delete image
```

Later optional improvement:

```txt
image resize/compression before upload
```

## Current Frontend Environment

Required local `.env`:

```env
VITE_SUPABASE_URL=https://bncnqdpiefocyzqurlsj.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

Important:

- `.env` is ignored by git.
- `.env.example` must keep placeholder key only.
- Never commit service role key.

## Current Validation Status

Last known checks:

```txt
npm run check -> pass
npm run build -> pass
npm audit --audit-level=moderate -> pass
```

Supabase remote migration push:

```txt
20260520173000_admin_catalog_mutations.sql -> pushed
20260520174000_fix_admin_catalog_slug_ambiguity.sql -> pushed
20260520175000_preserve_admin_venue_optional_fields.sql -> pushed
20260521100000_admin_sport_mutations.sql -> pushed
20260521103000_venue_operating_hours.sql -> pushed
20260521104000_fix_operating_hours_conflict.sql -> pushed
20260521110000_admin_image_management.sql -> pushed
20260521111000_fix_admin_image_ambiguity.sql -> pushed
20260521113000_admin_image_storage.sql -> pushed
20260521120000_admin_full_catalog_control.sql -> pushed
```
