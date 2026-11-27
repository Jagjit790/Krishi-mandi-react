export default function MarketRecords({
  cropRecords,
  selectedCrop,
  formatPrice,
  totalLoadedFromServer,
  totalMatching,
  hasMore,
  isLoadingMore,
  onLoadMore,
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold">Market records</h2>

      <p className="mt-2 text-sm text-[#607064]">
        {cropRecords.length} records available for {selectedCrop}
        {Number.isFinite(totalMatching) && totalMatching > cropRecords.length
          ? ` (loaded ${totalLoadedFromServer} of ${totalMatching.toLocaleString("en-IN")} total)`
          : ""}
        .
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cropRecords.map((record, index) => (
          <article
            key={`${record.market}-${record.arrivalDate}-${index}`}
            className="rounded-2xl border border-[#DCE4D6] bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-[#607064]">
              {record.market || "Market not specified"}
            </p>

            <h3 className="mt-1 text-xl font-bold">{record.commodity}</h3>

            <p className="mt-1 text-sm text-[#607064]">
              {record.district}
              {record.variety ? ` · ${record.variety}` : ""}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#E8EFE3] pt-4">
              {[
                ["Minimum", record.minPrice],
                ["Modal", record.modalPrice],
                ["Maximum", record.maxPrice],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-[#607064]">{label}</p>

                  <p className="mt-1 font-semibold">{formatPrice(value)}</p>
                </div>
              ))}
            </div>

            <p className="mt-4 rounded-lg bg-[#F5F1E6] px-3 py-2 text-xs text-[#607064]">
              Arrival date: {record.arrivalDate || "Not provided"}
            </p>
          </article>
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={isLoadingMore}
            className="rounded-full border border-[#245B3F] bg-white px-6 py-3 text-sm font-semibold text-[#245B3F] shadow-sm transition hover:bg-[#EAF2E6] disabled:cursor-wait disabled:opacity-60"
          >
            {isLoadingMore
              ? "Loading more records..."
              : `Load Next 50 Records (${totalLoadedFromServer} of ${totalMatching.toLocaleString("en-IN")} loaded)`}
          </button>
        </div>
      )}
    </div>
  );
}
