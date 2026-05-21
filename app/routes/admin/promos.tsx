import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import {
  type AdminPromo,
  createPromo,
  deletePromo,
  getAdminPromos,
  updatePromo,
} from "~/features/admin/admin-api";
import { formatDateTime } from "~/lib/format";

type PromoForm = Omit<AdminPromo, "promo_id">;

const emptyForm: PromoForm = {
  code: "",
  description: "",
  discount_type: "percentage",
  discount_value: 0,
  ends_at: null,
  is_active: true,
  starts_at: null,
  title: "",
};

export default function AdminPromos() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<AdminPromo | null>(null);
  const [form, setForm] = useState<PromoForm>(emptyForm);

  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getAdminPromos,
    queryKey: ["admin", "promos"],
  });

  const saveMutation = useMutation({
    mutationFn: () => (editing ? updatePromo(editing.promo_id, form) : createPromo(form)),
    onSuccess: async () => {
      setEditing(null);
      setForm(emptyForm);
      await queryClient.invalidateQueries({ queryKey: ["admin", "promos"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deletePromo,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "promos"] });
    },
  });

  useEffect(() => {
    if (editing) {
      setForm({
        code: editing.code,
        description: editing.description ?? "",
        discount_type: editing.discount_type,
        discount_value: editing.discount_value,
        ends_at: toDateTimeInput(editing.ends_at),
        is_active: editing.is_active,
        starts_at: toDateTimeInput(editing.starts_at),
        title: editing.title,
      });
    }
  }, [editing]);

  if (isLoading || error) {
    return <QueryState error={error} isLoading={isLoading} />;
  }

  function resetForm() {
    setEditing(null);
    setForm(emptyForm);
    saveMutation.reset();
  }

  const canSubmit = Boolean(form.code.trim() && form.title.trim() && form.discount_value > 0);

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Promos</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Manage customer promo codes shown and validated by the app.
        </p>
      </div>

      <form
        className="space-y-3 rounded-md border border-slate-200 bg-white p-4"
        onSubmit={(event) => {
          event.preventDefault();
          saveMutation.mutate();
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">{editing ? "Edit promo" : "Create promo"}</h3>
          {editing && (
            <button
              className="rounded-md border border-slate-200 px-3 py-2 font-medium text-slate-700 text-sm hover:bg-slate-50"
              onClick={resetForm}
              type="button"
            >
              Cancel edit
            </button>
          )}
        </div>
        <div className="grid gap-3 lg:grid-cols-4">
          <input
            className="form-input"
            onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })}
            placeholder="Code"
            value={form.code}
          />
          <input
            className="form-input lg:col-span-2"
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="Title"
            value={form.title}
          />
          <select
            className="form-input"
            onChange={(event) =>
              setForm({
                ...form,
                discount_type: event.target.value as PromoForm["discount_type"],
              })
            }
            value={form.discount_type}
          >
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed amount</option>
          </select>
        </div>
        <div className="grid gap-3 lg:grid-cols-4">
          <input
            className="form-input"
            min={0}
            onChange={(event) => setForm({ ...form, discount_value: Number(event.target.value) })}
            placeholder="Discount value"
            type="number"
            value={form.discount_value}
          />
          <input
            className="form-input"
            onChange={(event) => setForm({ ...form, starts_at: event.target.value || null })}
            type="datetime-local"
            value={form.starts_at ?? ""}
          />
          <input
            className="form-input"
            onChange={(event) => setForm({ ...form, ends_at: event.target.value || null })}
            type="datetime-local"
            value={form.ends_at ?? ""}
          />
          <label className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2">
            <input
              checked={form.is_active}
              className="h-4 w-4 accent-slate-950"
              onChange={(event) => setForm({ ...form, is_active: event.target.checked })}
              type="checkbox"
            />
            <span className="font-medium text-slate-700 text-sm">Active</span>
          </label>
        </div>
        <textarea
          className="form-input min-h-20 resize-y"
          onChange={(event) => setForm({ ...form, description: event.target.value })}
          placeholder="Description optional"
          value={form.description ?? ""}
        />
        {saveMutation.error && <p className="text-red-600 text-sm">{saveMutation.error.message}</p>}
        <button
          className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-3 py-2 font-medium text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!canSubmit || saveMutation.isPending}
          type="submit"
        >
          <Plus className="h-4 w-4" />
          {saveMutation.isPending ? "Saving..." : "Save promo"}
        </button>
      </form>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Promo</th>
                <th className="px-4 py-3 font-medium">Discount</th>
                <th className="px-4 py-3 font-medium">Period</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((promo) => (
                <tr key={promo.promo_id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{promo.code}</p>
                    <p className="text-slate-500 text-xs">{promo.title}</p>
                  </td>
                  <td className="px-4 py-3">
                    {promo.discount_type === "percentage"
                      ? `${promo.discount_value}%`
                      : promo.discount_value.toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDateTime(promo.starts_at)} - {formatDateTime(promo.ends_at)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={promo.is_active ? "active" : "inactive"} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
                        onClick={() => setEditing(promo)}
                        type="button"
                      >
                        <Edit className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-2.5 py-1.5 font-medium text-red-700 text-xs hover:bg-red-50"
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(promo.promo_id)}
                        type="button"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No promos yet.</p>}
      </div>

      {deleteMutation.error && (
        <p className="text-red-600 text-sm">{deleteMutation.error.message}</p>
      )}
    </section>
  );
}

function toDateTimeInput(value: string | null) {
  return value ? value.slice(0, 16) : null;
}
