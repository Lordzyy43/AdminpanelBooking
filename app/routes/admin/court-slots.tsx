import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { QueryState } from "~/components/query-state";
import {
  getAdminCourtAvailableSlots,
  getAdminCourts,
  setAdminCourtAvailableSlots,
} from "~/features/admin/admin-api";

export default function AdminCourtSlots() {
  const queryClient = useQueryClient();
  const [selectedCourtId, setSelectedCourtId] = useState("");
  const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([]);

  const {
    data: courts = [],
    error: courtsError,
    isLoading: isCourtsLoading,
  } = useQuery({
    queryFn: getAdminCourts,
    queryKey: ["admin", "courts"],
  });

  useEffect(() => {
    if (!selectedCourtId && courts.length > 0) {
      setSelectedCourtId(courts[0].court_id);
    }
  }, [courts, selectedCourtId]);

  const {
    data: slots = [],
    error: slotsError,
    isLoading: isSlotsLoading,
  } = useQuery({
    enabled: Boolean(selectedCourtId),
    queryFn: () => getAdminCourtAvailableSlots(selectedCourtId),
    queryKey: ["admin", "court-available-slots", selectedCourtId],
  });

  useEffect(() => {
    setSelectedSlotIds(slots.filter((slot) => slot.is_assigned).map((slot) => slot.time_slot_id));
  }, [slots]);

  const selectedCourt = useMemo(
    () => courts.find((court) => court.court_id === selectedCourtId),
    [courts, selectedCourtId]
  );

  const saveMutation = useMutation({
    mutationFn: () => setAdminCourtAvailableSlots(selectedCourtId, selectedSlotIds),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin", "court-available-slots", selectedCourtId],
      });
    },
  });

  if (isCourtsLoading || courtsError) {
    return <QueryState error={courtsError} isLoading={isCourtsLoading} />;
  }

  function toggleSlot(slotId: string) {
    setSelectedSlotIds((current) =>
      current.includes(slotId) ? current.filter((id) => id !== slotId) : [...current, slotId]
    );
  }

  const selectedCount = selectedSlotIds.length;

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Court Slots</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Assign which global time slots are bookable for each court.
        </p>
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-4">
        <label className="block max-w-xl">
          <span className="font-medium text-slate-700 text-sm">Court</span>
          <select
            className="form-input mt-2"
            onChange={(event) => setSelectedCourtId(event.target.value)}
            value={selectedCourtId}
          >
            {courts.map((court) => (
              <option key={court.court_id} value={court.court_id}>
                {court.venue_name} - {court.court_name}
              </option>
            ))}
          </select>
        </label>

        {selectedCourt && (
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <InfoTile label="Venue" value={selectedCourt.venue_name} />
            <InfoTile label="Sport" value={selectedCourt.sport_name} />
            <InfoTile label="Assigned slots" value={selectedCount.toLocaleString("id-ID")} />
          </div>
        )}
      </div>

      <QueryState error={slotsError} isLoading={isSlotsLoading} />

      {!isSlotsLoading && !slotsError && (
        <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Use</th>
                  <th className="px-4 py-3 font-medium">Label</th>
                  <th className="px-4 py-3 font-medium">Range</th>
                  <th className="px-4 py-3 text-right font-medium">Sort</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {slots.map((slot) => (
                  <tr key={slot.time_slot_id}>
                    <td className="px-4 py-3">
                      <input
                        checked={selectedSlotIds.includes(slot.time_slot_id)}
                        className="h-4 w-4 accent-slate-950"
                        disabled={!slot.is_active}
                        onChange={() => toggleSlot(slot.time_slot_id)}
                        type="checkbox"
                      />
                    </td>
                    <td className="px-4 py-3 font-medium">{slot.label}</td>
                    <td className="px-4 py-3">
                      {slot.start_time.slice(0, 5)} - {slot.end_time.slice(0, 5)}
                    </td>
                    <td className="px-4 py-3 text-right">{slot.sort_order}</td>
                    <td className="px-4 py-3">{slot.is_active ? "Active" : "Inactive"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {slots.length === 0 && (
            <p className="p-5 text-slate-500 text-sm">Create time slots first.</p>
          )}
        </div>
      )}

      {saveMutation.error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700 text-sm">
          {saveMutation.error.message}
        </div>
      )}

      <div className="flex justify-end">
        <button
          className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-950 px-4 py-2 font-medium text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!selectedCourtId || saveMutation.isPending}
          onClick={() => saveMutation.mutate()}
          type="button"
        >
          <Save className="h-4 w-4" />
          {saveMutation.isPending ? "Saving..." : "Save court slots"}
        </button>
      </div>
    </section>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 p-3">
      <p className="text-slate-500 text-xs">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}
