import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Images, Plus, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ImageManagementDialog } from "~/components/image-management-dialog";
import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import {
  type AdminCourt,
  createCourt,
  createCourtImage,
  deleteCourtImage,
  getAdminCourtImages,
  getAdminCourts,
  getAdminSports,
  getAdminVenues,
  updateCourt,
  updateCourtImage,
} from "~/features/admin/admin-api";
import { formatCurrency, formatLabel } from "~/lib/format";

const courtSchema = z.object({
  environment: z.string().min(1, "Environment is required."),
  name: z.string().min(1, "Court name is required."),
  pricePerHour: z.coerce.number().min(0, "Price must be greater than or equal to zero."),
  sportId: z.string().min(1, "Sport is required."),
  status: z.enum(["active", "inactive", "maintenance"]),
  surface: z.string(),
  venueId: z.string().min(1, "Venue is required."),
});

type CourtFormInput = z.input<typeof courtSchema>;
type CourtFormValues = z.output<typeof courtSchema>;

type EditingCourt = AdminCourt | null;

export default function AdminCourts() {
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourt, setEditingCourt] = useState<EditingCourt>(null);
  const [imagesCourt, setImagesCourt] = useState<AdminCourt | null>(null);

  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getAdminCourts,
    queryKey: ["admin", "courts"],
  });

  const { data: venues = [] } = useQuery({
    queryFn: getAdminVenues,
    queryKey: ["admin", "venues"],
  });

  const { data: sports = [] } = useQuery({
    queryFn: getAdminSports,
    queryKey: ["admin", "sports"],
  });

  const saveCourtMutation = useMutation({
    mutationFn: (values: CourtFormValues) => {
      const input = {
        environment: values.environment,
        name: values.name,
        pricePerHour: values.pricePerHour,
        sportId: values.sportId,
        status: values.status,
        surface: values.surface.trim() || null,
        venueId: values.venueId,
      };

      return editingCourt ? updateCourt(editingCourt.court_id, input) : createCourt(input);
    },
    onSuccess: async () => {
      setIsFormOpen(false);
      setEditingCourt(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "courts"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "venues"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "dashboard-summary"] }),
      ]);
    },
  });

  const state = <QueryState error={error} isLoading={isLoading} />;

  if (isLoading || error) {
    return state;
  }

  function openCreateForm() {
    saveCourtMutation.reset();
    setEditingCourt(null);
    setIsFormOpen(true);
  }

  function openEditForm(court: AdminCourt) {
    saveCourtMutation.reset();
    setEditingCourt(court);
    setIsFormOpen(true);
  }

  function openImagesDialog(court: AdminCourt) {
    setImagesCourt(court);
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-semibold text-xl">Courts</h2>
          <p className="mt-1 text-slate-600 text-sm">
            Court catalog, pricing, surface, environment, and booking performance from
            admin_courts().
          </p>
        </div>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-950 px-3 py-2 font-medium text-sm text-white hover:bg-slate-800"
          onClick={openCreateForm}
          type="button"
        >
          <Plus className="h-4 w-4" />
          Create court
        </button>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1160px] text-left text-sm">
            <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Court</th>
                <th className="px-4 py-3 font-medium">Sport</th>
                <th className="px-4 py-3 font-medium">Specs</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Price / Hour</th>
                <th className="px-4 py-3 text-right font-medium">Rating</th>
                <th className="px-4 py-3 text-right font-medium">Bookings</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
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
                    <p>{formatLabel(court.environment)}</p>
                    <p className="text-slate-500 text-xs">{formatLabel(court.surface)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={court.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(court.price_per_hour)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <p>{Number(court.average_rating ?? 0).toFixed(1)}</p>
                    <p className="text-slate-500 text-xs">{court.review_count} reviews</p>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {court.bookings_count.toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
                        onClick={() => openImagesDialog(court)}
                        type="button"
                      >
                        <Images className="h-3.5 w-3.5" />
                        Images
                      </button>
                      <button
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
                        onClick={() => openEditForm(court)}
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
        {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No courts found.</p>}
      </div>

      <CourtFormDialog
        court={editingCourt}
        error={saveCourtMutation.error?.message ?? null}
        isOpen={isFormOpen}
        isPending={saveCourtMutation.isPending}
        onClose={() => {
          setIsFormOpen(false);
          setEditingCourt(null);
          saveCourtMutation.reset();
        }}
        onSubmit={(values) => saveCourtMutation.mutate(values)}
        sports={sports}
        venues={venues}
      />

      <ImageManagementDialog
        createImage={(values) =>
          createCourtImage({
            altText: values.altText.trim() || null,
            courtId: imagesCourt?.court_id ?? "",
            imageUrl: values.imageUrl,
            isPrimary: values.isPrimary,
            sortOrder: values.sortOrder,
          })
        }
        deleteImage={deleteCourtImage}
        getImages={() => getAdminCourtImages(imagesCourt?.court_id ?? "")}
        isOpen={Boolean(imagesCourt)}
        onClose={() => setImagesCourt(null)}
        queryKey={["admin", "court-images", imagesCourt?.court_id]}
        storageBucket="court-images"
        storagePathPrefix={`courts/${imagesCourt?.court_id ?? "unknown"}`}
        subjectLabel={imagesCourt ? `${imagesCourt.venue_name} · ${imagesCourt.court_name}` : ""}
        title="Court images"
        updateImage={(imageId, values) =>
          updateCourtImage(imageId, {
            altText: values.altText.trim() || null,
            imageUrl: values.imageUrl,
            isPrimary: values.isPrimary,
            sortOrder: values.sortOrder,
          })
        }
      />
    </section>
  );
}

function CourtFormDialog({
  court,
  error,
  isOpen,
  isPending,
  onClose,
  onSubmit,
  sports,
  venues,
}: {
  court: EditingCourt;
  error: string | null;
  isOpen: boolean;
  isPending: boolean;
  onClose: () => void;
  onSubmit: (values: CourtFormValues) => void;
  sports: Array<{ is_active: boolean; name: string; sport_id: string }>;
  venues: Array<{ name: string; venue_id: string }>;
}) {
  const activeSports = useMemo(() => sports.filter((sport) => sport.is_active), [sports]);
  const matchedSportId = useMemo(
    () => activeSports.find((sport) => sport.name === court?.sport_name)?.sport_id ?? "",
    [activeSports, court]
  );

  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<CourtFormInput, unknown, CourtFormValues>({
    resolver: zodResolver(courtSchema),
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    reset({
      environment: court?.environment ?? "Indoor",
      name: court?.court_name ?? "",
      pricePerHour: court?.price_per_hour ?? 0,
      sportId: matchedSportId || activeSports[0]?.sport_id || "",
      status:
        court?.status === "inactive" || court?.status === "maintenance" ? court.status : "active",
      surface: court?.surface ?? "",
      venueId: court?.venue_id ?? venues[0]?.venue_id ?? "",
    });
  }, [activeSports, court, isOpen, matchedSportId, reset, venues]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4">
      <section className="w-full max-w-xl rounded-md border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-slate-200 border-b p-5">
          <div>
            <h2 className="font-semibold text-lg">{court ? "Edit court" : "Create court"}</h2>
            <p className="mt-1 text-slate-600 text-sm">
              Set venue, sport, status, and hourly price.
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
          <Field label="Court name" message={errors.name?.message}>
            <input className="form-input" {...register("name")} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Venue" message={errors.venueId?.message}>
              <select className="form-input" {...register("venueId")}>
                {venues.map((venue) => (
                  <option key={venue.venue_id} value={venue.venue_id}>
                    {venue.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Sport" message={errors.sportId?.message}>
              <select className="form-input" {...register("sportId")}>
                {activeSports.map((sport) => (
                  <option key={sport.sport_id} value={sport.sport_id}>
                    {sport.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Price per hour" message={errors.pricePerHour?.message}>
              <input
                className="form-input"
                min={0}
                step={1000}
                type="number"
                {...register("pricePerHour")}
              />
            </Field>
            <Field label="Status" message={errors.status?.message}>
              <select className="form-input" {...register("status")}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Environment" message={errors.environment?.message}>
              <input className="form-input" placeholder="Indoor" {...register("environment")} />
            </Field>
            <Field label="Surface" message={errors.surface?.message}>
              <input
                className="form-input"
                placeholder="Synthetic, vinyl, concrete"
                {...register("surface")}
              />
            </Field>
          </div>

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
              {isPending ? "Saving..." : "Save court"}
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
