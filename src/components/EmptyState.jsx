export default function EmptyState({
  icon = "🌱",
  title,
  description,
  variant = "neutral",
}) {
  const styles =
    variant === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : "border-dashed border-[#B8C9B2] bg-white text-[#203B2B]";

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`rounded-2xl border p-8 text-center ${styles}`}
    >
      <span className="text-3xl" aria-hidden="true">
        {icon}
      </span>
      <h3 className="mt-3 text-lg font-semibold">{title}</h3>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm opacity-80">{description}</p>
      )}
    </div>
  );
}
