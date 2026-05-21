import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import {
  type AdminSport,
  createSport,
  getAdminSports,
  updateSport,
} from "~/features/admin/admin-api";

const sportSchema = z.object({
  iconUrl: z.string(),
  isActive: z.boolean(),
  name: z.string().min(1, "Sport name is required."),
  slug: z.string(),
});

type SportFormValues = z.infer<typeof sportSchema>;

type EditingSport = AdminSport | null;

export default function AdminSports() {
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSport, setEditingSport] = useState<EditingSport>(null);

  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getAdminSports,
    queryKey: ["admin", "sports"],
  });

  const saveSportMutation = useMutation({
    mutationFn: (values: SportFormValues) => {
      const input = {
        iconUrl: values.iconUrl.trim() || null,
        isActive: values.isActive,
        name: values.name,
        slug: values.slug.trim() || null,
      };

      return editingSport ? updateSport(editingSport.sport_id, input) : createSport(input);
    },
    onSuccess: async () => {
      setIsFormOpen(false);
      setEditingSport(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "sports"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "courts"] }),
      ]);
    },
  });

  if (isLoading || error) {
    return <QueryState error={error} isLoading={isLoading} />;
  }

  function openCreateForm() {
    saveSportMutation.reset();
    setEditingSport(null);
    setIsFormOpen(true);
  }

  function openEditForm(sport: AdminSport) {
    saveSportMutation.reset();
    setEditingSport(sport);
    setIsFormOpen(true);
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-semibold text-xl">Sports</h2>
          <p className="mt-1 text-slate-600 text-sm">
            Manage sport catalog used by courts and mobile category filters.
          </p>
        </div>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-950 px-3 py-2 font-medium text-sm text-white hover:bg-slate-800"
          onClick={openCreateForm}
          type="button"
        >
          <Plus className="h-4 w-4" />
          Create sport
        </button>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Sport</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Icon URL</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((sport) => (
                <tr className="align-top" key={sport.sport_id}>
                  <td className="px-4 py-3 font-medium">{sport.name}</td>
                  <td className="px-4 py-3 text-slate-600">{sport.slug}</td>
                  <td className="px-4 py-3">
                    <span className="block max-w-xs truncate text-slate-500">
                      {sport.icon_url ?? "-"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={sport.is_active ? "active" : "inactive"} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <button
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
                        onClick={() => openEditForm(sport)}
                        type="button"
                      >
                        <Edit className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No sports found.</p>}
      </div>

      <SportFormDialog
        error={saveSportMutation.error?.message ?? null}
        isOpen={isFormOpen}
        isPending={saveSportMutation.isPending}
        onClose={() => {
          setIsFormOpen(false);
          setEditingSport(null);
          saveSportMutation.reset();
        }}
        onSubmit={(values) => saveSportMutation.mutate(values)}
        sport={editingSport}
      />
    </section>
  );
}

function SportFormDialog({
  error,
  isOpen,
  isPending,
  onClose,
  onSubmit,
  sport,
}: {
  error: string | null;
  isOpen: boolean;
  isPending: boolean;
  onClose: () => void;
  onSubmit: (values: SportFormValues) => void;
  sport: EditingSport;
}) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<SportFormValues>({
    resolver: zodResolver(sportSchema),
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    reset({
      iconUrl: sport?.icon_url ?? "",
      isActive: sport?.is_active ?? true,
      name: sport?.name ?? "",
      slug: sport?.slug ?? "",
    });
  }, [isOpen, reset, sport]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4">
      <section className="w-full max-w-xl rounded-md border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-slate-200 border-b p-5">
          <div>
            <h2 className="font-semibold text-lg">{sport ? "Edit sport" : "Create sport"}</h2>
            <p className="mt-1 text-slate-600 text-sm">
              Keep sport categories clean before assigning courts.
            </p>
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            disabled={isPending}
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form className="space-y-4 p-5" onSubmit={handleSubmit(onSubmit)}>
          <Field label="Sport name" message={errors.name?.message}>
            <input className="form-input" {...register("name")} />
          </Field>

          <Field label="Slug" message={errors.slug?.message}>
            <input
              className="form-input"
              placeholder="auto-generated if empty"
              {...register("slug")}
            />
          </Field>

          <Field label="Icon URL" message={errors.iconUrl?.message}>
            <input className="form-input" placeholder="Optional" {...register("iconUrl")} />
          </Field>

          <label className="flex items-center gap-3 rounded-md border border-slate-200 px-3 py-2 text-sm">
            <input className="h-4 w-4 accent-slate-950" type="checkbox" {...register("isActive")} />
            <span className="font-medium text-slate-700">Active</span>
          </label>

          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 border-slate-200 border-t pt-4">
            <button
              className="rounded-md border border-slate-200 px-4 py-2 font-medium text-slate-700 text-sm hover:bg-slate-50"
              disabled={isPending}
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="rounded-md bg-slate-950 px-4 py-2 font-medium text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isPending}
              type="submit"
            >
              {isPending ? "Saving..." : "Save sport"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function Field({
  children,
  label,
  message,
}: {
  children: React.ReactNode;
  label: string;
  message?: string;
}) {
  return (
    <div className="block">
      <span className="font-medium text-slate-700 text-sm">{label}</span>
      <div className="mt-2">{children}</div>
      {message && <p className="mt-1 text-red-600 text-sm">{message}</p>}
    </div>
  );
}
