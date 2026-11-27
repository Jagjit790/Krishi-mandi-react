import { Link } from "react-router-dom";

export default function CropSuggestionCard({ crop, district }) {
  const isStrong = crop.score >= 80;

  const params = new URLSearchParams({ district });
  if (crop.mandiName) {
    params.set("crop", crop.mandiName);
  }
  const mandiUrl = `/mandi-prices?${params.toString()}`;

  return (
    <article className="rounded-2xl border border-[#DCE4D6] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-[#203B2B]">
            {crop.name}{" "}
            <span className="text-base font-normal text-[#718071]">
              {crop.hindiName}
            </span>
          </h3>
          <p className="mt-1 text-sm text-[#607064]">
            {crop.duration} • Sow: {crop.sowing}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold sm:text-sm ${
            isStrong
              ? "bg-[#245B3F] text-white"
              : "bg-[#E8EFE3] text-[#203B2B]"
          }`}
        >
          {crop.fit} • {crop.score}%
        </span>
      </div>

      {/* Score progress bar */}
      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-[#E8EFE3]"
        role="presentation"
      >
        <div
          className="h-full rounded-full bg-[#56815D]"
          style={{ width: `${crop.score}%` }}
        />
      </div>

      {/* Positive reasons and cautions */}
      <ul className="mt-4 space-y-1.5 text-sm leading-6">
        {crop.reasons.map((reason) => (
          <li key={reason} className="flex gap-2">
            <span className="text-[#245B3F]" aria-hidden="true">
              ✓
            </span>
            <span>{reason}</span>
          </li>
        ))}
        {crop.cautions.map((caution) => (
          <li key={caution} className="flex gap-2 text-[#8A5A12]">
            <span aria-hidden="true">⚠</span>
            <span>{caution}</span>
          </li>
        ))}
      </ul>

      <p className="mt-4 rounded-xl bg-[#F5F1E6] p-3 text-sm leading-6 text-[#526653]">
        {crop.note}
      </p>

      <Link
        to={mandiUrl}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#245B3F] hover:underline"
      >
        {crop.mandiName
          ? "Check live mandi prices →"
          : "Explore district mandi prices →"}
      </Link>
    </article>
  );
}
