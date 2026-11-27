import { formatRupees } from "../../utils/formatters";

const inputClass =
  "mt-2 w-full rounded-xl border border-[#DCE3D6] bg-white px-4 py-3 text-[#203B2B] outline-none focus:border-[#56815D] focus:ring-2 focus:ring-[#56815D]/20";

export default function MandiProfitCards({
  topTwo,
  cultivationCost,
  sellingExpenses,
  transportCosts,
  onTransportCostChange,
}) {
  if (topTwo.length === 0) return null;

  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-2">
      {topTwo.map((market, index) => (
        <article
          key={market.market}
          className="rounded-3xl border border-[#C8D6BF] bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-semibold uppercase tracking-wider text-[#56815D]">
            {market.profit === null
              ? "Route / cost needed"
              : index === 0
                ? "Highest estimated return"
                : "Second option"}
          </p>

          <h3 className="mt-3 text-2xl font-semibold">{market.market}</h3>

          <p className="mt-2 text-sm text-[#607064]">
            Reported arrival date: {market.arrivalDate || "Not provided"}
          </p>

          <div className="mt-5 rounded-2xl bg-[#F5F1E6] p-4">
            <p className="text-sm text-[#607064]">Estimated profit</p>

            <p
              className={`mt-1 text-3xl font-bold ${
                market.profit !== null && market.profit < 0
                  ? "text-red-700"
                  : "text-[#245B3F]"
              }`}
            >
              {formatRupees(market.profit)}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-[#607064]">Modal price / quintal</p>
              <p className="mt-1 font-semibold">{formatRupees(market.price)}</p>
            </div>

            <div>
              <p className="text-[#607064]">Gross revenue</p>
              <p className="mt-1 font-semibold">
                {formatRupees(market.grossRevenue)}
              </p>
            </div>

            <div>
              <p className="text-[#607064]">One-way road distance</p>
              <p className="mt-1 font-semibold">
                {market.hasRoute
                  ? `${market.distanceKm.toFixed(1)} km`
                  : "Not available"}
              </p>
            </div>

            <div>
              <p className="text-[#607064]">Estimated one-way travel</p>
              <p className="mt-1 font-semibold">
                {market.hasRoute
                  ? `${Math.round(market.durationMinutes)} min`
                  : "Not available"}
              </p>
            </div>

            <div>
              <p className="text-[#607064]">Round-trip distance</p>
              <p className="mt-1 font-semibold">
                {market.hasRoute
                  ? `${market.roundTripKm.toFixed(1)} km`
                  : "Not available"}
              </p>
            </div>

            <div>
              <p className="text-[#607064]">Estimated fuel cost</p>
              <p className="mt-1 font-semibold">
                {formatRupees(market.automaticFuelCost)}
              </p>
            </div>
          </div>

          {!market.hasRoute && market.routeError && (
            <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">
              Route information: {market.routeError}
            </p>
          )}

          <label className="mt-5 block text-sm font-medium">
            Transport cost override (₹)
            <input
              className={inputClass}
              type="number"
              min="0"
              step="1"
              value={transportCosts[market.market] ?? ""}
              placeholder={
                market.hasRoute
                  ? `Default: ${formatRupees(market.automaticFuelCost)}`
                  : "Enter transport cost"
              }
              onChange={(event) =>
                onTransportCostChange(market.market, event.target.value)
              }
            />

            <span className="mt-1 block text-xs font-normal text-[#718074]">
              Leave blank to use estimated fuel cost when a route is available.
              If no route is found, enter your estimated transport cost to
              calculate profit.
            </span>
          </label>

          <div className="mt-5 space-y-3 border-t border-[#E0E6DA] pt-4 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-[#607064]">Cultivation cost</span>
              <span>{formatRupees(Number(cultivationCost))}</span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-[#607064]">Transport cost used</span>
              <span>{formatRupees(market.transport)}</span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-[#607064]">Other selling expenses</span>
              <span>{formatRupees(Number(sellingExpenses))}</span>
            </div>

            <div className="flex justify-between gap-3 border-t border-[#E0E6DA] pt-3 font-semibold">
              <span>Estimated profit</span>
              <span
                className={
                  market.profit !== null && market.profit < 0
                    ? "text-red-700"
                    : "text-[#245B3F]"
                }
              >
                {formatRupees(market.profit)}
              </span>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
