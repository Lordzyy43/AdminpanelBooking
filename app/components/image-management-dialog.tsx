import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Plus, Star, Trash2, Upload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import type { AdminManagedImage } from "~/features/admin/admin-api";
import { supabase } from "~/lib/supabase";

const imageSchema = z.object({
  altText: z.string(),
  imageUrl: z.string().min(1, "Image URL is required."),
  isPrimary: z.boolean(),
  sortOrder: z.coerce.number().int().min(0, "Sort order must be zero or greater."),
});

type ImageFormInput = z.input<typeof imageSchema>;
type ImageFormValues = z.output<typeof imageSchema>;

type ImageManagementDialogProps<TImage extends AdminManagedImage> = {
  createImage: (values: ImageFormValues) => Promise<unknown>;
  deleteImage: (imageId: string) => Promise<unknown>;
  getImages: () => Promise<TImage[]>;
  isOpen: boolean;
  onClose: () => void;
  queryKey: unknown[];
  storageBucket?: string;
  storagePathPrefix?: string;
  subjectLabel: string;
  title: string;
  updateImage: (imageId: string, values: ImageFormValues) => Promise<unknown>;
};

export function ImageManagementDialog<TImage extends AdminManagedImage>({
  createImage,
  deleteImage,
  getImages,
  isOpen,
  onClose,
  queryKey,
  storageBucket,
  storagePathPrefix,
  subjectLabel,
  title,
  updateImage,
}: ImageManagementDialogProps<TImage>) {
  const queryClient = useQueryClient();
  const [editingImage, setEditingImage] = useState<TImage | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const {
    data = [],
    error,
    isLoading,
  } = useQuery({
    enabled: isOpen,
    queryFn: getImages,
    queryKey,
  });

  const saveMutation = useMutation({
    mutationFn: (values: ImageFormValues) =>
      editingImage ? updateImage(editingImage.image_id, values) : createImage(values),
    onSuccess: async () => {
      setEditingImage(null);
      setIsFormOpen(false);
      await queryClient.invalidateQueries({ queryKey });
    },
  });

  const primaryMutation = useMutation({
    mutationFn: (image: TImage) =>
      updateImage(image.image_id, {
        altText: image.alt_text ?? "",
        imageUrl: image.image_url,
        isPrimary: true,
        sortOrder: image.sort_order,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (image: TImage) => deleteImage(image.image_id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey });
    },
  });

  if (!isOpen) {
    return null;
  }

  function openCreateForm() {
    saveMutation.reset();
    setEditingImage(null);
    setIsFormOpen(true);
  }

  function openEditForm(image: TImage) {
    saveMutation.reset();
    setEditingImage(image);
    setIsFormOpen(true);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-4">
      <section className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-md border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-slate-200 border-b p-5">
          <div>
            <h2 className="font-semibold text-lg">{title}</h2>
            <p className="mt-1 text-slate-600 text-sm">{subjectLabel}</p>
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[68vh] overflow-y-auto p-5">
          <div className="mb-4 flex justify-end">
            <button
              className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-950 px-3 py-2 font-medium text-sm text-white hover:bg-slate-800"
              onClick={openCreateForm}
              type="button"
            >
              <Plus className="h-4 w-4" />
              Add image
            </button>
          </div>

          <QueryState error={error} isLoading={isLoading} />

          {!isLoading && !error && (
            <div className="overflow-hidden rounded-md border border-slate-200">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">Preview</th>
                      <th className="px-4 py-3 font-medium">Image URL</th>
                      <th className="px-4 py-3 font-medium">Alt Text</th>
                      <th className="px-4 py-3 text-right font-medium">Sort</th>
                      <th className="px-4 py-3 font-medium">Primary</th>
                      <th className="px-4 py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.map((image) => (
                      <tr className="align-top" key={image.image_id}>
                        <td className="px-4 py-3">
                          <ImagePreview url={image.image_url} />
                        </td>
                        <td className="px-4 py-3">
                          <span className="block max-w-sm truncate">{image.image_url}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{image.alt_text ?? "-"}</td>
                        <td className="px-4 py-3 text-right">{image.sort_order}</td>
                        <td className="px-4 py-3">
                          {image.is_primary ? <StatusBadge status="primary" /> : "-"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            {!image.is_primary && (
                              <button
                                className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 px-2.5 py-1.5 font-medium text-amber-700 text-xs hover:bg-amber-50"
                                disabled={primaryMutation.isPending}
                                onClick={() => primaryMutation.mutate(image)}
                                type="button"
                              >
                                <Star className="h-3.5 w-3.5" />
                                Primary
                              </button>
                            )}
                            <button
                              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
                              onClick={() => openEditForm(image)}
                              type="button"
                            >
                              <Edit className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-2.5 py-1.5 font-medium text-red-700 text-xs hover:bg-red-50"
                              disabled={deleteMutation.isPending}
                              onClick={() => deleteMutation.mutate(image)}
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
              {data.length === 0 && <p className="p-5 text-slate-500 text-sm">No images found.</p>}
            </div>
          )}

          {(saveMutation.error || deleteMutation.error || primaryMutation.error) && (
            <div className="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-red-700 text-sm">
              {saveMutation.error?.message ??
                deleteMutation.error?.message ??
                primaryMutation.error?.message}
            </div>
          )}
        </div>

        <ImageFormDialog
          error={saveMutation.error?.message ?? null}
          image={editingImage}
          isOpen={isFormOpen}
          isPending={saveMutation.isPending}
          onClose={() => {
            setIsFormOpen(false);
            setEditingImage(null);
            saveMutation.reset();
          }}
          onSubmit={(values) => saveMutation.mutate(values)}
          storageBucket={storageBucket}
          storagePathPrefix={storagePathPrefix}
        />
      </section>
    </div>
  );
}

function ImagePreview({ url }: { url: string }) {
  if (url.startsWith("assets/")) {
    return (
      <div className="grid h-16 w-24 place-items-center rounded-md bg-slate-100 text-center text-slate-500 text-xs">
        Flutter asset
      </div>
    );
  }

  return <img alt="" className="h-16 w-24 rounded-md bg-slate-100 object-cover" src={url} />;
}

function ImageFormDialog({
  error,
  image,
  isOpen,
  isPending,
  onClose,
  onSubmit,
  storageBucket,
  storagePathPrefix,
}: {
  error: string | null;
  image: AdminManagedImage | null;
  isOpen: boolean;
  isPending: boolean;
  onClose: () => void;
  onSubmit: (values: ImageFormValues) => void;
  storageBucket?: string;
  storagePathPrefix?: string;
}) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setValue,
  } = useForm<ImageFormInput, unknown, ImageFormValues>({
    resolver: zodResolver(imageSchema),
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      if (!storageBucket || !storagePathPrefix) {
        throw new Error("Storage bucket is not configured.");
      }

      const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const safeExt = fileExt.replace(/[^a-z0-9]/g, "") || "jpg";
      const fileName = `${Date.now()}-${crypto.randomUUID()}.${safeExt}`;
      const path = `${storagePathPrefix}/${fileName}`;

      const { error } = await supabase.storage.from(storageBucket).upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });

      if (error) {
        throw error;
      }

      const { data } = supabase.storage.from(storageBucket).getPublicUrl(path);
      return data.publicUrl;
    },
    onSuccess: (publicUrl) => {
      setValue("imageUrl", publicUrl, { shouldDirty: true, shouldValidate: true });
    },
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    reset({
      altText: image?.alt_text ?? "",
      imageUrl: image?.image_url ?? "",
      isPrimary: image?.is_primary ?? false,
      sortOrder: image?.sort_order ?? 0,
    });
  }, [image, isOpen, reset]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="absolute inset-0 z-10 grid place-items-center bg-slate-950/35 px-4">
      <section className="w-full max-w-xl rounded-md border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-slate-200 border-b p-5">
          <div>
            <h3 className="font-semibold text-lg">{image ? "Edit image" : "Add image"}</h3>
            <p className="mt-1 text-slate-600 text-sm">
              Use a remote URL or an existing Flutter asset path.
            </p>
          </div>
          <button
            aria-label="Close form"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            disabled={isPending}
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form className="space-y-4 p-5" onSubmit={handleSubmit(onSubmit)}>
          {storageBucket && storagePathPrefix && (
            <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 text-sm hover:bg-slate-50">
                <Upload className="h-4 w-4" />
                {uploadMutation.isPending ? "Uploading..." : "Upload image"}
                <input
                  accept="image/gif,image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={uploadMutation.isPending || isPending}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      uploadMutation.mutate(file);
                    }
                    event.target.value = "";
                  }}
                  type="file"
                />
              </label>
              <p className="mt-2 text-slate-500 text-xs">
                Upload max 5 MB. The public URL will be filled automatically.
              </p>
              {uploadMutation.error && (
                <p className="mt-2 text-red-600 text-sm">{uploadMutation.error.message}</p>
              )}
            </div>
          )}

          <Field label="Image URL" message={errors.imageUrl?.message}>
            <input
              className="form-input"
              placeholder="https://... or assets/images/..."
              {...register("imageUrl")}
            />
          </Field>

          <Field label="Alt text" message={errors.altText?.message}>
            <input className="form-input" placeholder="Optional" {...register("altText")} />
          </Field>

          <Field label="Sort order" message={errors.sortOrder?.message}>
            <input className="form-input" min={0} type="number" {...register("sortOrder")} />
          </Field>

          <label className="flex items-center gap-3 rounded-md border border-slate-200 px-3 py-2 text-sm">
            <input
              className="h-4 w-4 accent-slate-950"
              type="checkbox"
              {...register("isPrimary")}
            />
            <span className="font-medium text-slate-700">Set as primary image</span>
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
              {isPending ? "Saving..." : "Save image"}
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
