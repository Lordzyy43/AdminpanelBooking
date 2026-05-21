import { callRpc } from "~/lib/rpc";

export type AdminDashboardSummary = {
  users_count: number;
  venues_count: number;
  courts_count: number;
  bookings_count: number;
  pending_payments_count: number;
  paid_revenue_total: number;
  reviews_count: number;
};

export type AdminBooking = {
  booking_id: string;
  booking_code: string;
  booking_date: string;
  booking_status: string;
  subtotal: number;
  service_fee: number;
  discount_amount: number;
  total_price: number;
  expires_at: string | null;
  created_at: string;
  customer_id: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  venue_id: string;
  venue_name: string;
  court_id: string;
  court_name: string;
  slot_labels: string | null;
  payment_status: string | null;
  payment_method: string | null;
  paid_at: string | null;
};

export type AdminPayment = {
  payment_id: string;
  booking_id: string;
  booking_code: string;
  method: string;
  payment_status: string;
  amount: number;
  provider_reference: string | null;
  paid_at: string | null;
  expired_at: string | null;
  created_at: string;
  customer_name: string;
  customer_email: string | null;
  venue_name: string;
  court_name: string;
};

export type AdminVenue = {
  venue_id: string;
  name: string;
  city: string;
  address: string;
  status: string;
  owner_id: string | null;
  owner_name: string | null;
  owner_email: string | null;
  courts_count: number;
  bookings_count: number;
  revenue_total: number;
};

export type AdminCourt = {
  court_id: string;
  venue_id: string;
  venue_name: string;
  sport_name: string;
  court_name: string;
  status: string;
  environment: string | null;
  surface: string | null;
  price_per_hour: number;
  average_rating: number | null;
  review_count: number;
  bookings_count: number;
};

export type AdminUser = {
  user_id: string;
  email: string | null;
  full_name: string;
  phone: string | null;
  role_name: string;
  wallet_balance: number;
  points: number;
  created_at: string;
  bookings_count: number;
  total_spent: number;
};

export type AdminReview = {
  review_id: string;
  booking_id: string;
  booking_code: string;
  court_id: string;
  venue_name: string;
  court_name: string;
  customer_id: string;
  customer_name: string;
  customer_email: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
};

export type AdminOwner = {
  owner_id: string;
  email: string | null;
  full_name: string;
  phone: string | null;
  venues_count: number;
};

export type AdminSport = {
  sport_id: string;
  name: string;
  slug: string;
  icon_url: string | null;
  is_active: boolean;
};

export type AdminVenueOperatingHour = {
  venue_id: string;
  day_of_week: number;
  day_label: string;
  open_time: string;
  close_time: string;
  is_closed: boolean;
};

export type AdminTimeSlot = {
  time_slot_id: string;
  label: string;
  start_time: string;
  end_time: string;
  sort_order: number;
  is_active: boolean;
};

export type AdminCourtAvailableSlot = AdminTimeSlot & {
  is_assigned: boolean;
};

export type AdminMaintenance = {
  maintenance_id: string;
  court_id: string;
  court_name: string;
  venue_name: string;
  maintenance_date: string;
  time_slot_id: string | null;
  slot_label: string | null;
  note: string | null;
  created_at: string;
};

export type AdminAmenity = {
  amenity_id: string;
  name: string;
  icon_name: string | null;
  venues_count: number;
};

export type AdminVenueAmenity = {
  amenity_id: string;
  name: string;
  icon_name: string | null;
  is_assigned: boolean;
};

export type AdminVenueRule = {
  rule_id: string;
  venue_id: string;
  icon_name: string | null;
  title: string;
  description: string;
  sort_order: number;
  is_active: boolean;
};

export type AdminPromo = {
  promo_id: string;
  code: string;
  title: string;
  description: string | null;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
};

export type AdminHomeBanner = {
  banner_id: string;
  title: string;
  subtitle: string | null;
  tag: string | null;
  cta_label: string | null;
  image_url: string | null;
  accent_color: string | null;
  sport_slug: string | null;
  sort_order: number;
  is_active: boolean;
};

export type AdminManagedImage = {
  image_id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
};

export type AdminVenueImage = AdminManagedImage & {
  venue_id: string;
};

export type AdminCourtImage = AdminManagedImage & {
  court_id: string;
};

export type AdminActionResult = {
  booking_id?: string;
  booking_code?: string;
  booking_status?: string;
  payment_id?: string;
  payment_status?: string;
  sport_id?: string;
};

export async function getAdminDashboardSummary() {
  const rows = await callRpc<AdminDashboardSummary[]>("admin_dashboard_summary");
  return rows[0] ?? null;
}

export function getAdminBookings() {
  return callRpc<AdminBooking[]>("admin_bookings");
}

export function getAdminPayments() {
  return callRpc<AdminPayment[]>("admin_payments");
}

export function getAdminVenues() {
  return callRpc<AdminVenue[]>("admin_venues");
}

export function getAdminCourts() {
  return callRpc<AdminCourt[]>("admin_courts");
}

export function getAdminUsers() {
  return callRpc<AdminUser[]>("admin_users");
}

export function getAdminReviews() {
  return callRpc<AdminReview[]>("admin_reviews");
}

export function getAdminOwners() {
  return callRpc<AdminOwner[]>("admin_owners");
}

export function getAdminSports() {
  return callRpc<AdminSport[]>("admin_sports");
}

export function getAdminVenueOperatingHours(venueId: string) {
  return callRpc<AdminVenueOperatingHour[]>("admin_venue_operating_hours", {
    p_venue_id: venueId,
  });
}

export function setAdminVenueOperatingHours(
  venueId: string,
  hours: Array<{
    close_time: string | null;
    day_of_week: number;
    is_closed: boolean;
    open_time: string | null;
  }>
) {
  return callRpc<AdminVenueOperatingHour[]>("admin_set_venue_operating_hours", {
    p_hours: hours,
    p_venue_id: venueId,
  });
}

export function getAdminTimeSlots() {
  return callRpc<AdminTimeSlot[]>("admin_time_slots");
}

export function createTimeSlot(input: Omit<AdminTimeSlot, "time_slot_id">) {
  return callRpc<AdminTimeSlot[]>("admin_create_time_slot", {
    p_end_time: input.end_time,
    p_is_active: input.is_active,
    p_label: input.label,
    p_sort_order: input.sort_order,
    p_start_time: input.start_time,
  });
}

export function updateTimeSlot(timeSlotId: string, input: Omit<AdminTimeSlot, "time_slot_id">) {
  return callRpc<AdminTimeSlot[]>("admin_update_time_slot", {
    p_end_time: input.end_time,
    p_is_active: input.is_active,
    p_label: input.label,
    p_sort_order: input.sort_order,
    p_start_time: input.start_time,
    p_time_slot_id: timeSlotId,
  });
}

export function getAdminCourtAvailableSlots(courtId: string) {
  return callRpc<AdminCourtAvailableSlot[]>("admin_court_available_slots", {
    p_court_id: courtId,
  });
}

export function setAdminCourtAvailableSlots(courtId: string, timeSlotIds: string[]) {
  return callRpc<AdminCourtAvailableSlot[]>("admin_set_court_available_slots", {
    p_court_id: courtId,
    p_time_slot_ids: timeSlotIds,
  });
}

export function getAdminMaintenance(courtId?: string | null) {
  return callRpc<AdminMaintenance[]>("admin_court_maintenance", {
    p_court_id: courtId || null,
  });
}

export function createMaintenance(input: {
  courtId: string;
  date: string;
  note: string | null;
  timeSlotId: string | null;
}) {
  return callRpc<AdminMaintenance[]>("admin_create_court_maintenance", {
    p_court_id: input.courtId,
    p_maintenance_date: input.date,
    p_note: input.note,
    p_time_slot_id: input.timeSlotId,
  });
}

export function deleteMaintenance(maintenanceId: string) {
  return callRpc<Array<{ deleted_maintenance_id: string }>>("admin_delete_court_maintenance", {
    p_maintenance_id: maintenanceId,
  });
}

export function getAdminAmenities() {
  return callRpc<AdminAmenity[]>("admin_amenities");
}

export function createAmenity(input: { iconName: string | null; name: string }) {
  return callRpc<AdminAmenity[]>("admin_create_amenity", {
    p_icon_name: input.iconName,
    p_name: input.name,
  });
}

export function updateAmenity(amenityId: string, input: { iconName: string | null; name: string }) {
  return callRpc<AdminAmenity[]>("admin_update_amenity", {
    p_amenity_id: amenityId,
    p_icon_name: input.iconName,
    p_name: input.name,
  });
}

export function getAdminVenueAmenities(venueId: string) {
  return callRpc<AdminVenueAmenity[]>("admin_venue_amenities", {
    p_venue_id: venueId,
  });
}

export function setAdminVenueAmenities(venueId: string, amenityIds: string[]) {
  return callRpc<AdminVenueAmenity[]>("admin_set_venue_amenities", {
    p_amenity_ids: amenityIds,
    p_venue_id: venueId,
  });
}

export function getAdminVenueRules(venueId: string) {
  return callRpc<AdminVenueRule[]>("admin_venue_rules", {
    p_venue_id: venueId,
  });
}

export function createVenueRule(input: {
  description: string;
  iconName: string | null;
  isActive: boolean;
  sortOrder: number;
  title: string;
  venueId: string;
}) {
  return callRpc<AdminVenueRule[]>("admin_create_venue_rule", {
    p_description: input.description,
    p_icon_name: input.iconName,
    p_is_active: input.isActive,
    p_sort_order: input.sortOrder,
    p_title: input.title,
    p_venue_id: input.venueId,
  });
}

export function updateVenueRule(
  ruleId: string,
  input: {
    description: string;
    iconName: string | null;
    isActive: boolean;
    sortOrder: number;
    title: string;
  }
) {
  return callRpc<AdminVenueRule[]>("admin_update_venue_rule", {
    p_description: input.description,
    p_icon_name: input.iconName,
    p_is_active: input.isActive,
    p_rule_id: ruleId,
    p_sort_order: input.sortOrder,
    p_title: input.title,
  });
}

export function deleteVenueRule(ruleId: string) {
  return callRpc<Array<{ deleted_rule_id: string }>>("admin_delete_venue_rule", {
    p_rule_id: ruleId,
  });
}

export function getAdminPromos() {
  return callRpc<AdminPromo[]>("admin_promos");
}

export function createPromo(input: Omit<AdminPromo, "promo_id">) {
  return callRpc<AdminPromo[]>("admin_create_promo", {
    p_code: input.code,
    p_description: input.description,
    p_discount_type: input.discount_type,
    p_discount_value: input.discount_value,
    p_ends_at: input.ends_at,
    p_is_active: input.is_active,
    p_starts_at: input.starts_at,
    p_title: input.title,
  });
}

export function updatePromo(promoId: string, input: Omit<AdminPromo, "promo_id">) {
  return callRpc<AdminPromo[]>("admin_update_promo", {
    p_code: input.code,
    p_description: input.description,
    p_discount_type: input.discount_type,
    p_discount_value: input.discount_value,
    p_ends_at: input.ends_at,
    p_is_active: input.is_active,
    p_promo_id: promoId,
    p_starts_at: input.starts_at,
    p_title: input.title,
  });
}

export function deletePromo(promoId: string) {
  return callRpc<Array<{ deleted_promo_id: string }>>("admin_delete_promo", {
    p_promo_id: promoId,
  });
}

export function getAdminHomeBanners() {
  return callRpc<AdminHomeBanner[]>("admin_home_banners");
}

export function createHomeBanner(input: Omit<AdminHomeBanner, "banner_id">) {
  return callRpc<AdminHomeBanner[]>("admin_create_home_banner", {
    p_accent_color: input.accent_color,
    p_cta_label: input.cta_label,
    p_image_url: input.image_url,
    p_is_active: input.is_active,
    p_sort_order: input.sort_order,
    p_sport_slug: input.sport_slug,
    p_subtitle: input.subtitle,
    p_tag: input.tag,
    p_title: input.title,
  });
}

export function updateHomeBanner(bannerId: string, input: Omit<AdminHomeBanner, "banner_id">) {
  return callRpc<AdminHomeBanner[]>("admin_update_home_banner", {
    p_accent_color: input.accent_color,
    p_banner_id: bannerId,
    p_cta_label: input.cta_label,
    p_image_url: input.image_url,
    p_is_active: input.is_active,
    p_sort_order: input.sort_order,
    p_sport_slug: input.sport_slug,
    p_subtitle: input.subtitle,
    p_tag: input.tag,
    p_title: input.title,
  });
}

export function deleteHomeBanner(bannerId: string) {
  return callRpc<Array<{ deleted_banner_id: string }>>("admin_delete_home_banner", {
    p_banner_id: bannerId,
  });
}

export function getAdminVenueImages(venueId: string) {
  return callRpc<AdminVenueImage[]>("admin_venue_images", {
    p_venue_id: venueId,
  });
}

export function createVenueImage(input: {
  altText: string | null;
  imageUrl: string;
  isPrimary: boolean;
  sortOrder: number;
  venueId: string;
}) {
  return callRpc<AdminVenueImage[]>("admin_create_venue_image", {
    p_alt_text: input.altText,
    p_image_url: input.imageUrl,
    p_is_primary: input.isPrimary,
    p_sort_order: input.sortOrder,
    p_venue_id: input.venueId,
  });
}

export function updateVenueImage(
  imageId: string,
  input: {
    altText: string | null;
    imageUrl: string;
    isPrimary: boolean;
    sortOrder: number;
  }
) {
  return callRpc<AdminVenueImage[]>("admin_update_venue_image", {
    p_alt_text: input.altText,
    p_image_id: imageId,
    p_image_url: input.imageUrl,
    p_is_primary: input.isPrimary,
    p_sort_order: input.sortOrder,
  });
}

export function deleteVenueImage(imageId: string) {
  return callRpc<Array<{ deleted_image_id: string; venue_id: string }>>(
    "admin_delete_venue_image",
    {
      p_image_id: imageId,
    }
  );
}

export function getAdminCourtImages(courtId: string) {
  return callRpc<AdminCourtImage[]>("admin_court_images", {
    p_court_id: courtId,
  });
}

export function createCourtImage(input: {
  altText: string | null;
  courtId: string;
  imageUrl: string;
  isPrimary: boolean;
  sortOrder: number;
}) {
  return callRpc<AdminCourtImage[]>("admin_create_court_image", {
    p_alt_text: input.altText,
    p_court_id: input.courtId,
    p_image_url: input.imageUrl,
    p_is_primary: input.isPrimary,
    p_sort_order: input.sortOrder,
  });
}

export function updateCourtImage(
  imageId: string,
  input: {
    altText: string | null;
    imageUrl: string;
    isPrimary: boolean;
    sortOrder: number;
  }
) {
  return callRpc<AdminCourtImage[]>("admin_update_court_image", {
    p_alt_text: input.altText,
    p_image_id: imageId,
    p_image_url: input.imageUrl,
    p_is_primary: input.isPrimary,
    p_sort_order: input.sortOrder,
  });
}

export function deleteCourtImage(imageId: string) {
  return callRpc<Array<{ court_id: string; deleted_image_id: string }>>(
    "admin_delete_court_image",
    {
      p_image_id: imageId,
    }
  );
}

export type SportInput = {
  iconUrl: string | null;
  isActive: boolean;
  name: string;
  slug: string | null;
};

export function createSport(input: SportInput) {
  return callRpc<AdminSport[]>("admin_create_sport", {
    p_icon_url: input.iconUrl,
    p_is_active: input.isActive,
    p_name: input.name,
    p_slug: input.slug,
  });
}

export function updateSport(sportId: string, input: SportInput) {
  return callRpc<AdminSport[]>("admin_update_sport", {
    p_icon_url: input.iconUrl,
    p_is_active: input.isActive,
    p_name: input.name,
    p_slug: input.slug,
    p_sport_id: sportId,
  });
}

export type VenueInput = {
  address: string;
  city: string;
  name: string;
  ownerId: string | null;
  status: "open" | "closed";
};

export function createVenue(input: VenueInput) {
  return callRpc<AdminActionResult[]>("admin_create_venue", {
    p_address: input.address,
    p_city: input.city,
    p_name: input.name,
    p_owner_id: input.ownerId,
    p_status: input.status,
  });
}

export function updateVenue(venueId: string, input: VenueInput) {
  return callRpc<AdminActionResult[]>("admin_update_venue", {
    p_address: input.address,
    p_city: input.city,
    p_name: input.name,
    p_owner_id: input.ownerId,
    p_status: input.status,
    p_venue_id: venueId,
  });
}

export type CourtInput = {
  environment: string;
  name: string;
  pricePerHour: number;
  sportId: string;
  status: "active" | "inactive" | "maintenance";
  surface: string | null;
  venueId: string;
};

export function createCourt(input: CourtInput) {
  return callRpc<AdminActionResult[]>("admin_create_court", {
    p_environment: input.environment,
    p_name: input.name,
    p_price_per_hour: input.pricePerHour,
    p_sport_id: input.sportId,
    p_status: input.status,
    p_surface: input.surface,
    p_venue_id: input.venueId,
  });
}

export function updateCourt(courtId: string, input: CourtInput) {
  return callRpc<AdminActionResult[]>("admin_update_court", {
    p_court_id: courtId,
    p_environment: input.environment,
    p_name: input.name,
    p_price_per_hour: input.pricePerHour,
    p_sport_id: input.sportId,
    p_status: input.status,
    p_surface: input.surface,
    p_venue_id: input.venueId,
  });
}

export function confirmPayment(paymentId: string) {
  return callRpc<AdminActionResult[]>("admin_confirm_payment", {
    p_payment_id: paymentId,
  });
}

export function confirmBooking(bookingId: string) {
  return callRpc<AdminActionResult[]>("admin_confirm_booking", {
    p_booking_id: bookingId,
  });
}

export function finishBooking(bookingId: string) {
  return callRpc<AdminActionResult[]>("admin_finish_booking", {
    p_booking_id: bookingId,
  });
}

export function cancelBooking(bookingId: string, reason?: string) {
  return callRpc<AdminActionResult[]>("admin_cancel_booking", {
    p_booking_id: bookingId,
    p_reason: reason?.trim() || null,
  });
}
