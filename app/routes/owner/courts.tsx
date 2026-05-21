import { useQuery } from "@tanstack/react-query";

import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import { getOwnerCourts } from "~/features/owner/owner-api";
import { formatCurrency } from "~/lib/format";

export default function OwnerCourts() {
  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getOwnerCourts,
    queryKey: ["owner", "courts"],
  });

  if (isLoading || error) {
    return <QueryState error={error} isLoading={isLoading} />;
  }

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Courts</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Read-only court list for venues assigned to your owner account.
        </p>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Court</th>
                <th className="px-4 py-3 font-medium">Sport</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Price</th>
                <th className="px-4 py-3 text-right font-medium">Rating</th>
                <th className="px-4 py-3 text-right font-medium">Reviews</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((court) => (
                <tr className="align-top" key={court.court_id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{court.court_name}</p>
                    <p className="text-slate-500 text-xs">{court.venue_name}</p>
                  </td>
                  <td className="px-4 py-3">{court.sport_name}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={court.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(court.price_per_hour)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {Number(court.average_rating ?? 0).toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-right">{court.review_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No courts found.</p>}
      </div>
    </section>
  );
}
