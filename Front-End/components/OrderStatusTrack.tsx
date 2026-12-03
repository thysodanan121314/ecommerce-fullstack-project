const steps = ["pending", "processing", "shipped", "completed"] as const;

function normalizedStatus(status: string) {
  if (status === "delivered") return "completed";
  return steps.includes(status as (typeof steps)[number]) ? status : "pending";
}

export default function OrderStatusTrack({ status }: { status: string }) {
  if (status === "cancelled") {
    return <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">This order was cancelled.</p>;
  }

  const activeIndex = steps.indexOf(normalizedStatus(status) as (typeof steps)[number]);

  return (
    <ol aria-label={`Order progress: ${status}`} className="grid grid-cols-4">
      {steps.map((step, index) => {
        const complete = index <= activeIndex;
        const label = step === "completed" ? (status === "delivered" ? "Delivered" : "Completed") : step[0].toUpperCase() + step.slice(1);
        return (
          <li key={step} className="relative text-center">
            {index > 0 && <span className={`absolute left-0 right-1/2 top-3 h-0.5 ${complete ? "bg-blue-600" : "bg-slate-200"}`} aria-hidden="true" />}
            {index < steps.length - 1 && <span className={`absolute left-1/2 right-0 top-3 h-0.5 ${index < activeIndex ? "bg-blue-600" : "bg-slate-200"}`} aria-hidden="true" />}
            <span className={`relative mx-auto grid h-6 w-6 place-items-center rounded-full border-2 text-[10px] font-bold ${complete ? "border-blue-700 bg-blue-700 text-white" : "border-slate-300 bg-white text-slate-400"}`}>{complete ? "✓" : index + 1}</span>
            <span className={`mt-2 block text-[11px] font-semibold sm:text-xs ${complete ? "text-slate-900" : "text-slate-500"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
