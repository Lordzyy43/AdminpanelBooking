type QueryStateProps = {
  error?: Error | null;
  isLoading?: boolean;
  loadingLabel?: string;
};

export function QueryState({
  error,
  isLoading,
  loadingLabel = "Loading data...",
}: QueryStateProps) {
  if (isLoading) {
    return (
      <div className="rounded-md border border-slate-200 bg-white p-5 text-slate-600 text-sm">
        {loadingLabel}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-5 text-red-700 text-sm">
        {error.message}
      </div>
    );
  }

  return null;
}
