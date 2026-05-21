type PlaceholderPageProps = {
  title: string;
  description: string;
  rpcName?: string;
  actions?: string[];
};

export function PlaceholderPage({
  title,
  description,
  rpcName,
  actions = [],
}: PlaceholderPageProps) {
  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">{title}</h2>
        <p className="mt-1 max-w-3xl text-slate-600 text-sm">{description}</p>
      </div>
      <div className="rounded-md border border-slate-200 bg-white p-5">
        {rpcName ? (
          <p className="font-medium text-slate-900 text-sm">RPC target: {rpcName}</p>
        ) : (
          <p className="font-medium text-slate-900 text-sm">Ready for data wiring</p>
        )}
        {actions.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {actions.map((action) => (
              <span
                className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700 text-xs"
                key={action}
              >
                {action}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
