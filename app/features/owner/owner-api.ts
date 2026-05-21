import { callRpc } from "~/lib/rpc";

export type OwnerVenue = {
  venue_id: string;
  name: string;
  city: string;
  address: string;
  status: string;
  courts_count: number;
  bookings_count: number;
  revenue_total: number;
};

export type OwnerCourt = {
  court_id: string;
  venue_id: string;
  venue_name: string;
  sport_name: string;
  court_name: string;
  status: string;
  price_per_hour: number;
  average_rating: number | null;
  review_count: number;
};

export type OwnerBooking = {
  booking_id: string;
  booking_code: string;
  booking_date: string;
  booking_status: string;
  total_price: number;
  customer_name: string;
  customer_phone: string | null;
  venue_name: string;
  court_name: string;
  slot_labels: string | null;
};

export type OwnerPayment = {
  payment_id: string;
  booking_id: string;
  booking_code: string;
  method: string;
  payment_status: string;
  amount: number;
  paid_at: string | null;
  expired_at: string | null;
  venue_name: string;
  court_name: string;
  customer_name: string;
};

export type OwnerReview = {
  review_id: string;
  booking_id: string;
  court_id: string;
  venue_name: string;
  court_name: string;
  customer_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
};

export function getOwnerVenues() {
  return callRpc<OwnerVenue[]>("owner_venues");
}

export function getOwnerCourts() {
  return callRpc<OwnerCourt[]>("owner_courts");
}

export function getOwnerBookings() {
  return callRpc<OwnerBooking[]>("owner_bookings");
}

export function getOwnerPayments() {
  return callRpc<OwnerPayment[]>("owner_payments");
}

export function getOwnerReviews() {
  return callRpc<OwnerReview[]>("owner_reviews");
}
