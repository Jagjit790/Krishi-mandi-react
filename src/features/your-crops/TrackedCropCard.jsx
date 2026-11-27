import { useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice, getCropEmoji } from "../../utils/formatters";

export default function TrackedCropCard({
  item,
  onDelete,
  onRefresh,
  isRefreshing = false,
}) {
  const [expanded, setExpanded] = useState(false);

  const emoji = getCropEmoji(item.crop);
  const mandiParams = new URLSearchParams({
    district: item.district,
    crop: item.crop,
  });
  if (item.commodityCode) {
    mandiParams.set("code", item.commodityCode);
  }

  return (
    <article className="flex flex-col justify-between rounded-3xl border border-[#DCE4D6] bg-white p-6 shadow-sm transition hover:shadow-md">
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E3EBDD] text-2xl">
              {emoji}
            </span>
            <div>
              <h3 className="text-xl font-bold text-[#203B2B]">{item.crop}</h3>
              <p className="mt-0.5 text-xs text-[#607064]">
                📍 <strong className="text-[#203B2B]">{item.district}</strong> •{" "}
                {item.market}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onDelete(item.id, item.crop)}
            aria-label={`Remove ${item.crop} from Your Crops`}
            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#8B3A2B] transition hover:bg-red-50"
          >
            🗑️ Remove
          </button>
        </div>

        {/* Live Government Price Box */}
        <div className="mt-5 rounded-2xl border border-[#DCE4D6] bg-[#F9F8F2] p-4">
          <div className="flex items-center justify-between border-b border-[#E0E6DA] pb-2">
            <span className="text-xs font-semibold text-[#557A4D]">
              data.gov.in Reported Data
            </span>
            <span className="font-mono text-[11px] text-[#718074]">
              Arrival: {item.arrivalDate || "—"}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#718074]">
                Avg Modal Price
              </p>
              <p className="text-2xl font-extrabold text-[#245B3F]">
                {formatPrice(item.modalPrice)}
                {item.modalPrice !== null && (
                  <span className="text-xs font-normal text-[#607064]"> / qtl</span>
                )}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#718074]">
                Min – Max Range
              </p>
              <p className="mt-1 text-sm font-bold text-[#203B2B]">
                {formatPrice(item.minPrice)} – {formatPrice(item.maxPrice)}
              </p>
            </div>
          </div>

          <p className="mt-2 text-[11px] text-[#718074]">{item.lastUpdated}</p>
        </div>

        {/* Expandable market breakdown */}
        {Array.isArray(item.matchingMarkets) && item.matchingMarkets.length > 0 && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="text-xs font-semibold text-[#245B3F] hover:underline"
            >
              {expanded ? "▲ Hide" : "▼ Show"} recent records in {item.district} (
              {item.matchingMarkets.length})
            </button>

            {expanded && (
              <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-[#E0E6DA] bg-[#F5F9F2] p-3 text-xs">
                {item.matchingMarkets.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between border-b border-white/60 pb-1 last:border-b-0 last:pb-0"
                  >
                    <span>
                      <strong>{rec.market}</strong> ({rec.variety} • {rec.arrivalDate})
                    </span>
                    <span className="font-mono font-bold text-[#245B3F]">
                      {formatPrice(rec.modalPrice)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="mt-6 flex items-center justify-between gap-2 border-t border-[#E0E6DA] pt-4">
        <button
          type="button"
          disabled={isRefreshing}
          onClick={() => onRefresh(item.id, item.crop)}
          className="text-xs font-semibold text-[#56815D] transition hover:text-[#245B3F] disabled:opacity-60"
        >
          {isRefreshing ? "⏳ Refreshing..." : "🔄 Refresh Live Price"}
        </button>

        <Link
          to={`/mandi-prices?${mandiParams.toString()}`}
          className="rounded-xl bg-[#245B3F] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#19442D]"
        >
          Analyze Mandi ↗
        </Link>
      </div>
    </article>
  );
}
