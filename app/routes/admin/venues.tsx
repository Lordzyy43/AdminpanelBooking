import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Clock, Edit, Images, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ImageManagementDialog } from "~/components/image-management-dialog";
import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import {
  type AdminVenue,
  createVenue,
  createVenueImage,
  deleteVenueImage,
  getAdminOwners,
  getAdminVenueImages,
  getAdminVenueOperatingHours,
  getAdminVenues,
  setAdminVenueOperatingHours,
  updateVenue,
  updateVenueImage,
} from "~/features/admin/admin-api";
import { formatCurrency } from "~/lib/format";

const venueSchema = z.object({
  address: z.string().min(1, "Address is required."),
  city: z.string().min(1, "City is required."),
  name: z.string().min(1, "Venue name is required."),
  ownerId: z.string(),
  status: z.enum(["open", "closed"]),
});

type VenueFormValues = z.infer<typeof venueSchema>;

type EditingVenue = AdminVenue | null;

export default function AdminVenues() {
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingVenue, setEditingVenue] = useState<EditingVenue>(null);
  const [hoursVenue, setHoursVenue] = useState<AdminVenue | null>(null);
  const [imagesVenue, setImagesVenue] = useState<AdminVenue | null>(null);

  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    queryFn: getAdminVenues,
    queryKey: ["admin", "venues"],
  });

  const { data: owners = [] } = useQuery({
    queryFn: getAdminOwners,
    queryKey: ["admin", "owners"],
  });

  const saveVenueMutation = useMutation({
    mutationFn: (values: VenueFormValues) => {
      const input = {
        address: values.address,
        city: values.city,
        name: values.name,
        ownerId: values.ownerId || null,
        status: values.status,
      };

      return editingVenue ? updateVenue(editingVenue.venue_id, input) : createVenue(input);
    },
    onSuccess: async () => {
      setIsFormOpen(false);
      setEditingVenue(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "venues"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "owners"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "dashboard-summary"] }),
      ]);
    },
  });

  const state = <QueryState error={error} isLoading={isLoading} />;

  if (isLoading || error) {
    return state;
  }

  function openCreateForm() {
    saveVenueMutation.reset();
    setEditingVenue(null);
    setIsFormOpen(true);
  }

  function openEditForm(venue: AdminVenue) {
    saveVenueMutation.reset();
    setEditingVenue(venue);
    setIsFormOpen(true);
  }

  function openHoursDialog(venue: AdminVenue) {
    setHoursVenue(venue);
  }

  function openImagesDialog(venue: AdminVenue) {
    setImagesVenue(venue);
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-semibold text-xl">Venues</h2>
          <p className="mt-1 text-slate-600 text-sm">
            Venue catalog and owner assignment overview from admin_venues().
          </p>
        </div>
        <button
          className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-950 px-3 py-2 font-medium text-sm text-white hover:bg-slate-800"
          onClick={openCreateForm}
          type="button"
        >
          <Plus className="h-4 w-4" />
          Create venue
        </button>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left text-sm">
            <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Venue</th>
                <th className="px-4 py-3 font-medium">Owner</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Courts</th>
                <th className="px-4 py-3 text-right font-medium">Bookings</th>
                <th className="px-4 py-3 text-right font-medium">Revenue</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.map((venue) => (
                <tr className="align-top" key={venue.venue_id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{venue.name}</p>
                    <p className="text-slate-500 text-xs">{venue.city}</p>
                    <p className="mt-1 max-w-md text-slate-500 text-xs">{venue.address}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{venue.owner_name ?? "-"}</p>
                    <p className="text-slate-500 text-xs">{venue.owner_email ?? "-"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={venue.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {venue.courts_count.toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {venue.bookings_count.toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(venue.revenue_total)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
                        onClick={() => openImagesDialog(venue)}
                        type="button"
                      >
                        <Images className="h-3.5 w-3.5" />
                        Images
                      </button>
                      <button
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
                        onClick={() => openHoursDialog(venue)}
                        type="button"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        Hours
                      </button>
                      <button
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
                        onClick={() => openEditForm(venue)}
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
        {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No venues found.</p>}
      </div>

      <VenueFormDialog
        error={saveVenueMutation.error?.message ?? null}
        isOpen={isFormOpen}
        isPending={saveVenueMutation.isPending}
        onClose={() => {
          setIsFormOpen(false);
          setEditingVenue(null);
          saveVenueMutation.reset();
        }}
        onSubmit={(values) => saveVenueMutation.mutate(values)}
        owners={owners}
        venue={editingVenue}
      />

      <OperatingHoursDialog onClose={() => setHoursVenue(null)} venue={hoursVenue} />
      <ImageManagementDialog
        createImage={(values) =>
          createVenueImage({
            altText: values.altText.trim() || null,
            imageUrl: values.imageUrl,
            isPrimary: values.isPrimary,
            sortOrder: values.sortOrder,
            venueId: imagesVenue?.venue_id ?? "",
          })
        }
        deleteImage={deleteVenueImage}
        getImages={() => getAdminVenueImages(imagesVenue?.venue_id ?? "")}
        isOpen={Boolean(imagesVenue)}
        onClose={() => setImagesVenue(null)}
        queryKey={["admin", "venue-images", imagesVenue?.venue_id]}
        storageBucket="venue-images"
        storagePathPrefix={`venues/${imagesVenue?.venue_id ?? "unknown"}`}
        subjectLabel={imagesVenue?.name ?? ""}
        title="Venue images"
        updateImage={(imageId, values) =>
          updateVenueImage(imageId, {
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

type OperatingHourFormRow = {
  closeTime: string;
  dayLabel: string;
  dayOfWeek: number;
  isClosed: boolean;
  openTime: string;
};

function toTimeInputValue(value: string | null | undefined) {
  return value ? value.slice(0, 5) : "";
}

function OperatingHoursDialog({
  onClose,
  venue,
}: {
  onClose: () => void;
  venue: AdminVenue | null;
}) {
  const queryClient = useQueryClient();
  const [rows, setRows] = useState<OperatingHourFormRow[]>([]);

  const venueId = venue?.venue_id ?? "";
  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    enabled: Boolean(venue),
    queryFn: () => getAdminVenueOperatingHours(venueId),
    queryKey: ["admin", "venue-operating-hours", venueId],
  });

  useEffect(() => {
    if (!venue || data.length === 0) {
      return;
    }

    setRows(
      data.map((hour) => ({
        closeTime: toTimeInputValue(hour.close_time),
        dayLabel: hour.day_label,
        dayOfWeek: hour.day_of_week,
        isClosed: hour.is_closed,
        openTime: toTimeInputValue(hour.open_time),
      }))
    );
  }, [data, venue]);

  const saveHoursMutation = useMutation({
    mutationFn: () =>
      setAdminVenueOperatingHours(
        venueId,
        rows.map((row) => ({
          close_time: row.isClosed ? null : row.closeTime,
          day_of_week: row.dayOfWeek,
          is_closed: row.isClosed,
          open_time: row.isClosed ? null : row.openTime,
        }))
      ),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "venue-operating-hours", venueId] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "venues"] }),
      ]);
      onClose();
    },
  });

  if (!venue) {
    return null;
  }

  function updateRow(dayOfWeek: number, patch: Partial<OperatingHourFormRow>) {
    setRows((currentRows) =>
      currentRows.map((row) => (row.dayOfWeek === dayOfWeek ? { ...row, ...patch } : row))
    );
  }

  const canSubmit =
    rows.length === 7 &&
    rows.every(
      (row) => row.isClosed || (row.openTime && row.closeTime && row.openTime < row.closeTime)
    );

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4">
      <section className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-md border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-slate-200 border-b p-5">
          <div>
            <h2 className="font-semibold text-lg">Operating hours</h2>
            <p className="mt-1 text-slate-600 text-sm">{venue.name}</p>
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            disabled={saveHoursMutation.isPending}
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-5">
          <QueryState error={error} isLoading={isLoading} />

          {!isLoading && !error && (
            <div className="space-y-3">
              {rows.map((row) => (
                <div
                  className="grid gap-3 rounded-md border border-slate-200 p-3 sm:grid-cols-[1fr_120px_120px_120px]"
                  key={row.dayOfWeek}
                >
                  <div>
                    <p className="font-medium text-sm">{row.dayLabel}</p>
                    <p className="mt-1 text-slate-500 text-xs">
                      {row.isClosed ? "Closed all day" : "Available slots follow this range"}
                    </p>
                  </div>
                  <label className="text-sm">
                    <span className="font-medium text-slate-700 text-xs">Open</span>
                    <input
                      className="form-input mt-1"
                      disabled={row.isClosed}
                      onChange={(event) =>
                        updateRow(row.dayOfWeek, { openTime: event.target.value })
                      }
                      type="time"
                      value={row.openTime}
                    />
                  </label>
                  <label className="text-sm">
                    <span className="font-medium text-slate-700 text-xs">Close</span>
                    <input
                      className="form-input mt-1"
                      disabled={row.isClosed}
                      onChange={(event) =>
                        updateRow(row.dayOfWeek, { closeTime: event.target.value })
                      }
                      type="time"
                      value={row.closeTime}
                    />
                  </label>
                  <label className="flex items-center gap-2 self-end rounded-md border border-slate-200 px-3 py-2 text-sm">
                    <input
                      checked={row.isClosed}
                      className="h-4 w-4 accent-slate-950"
                      onChange={(event) =>
                        updateRow(row.dayOfWeek, { isClosed: event.target.checked })
                      }
                      type="checkbox"
                    />
                    <span className="font-medium text-slate-700">Closed</span>
                  </label>
                </div>
              ))}
            </div>
          )}

          {!canSubmit && rows.length > 0 && (
            <p className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-700 text-sm">
              Open time must be earlier than close time for every active day.
            </p>
          )}

          {saveHoursMutation.error && (
            <div className="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-red-700 text-sm">
              {saveHoursMutation.error.message}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-slate-200 border-t p-5">
          <button
            className="rounded-md border border-slate-200 px-4 py-2 font-medium text-slate-700 text-sm hover:bg-slate-50"
            disabled={saveHoursMutation.isPending}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="rounded-md bg-slate-950 px-4 py-2 font-medium text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!canSubmit || saveHoursMutation.isPending}
            onClick={() => saveHoursMutation.mutate()}
            type="button"
          >
            {saveHoursMutation.isPending ? "Saving..." : "Save hours"}
          </button>
        </div>
      </section>
    </div>
  );
}

function VenueFormDialog({
  error,
  isOpen,
  isPending,
  onClose,
  onSubmit,
  owners,
  venue,
}: {
  error: string | null;
  isOpen: boolean;
  isPending: boolean;
  onClose: () => void;
  onSubmit: (values: VenueFormValues) => void;
  owners: Array<{ email: string | null; full_name: string; owner_id: string }>;
  venue: EditingVenue;
}) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<VenueFormValues>({
    resolver: zodResolver(venueSchema),
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    reset({
      address: venue?.address ?? "",
      city: venue?.city ?? "",
      name: venue?.name ?? "",
      ownerId: venue?.owner_id ?? "",
      status: venue?.status === "closed" ? "closed" : "open",
    });
  }, [isOpen, reset, venue]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4">
      <section className="w-full max-w-xl rounded-md border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-slate-200 border-b p-5">
          <div>
            <h2 className="font-semibold text-lg">{venue ? "Edit venue" : "Create venue"}</h2>
            <p className="mt-1 text-slate-600 text-sm">
              Assign owner and keep venue status current.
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
          <Field label="Venue name" message={errors.name?.message}>
            <input className="form-input" {...register("name")} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City" message={errors.city?.message}>
              <input className="form-input" {...register("city")} />
            </Field>
            <Field label="Status" message={errors.status?.message}>
              <select className="form-input" {...register("status")}>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </Field>
          </div>

          <Field label="Address" message={errors.address?.message}>
            <textarea className="form-input min-h-20 resize-y" {...register("address")} />
          </Field>

          <Field label="Owner" message={errors.ownerId?.message}>
            <select className="form-input" {...register("ownerId")}>
              <option value="">Unassigned</option>
              {owners.map((owner) => (
                <option key={owner.owner_id} value={owner.owner_id}>
                  {owner.full_name} {owner.email ? `(${owner.email})` : ""}
                </option>
              ))}
            </select>
          </Field>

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
              {isPending ? "Saving..." : "Save venue"}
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
