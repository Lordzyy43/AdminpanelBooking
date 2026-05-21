import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import {
  type AdminHomeBanner,
  createHomeBanner,
  deleteHomeBanner,
  getAdminHomeBanners,
  getAdminSports,
  updateHomeBanner,
} from "~/features/admin/admin-api";

type BannerForm = Omit<AdminHomeBanner, "banner_id">;

const emptyForm: BannerForm = {
  accent_color: "#0f172a",
  cta_label: "",
  image_url: "",
  is_active: true,
  sort_order: 0,
  sport_slug: "",
  subtitle: "",
  tag: "",
  title: "",
};

export default function AdminBanners() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<AdminHomeBanner | null>(null);
  const [form, setForm] = useState<BannerForm>(emptyForm);

  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getAdminHomeBanners,
    queryKey: ["admin", "home-banners"],
  });

  const { data: sports = [] } = useQuery({
    queryFn: getAdminSports,
    queryKey: ["admin", "sports"],
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      editing ? updateHomeBanner(editing.banner_id, form) : createHomeBanner(form),
    onSuccess: async () => {
      setEditing(null);
      setForm(emptyForm);
      await queryClient.invalidateQueries({ queryKey: ["admin", "home-banners"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteHomeBanner,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "home-banners"] });
    },
  });

  useEffect(() => {
    if (editing) {
      setForm({
        accent_color: editing.accent_color ?? "#0f172a",
        cta_label: editing.cta_label ?? "",
        image_url: editing.image_url ?? "",
        is_active: editing.is_active,
        sort_order: editing.sort_order,
        sport_slug: editing.sport_slug ?? "",
        subtitle: editing.subtitle ?? "",
        tag: editing.tag ?? "",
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

  const canSubmit = Boolean(form.title.trim());

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Home Banners</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Manage promotional hero cards for the customer home screen.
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
          <h3 className="font-semibold">{editing ? "Edit banner" : "Create banner"}</h3>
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

        <div className="grid gap-3 lg:grid-cols-3">
          <input
            className="form-input lg:col-span-2"
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="Title"
            value={form.title}
          />
          <input
            className="form-input"
            onChange={(event) => setForm({ ...form, tag: event.target.value || null })}
            placeholder="Tag optional"
            value={form.tag ?? ""}
          />
        </div>

        <textarea
          className="form-input min-h-20 resize-y"
          onChange={(event) => setForm({ ...form, subtitle: event.target.value || null })}
          placeholder="Subtitle optional"
          value={form.subtitle ?? ""}
        />

        <div className="grid gap-3 lg:grid-cols-4">
          <input
            className="form-input lg:col-span-2"
            onChange={(event) => setForm({ ...form, image_url: event.target.value || null })}
            placeholder="Image URL optional"
            value={form.image_url ?? ""}
          />
          <input
            className="form-input"
            onChange={(event) => setForm({ ...form, cta_label: event.target.value || null })}
            placeholder="CTA label optional"
            value={form.cta_label ?? ""}
          />
          <input
            className="form-input"
            onChange={(event) => setForm({ ...form, accent_color: event.target.value || null })}
            placeholder="#0f172a"
            value={form.accent_color ?? ""}
          />
        </div>

        <div className="grid gap-3 lg:grid-cols-[1fr_120px_140px]">
          <select
            className="form-input"
            onChange={(event) => setForm({ ...form, sport_slug: event.target.value || null })}
            value={form.sport_slug ?? ""}
          >
            <option value="">No sport filter</option>
            {sports.map((sport) => (
              <option key={sport.sport_id} value={sport.slug}>
                {sport.name}
              </option>
            ))}
          </select>
          <input
            className="form-input"
            min={0}
            onChange={(event) => setForm({ ...form, sort_order: Number(event.target.value) })}
            placeholder="Sort"
            type="number"
            value={form.sort_order}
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

        {saveMutation.error && <p className="text-red-600 text-sm">{saveMutation.error.message}</p>}
        <button
          className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-3 py-2 font-medium text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!canSubmit || saveMutation.isPending}
          type="submit"
        >
          <Plus className="h-4 w-4" />
          {saveMutation.isPending ? "Saving..." : "Save banner"}
        </button>
      </form>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Banner</th>
                <th className="px-4 py-3 font-medium">Sport</th>
                <th className="px-4 py-3 text-right font-medium">Sort</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((banner) => (
                <tr key={banner.banner_id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{banner.title}</p>
                    <p className="text-slate-500 text-xs">{banner.subtitle ?? "-"}</p>
                  </td>
                  <td className="px-4 py-3">{banner.sport_slug ?? "-"}</td>
                  <td className="px-4 py-3 text-right">{banner.sort_order}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={banner.is_active ? "active" : "inactive"} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
                        onClick={() => setEditing(banner)}
                        type="button"
                      >
                        <Edit className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-2.5 py-1.5 font-medium text-red-700 text-xs hover:bg-red-50"
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(banner.banner_id)}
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
        {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No banners yet.</p>}
      </div>

      {deleteMutation.error && (
        <p className="text-red-600 text-sm">{deleteMutation.error.message}</p>
      )}
    </section>
  );
}
