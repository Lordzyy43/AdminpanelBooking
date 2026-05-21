import { cn } from "~/lib/utils";

const statusStyles: Record<string, string> = {
  cancelled: "bg-red-50 text-red-700 ring-red-200",
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  finished: "bg-slate-100 text-slate-700 ring-slate-200",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
};

type StatusBadgeProps = {
  status: string | null | undefined;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = status?.toLowerCase() ?? "unknown";

  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2 py-1 font-medium text-xs capitalize ring-1 ring-inset",
        statusStyles[normalized] ?? "bg-slate-100 text-slate-700 ring-slate-200"
      )}
    >
      {normalized.replaceAll("_", " ")}
    </span>
  );
}
