import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";

import { QueryState } from "~/components/query-state";
import { getAdminReviews } from "~/features/admin/admin-api";
import { formatDateTime } from "~/lib/format";

export default function AdminReviews() {
  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getAdminReviews,
    queryKey: ["admin", "reviews"],
  });

  if (isLoading || error) {
    return <QueryState error={error} isLoading={isLoading} />;
  }

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Reviews</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Venue feedback visibility for operations. Moderation actions are intentionally not enabled
          yet.
        </p>
      </div>

      <div className="grid gap-4">
        {data.map((review) => (
          <article
            className="rounded-md border border-slate-200 bg-white p-5"
            key={review.review_id}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-semibold">{review.customer_name}</p>
                <p className="mt-1 text-slate-500 text-sm">
                  {review.venue_name} · {review.court_name}
                </p>
                <p className="mt-1 text-slate-400 text-xs">
                  {review.customer_email ?? "-"} · {review.booking_code}
                </p>
              </div>
              <div className="flex items-center gap-1 text-amber-600">
                <Star className="h-4 w-4 fill-current" />
                <span className="font-semibold text-sm">{review.rating}/5</span>
              </div>
            </div>
            <p className="mt-4 text-slate-700 text-sm">{review.comment ?? "No comment."}</p>
            <p className="mt-3 text-slate-400 text-xs">{formatDateTime(review.created_at)}</p>
          </article>
        ))}
      </div>

      {data.length === 0 && (
        <div className="rounded-md border border-slate-200 bg-white p-5 text-slate-500 text-sm">
          No reviews found.
        </div>
      )}
    </section>
  );
}
