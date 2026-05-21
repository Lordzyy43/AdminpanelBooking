import { index, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route("forbidden", "routes/forbidden.tsx"),
  route("admin", "routes/admin.tsx", [
    index("routes/admin/dashboard.tsx"),
    route("bookings", "routes/admin/bookings.tsx"),
    route("payments", "routes/admin/payments.tsx"),
    route("users", "routes/admin/users.tsx"),
    route("sports", "routes/admin/sports.tsx"),
    route("time-slots", "routes/admin/time-slots.tsx"),
    route("court-slots", "routes/admin/court-slots.tsx"),
    route("maintenance", "routes/admin/maintenance.tsx"),
    route("amenities", "routes/admin/amenities.tsx"),
    route("venue-content", "routes/admin/venue-content.tsx"),
    route("promos", "routes/admin/promos.tsx"),
    route("banners", "routes/admin/banners.tsx"),
    route("venues", "routes/admin/venues.tsx"),
    route("courts", "routes/admin/courts.tsx"),
    route("reviews", "routes/admin/reviews.tsx"),
  ]),
  route("owner", "routes/owner.tsx", [
    index("routes/owner/dashboard.tsx"),
    route("venues", "routes/owner/venues.tsx"),
    route("courts", "routes/owner/courts.tsx"),
    route("bookings", "routes/owner/bookings.tsx"),
    route("payments", "routes/owner/payments.tsx"),
    route("reviews", "routes/owner/reviews.tsx"),
  ]),
] satisfies RouteConfig;
