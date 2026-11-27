import { formatRupees } from "../../utils/formatters";

export default function MandiProfitTable({
  results,
  transportCosts,
  onTransportCostChange,
}) {
  if (results.length <= 2) return null;

  return (
    <div className="mt-8">
      <h3 className="text-xl font-semibold">All other matching mandis</h3>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-[#DCE3D6] bg-white">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-[#EAF0E5]">
            <tr>
              <th className="p-4">Mandi</th>
              <th className="p-4">Modal price / quintal</th>
              <th className="p-4">Road distance</th>
              <th className="p-4">Transport cost</th>
              <th className="p-4">Estimated profit</th>
              <th className="p-4">Arrival date</th>
            </tr>
          </thead>

          <tbody>
            {results.slice(2).map((market) => (
              <tr key={market.market} className="border-t border-[#E0E6DA]">
                <td className="p-4 font-medium">
                  {market.market}
                  {!market.hasRoute && market.routeError && (
                    <p className="mt-1 max-w-xs text-xs font-normal text-amber-800">
                      {market.routeError}
                    </p>
                  )}
                </td>

                <td className="p-4">{formatRupees(market.price)}</td>

                <td className="p-4">
                  {market.hasRoute
                    ? `${market.distanceKm.toFixed(1)} km`
                    : "Not available"}
                </td>

                <td className="p-4">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={transportCosts[market.market] ?? ""}
                    placeholder={
                      market.hasRoute
                        ? String(Math.round(market.automaticFuelCost))
                        : "Enter cost"
                    }
                    aria-label={`Transport cost for ${market.market}`}
                    onChange={(event) =>
                      onTransportCostChange(market.market, event.target.value)
                    }
                    className="w-28 rounded-lg border border-[#DCE3D6] bg-white px-3 py-2"
                  />
                </td>

                <td
                  className={`p-4 font-semibold ${
                    market.profit !== null && market.profit < 0
                      ? "text-red-700"
                      : "text-[#245B3F]"
                  }`}
                >
                  {formatRupees(market.profit)}
                </td>

                <td className="p-4">{market.arrivalDate || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
