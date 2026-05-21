import { useQuery } from "@tanstack/react-query";

import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import { getAdminUsers } from "~/features/admin/admin-api";
import { formatCurrency, formatDateTime } from "~/lib/format";

export default function AdminUsers() {
  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getAdminUsers,
    queryKey: ["admin", "users"],
  });

  if (isLoading || error) {
    return <QueryState error={error} isLoading={isLoading} />;
  }

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Users</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Operational visibility across customer, admin, and owner accounts.
        </p>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left text-sm">
            <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 text-right font-medium">Bookings</th>
                <th className="px-4 py-3 text-right font-medium">Total Spent</th>
                <th className="px-4 py-3 text-right font-medium">Wallet</th>
                <th className="px-4 py-3 text-right font-medium">Points</th>
                <th className="px-4 py-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((user) => (
                <tr className="align-top" key={user.user_id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{user.full_name}</p>
                    <p className="text-slate-500 text-xs">{user.email ?? "-"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={user.role_name} />
                  </td>
                  <td className="px-4 py-3">{user.phone ?? "-"}</td>
                  <td className="px-4 py-3 text-right">{user.bookings_count}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(user.total_spent)}
                  </td>
                  <td className="px-4 py-3 text-right">{formatCurrency(user.wallet_balance)}</td>
                  <td className="px-4 py-3 text-right">{user.points}</td>
                  <td className="px-4 py-3">{formatDateTime(user.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No users found.</p>}
      </div>
    </section>
  );
}
