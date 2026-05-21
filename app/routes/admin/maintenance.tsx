import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { QueryState } from "~/components/query-state";
import {
  createMaintenance,
  deleteMaintenance,
  getAdminCourts,
  getAdminMaintenance,
  getAdminTimeSlots,
} from "~/features/admin/admin-api";
import { formatDate } from "~/lib/format";

type MaintenanceForm = {
  courtId: string;
  date: string;
  note: string;
  timeSlotId: string;
};

const today = new Date().toISOString().slice(0, 10);

export default function AdminMaintenance() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<MaintenanceForm>({
    courtId: "",
    date: today,
    note: "",
    timeSlotId: "",
  });

  const {
    data: courts = [],
    error: courtsError,
    isLoading: isCourtsLoading,
  } = useQuery({
    queryFn: getAdminCourts,
    queryKey: ["admin", "courts"],
  });

  const { data: timeSlots = [] } = useQuery({
    queryFn: getAdminTimeSlots,
    queryKey: ["admin", "time-slots"],
  });

  const {
    data: maintenance = [],
    error: maintenanceError,
    isLoading: isMaintenanceLoading,
  } = useQuery({
    queryFn: () => getAdminMaintenance(null),
    queryKey: ["admin", "maintenance"],
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createMaintenance({
        courtId: form.courtId,
        date: form.date,
        note: form.note.trim() || null,
        timeSlotId: form.timeSlotId || null,
      }),
    onSuccess: async () => {
      setForm((current) => ({ ...current, note: "", timeSlotId: "" }));
      await queryClient.invalidateQueries({ queryKey: ["admin", "maintenance"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMaintenance,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "maintenance"] });
    },
  });

  if (isCourtsLoading || courtsError) {
    return <QueryState error={courtsError} isLoading={isCourtsLoading} />;
  }

  const selectedCourtId = form.courtId || courts[0]?.court_id || "";
  const canSubmit = Boolean(selectedCourtId && form.date);

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Maintenance</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Block a full day or specific slot so customers cannot book unavailable court time.
        </p>
      </div>

      <form
        className="grid gap-3 rounded-md border border-slate-200 bg-white p-4 lg:grid-cols-[1.5fr_160px_1fr_1fr_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          createMutation.mutate();
        }}
      >
        <select
          className="form-input"
          onChange={(event) => setForm({ ...form, courtId: event.target.value })}
          value={selectedCourtId}
        >
          {courts.map((court) => (
            <option key={court.court_id} value={court.court_id}>
              {court.venue_name} - {court.court_name}
            </option>
          ))}
        </select>
        <input
          className="form-input"
          onChange={(event) => setForm({ ...form, date: event.target.value })}
          type="date"
          value={form.date}
        />
        <select
          className="form-input"
          onChange={(event) => setForm({ ...form, timeSlotId: event.target.value })}
          value={form.timeSlotId}
        >
          <option value="">Full day</option>
          {timeSlots.map((slot) => (
            <option key={slot.time_slot_id} value={slot.time_slot_id}>
              {slot.label} ({slot.start_time.slice(0, 5)}-{slot.end_time.slice(0, 5)})
            </option>
          ))}
        </select>
        <input
          className="form-input"
          onChange={(event) => setForm({ ...form, note: event.target.value })}
          placeholder="Note optional"
          value={form.note}
        />
        <button
          className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-950 px-3 py-2 font-medium text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!canSubmit || createMutation.isPending}
          type="submit"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
        {createMutation.error && (
          <p className="text-red-600 text-sm lg:col-span-5">{createMutation.error.message}</p>
        )}
      </form>

      <QueryState error={maintenanceError} isLoading={isMaintenanceLoading} />

      {!isMaintenanceLoading && !maintenanceError && (
        <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Court</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Slot</th>
                  <th className="px-4 py-3 font-medium">Note</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {maintenance.map((item) => (
                  <tr key={item.maintenance_id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{item.court_name}</p>
                      <p className="text-slate-500 text-xs">{item.venue_name}</p>
                    </td>
                    <td className="px-4 py-3">{formatDate(item.maintenance_date)}</td>
                    <td className="px-4 py-3">{item.slot_label ?? "Full day"}</td>
                    <td className="px-4 py-3 text-slate-600">{item.note ?? "-"}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-2.5 py-1.5 font-medium text-red-700 text-xs hover:bg-red-50"
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(item.maintenance_id)}
                        type="button"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {maintenance.length === 0 && (
            <p className="p-5 text-slate-500 text-sm">No maintenance blocks yet.</p>
          )}
        </div>
      )}

      {deleteMutation.error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700 text-sm">
          {deleteMutation.error.message}
        </div>
      )}
    </section>
  );
}
