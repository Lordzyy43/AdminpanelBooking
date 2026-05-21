import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import {
  type AdminTimeSlot,
  createTimeSlot,
  getAdminTimeSlots,
  updateTimeSlot,
} from "~/features/admin/admin-api";

type TimeSlotForm = Omit<AdminTimeSlot, "time_slot_id">;

const emptyForm: TimeSlotForm = {
  end_time: "09:00",
  is_active: true,
  label: "",
  sort_order: 0,
  start_time: "08:00",
};

export default function AdminTimeSlots() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<AdminTimeSlot | null>(null);
  const [form, setForm] = useState<TimeSlotForm>(emptyForm);

  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getAdminTimeSlots,
    queryKey: ["admin", "time-slots"],
  });

  const mutation = useMutation({
    mutationFn: () => (editing ? updateTimeSlot(editing.time_slot_id, form) : createTimeSlot(form)),
    onSuccess: async () => {
      setEditing(null);
      setForm(emptyForm);
      await queryClient.invalidateQueries({ queryKey: ["admin", "time-slots"] });
    },
  });

  useEffect(() => {
    if (!editing) return;
    setForm({
      end_time: editing.end_time.slice(0, 5),
      is_active: editing.is_active,
      label: editing.label,
      sort_order: editing.sort_order,
      start_time: editing.start_time.slice(0, 5),
    });
  }, [editing]);

  if (isLoading || error) return <QueryState error={error} isLoading={isLoading} />;

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Time Slots</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Master booking slot template used by court availability.
        </p>
      </div>

      <form
        className="grid gap-3 rounded-md border border-slate-200 bg-white p-4 md:grid-cols-6"
        onSubmit={(event) => {
          event.preventDefault();
          mutation.mutate();
        }}
      >
        <input
          className="form-input md:col-span-2"
          onChange={(event) => setForm({ ...form, label: event.target.value })}
          placeholder="Label"
          value={form.label}
        />
        <input
          className="form-input"
          onChange={(event) => setForm({ ...form, start_time: event.target.value })}
          type="time"
          value={form.start_time}
        />
        <input
          className="form-input"
          onChange={(event) => setForm({ ...form, end_time: event.target.value })}
          type="time"
          value={form.end_time}
        />
        <input
          className="form-input"
          min={0}
          onChange={(event) => setForm({ ...form, sort_order: Number(event.target.value) })}
          type="number"
          value={form.sort_order}
        />
        <button
          className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-950 px-3 py-2 font-medium text-sm text-white hover:bg-slate-800"
          disabled={mutation.isPending}
          type="submit"
        >
          <Plus className="h-4 w-4" />
          {editing ? "Update" : "Create"}
        </button>
        <label className="flex items-center gap-2 md:col-span-6">
          <input
            checked={form.is_active}
            className="h-4 w-4 accent-slate-950"
            onChange={(event) => setForm({ ...form, is_active: event.target.checked })}
            type="checkbox"
          />
          <span className="text-sm">Active</span>
        </label>
        {mutation.error && (
          <p className="text-red-600 text-sm md:col-span-6">{mutation.error.message}</p>
        )}
      </form>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Label</th>
              <th className="px-4 py-3 font-medium">Range</th>
              <th className="px-4 py-3 text-right font-medium">Sort</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.map((slot) => (
              <tr key={slot.time_slot_id}>
                <td className="px-4 py-3 font-medium">{slot.label}</td>
                <td className="px-4 py-3">
                  {slot.start_time.slice(0, 5)} - {slot.end_time.slice(0, 5)}
                </td>
                <td className="px-4 py-3 text-right">{slot.sort_order}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={slot.is_active ? "active" : "inactive"} />
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
                    onClick={() => setEditing(slot)}
                    type="button"
                  >
                    <Edit className="h-3.5 w-3.5" />
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
