export default function StatusBadge({ status, size = "md" }) {
  const statusConfig = {
    draft: {
      label: "Draft",
      className: "bg-gray-100 text-gray-700 border-gray-200",
    },
    approved: {
      label: "Approved",
      className: "bg-blue-100 text-blue-700 border-blue-200",
    },
    "partially-paid": {
      label: "Partially Paid",
      className: "bg-amber-100 text-amber-700 border-amber-200",
    },
    paid: {
      label: "Paid",
      className: "bg-emerald-100 text-emerald-700 border-emerald-200",
    },
  };

  const sizeClass =
    size === "lg"
      ? "px-4 py-2 text-sm"
      : size === "sm"
      ? "px-2 py-0.5 text-xs"
      : "px-3 py-1 text-xs";

  const config = statusConfig[status] || statusConfig.draft;

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${config.className} ${sizeClass}`}
    >
      {config.label}
    </span>
  );
}
