import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { QueryState } from "~/components/query-state";
import {
  type AdminAmenity,
  createAmenity,
  getAdminAmenities,
  updateAmenity,
} from "~/features/admin/admin-api";

type FormState = { iconName: string; name: string };
const emptyForm: FormState = { iconName: "", name: "" };

export default function AdminAmenities() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<AdminAmenity | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getAdminAmenities,
    queryKey: ["admin", "amenities"],
  });

  const mutation = useMutation({
    mutationFn: () =>
      editing
        ? updateAmenity(editing.amenity_id, { iconName: form.iconName || null, name: form.name })
        : createAmenity({ iconName: form.iconName || null, name: form.name }),
    onSuccess: async () => {
      setEditing(null);
      setForm(emptyForm);
      await queryClient.invalidateQueries({ queryKey: ["admin", "amenities"] });
    },
  });

  useEffect(() => {
    if (editing) setForm({ iconName: editing.icon_name ?? "", name: editing.name });
  }, [editing]);

  if (isLoading || error) return <QueryState error={error} isLoading={isLoading} />;

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Amenities</h2>
        <p className="mt-1 text-slate-600 text-sm">Master fasilitas yang bisa dipasang ke venue.</p>
      </div>
      <form
        className="grid gap-3 rounded-md border border-slate-200 bg-white p-4 md:grid-cols-[1fr_1fr_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          mutation.mutate();
        }}
      >
        <input
          className="form-input"
          onChange={(event) => setForm({ ...form, name: event.target.value })}
          placeholder="Amenity name"
          value={form.name}
        />
        <input
          className="form-input"
          onChange={(event) => setForm({ ...form, iconName: event.target.value })}
          placeholder="Icon name optional"
          value={form.iconName}
        />
        <button
          className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-950 px-3 py-2 font-medium text-sm text-white hover:bg-slate-800"
          disabled={mutation.isPending}
          type="submit"
        >
          <Plus className="h-4 w-4" />
          {editing ? "Update" : "Create"}
        </button>
      </form>
      {mutation.error && <p className="text-red-600 text-sm">{mutation.error.message}</p>}
      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Icon</th>
              <th className="px-4 py-3 text-right font-medium">Venues</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {data.map((amenity) => (
              <tr key={amenity.amenity_id}>
                <td className="px-4 py-3 font-medium">{amenity.name}</td>
                <td className="px-4 py-3">{amenity.icon_name ?? "-"}</td>
                <td className="px-4 py-3 text-right">{amenity.venues_count}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
                    onClick={() => setEditing(amenity)}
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
