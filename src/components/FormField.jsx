// Reusable accessible form field wrapper with label, optional hint, and error display
export default function FormField({
  label,
  htmlFor,
  required = false,
  hint = "",
  error = "",
  children,
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-semibold text-[#203B2B]"
      >
        {label}{" "}
        {required && (
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className="mt-1.5">{children}</div>

      {hint && !error && (
        <p className="mt-1 text-xs text-[#718074]">{hint}</p>
      )}

      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
