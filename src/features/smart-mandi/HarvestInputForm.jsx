import { punjabDistricts } from "../../data/districts";

const inputClass =
  "mt-2 w-full rounded-xl border border-[#DCE3D6] bg-white px-4 py-3 text-[#203B2B] outline-none focus:border-[#56815D] focus:ring-2 focus:ring-[#56815D]/20";

export default function HarvestInputForm({
  crop,
  onCropChange,
  district,
  onDistrictChange,
  quantity,
  onQuantityChange,
  cultivationCost,
  onCultivationCostChange,
  sellingExpenses,
  onSellingExpensesChange,
  origin,
  onOriginChange,
  locationStatus,
  onGetCurrentLocation,
  vehicle,
  onVehicleChange,
  mileage,
  onMileageChange,
  dieselPrice,
  onDieselPriceChange,
  status,
  onSubmit,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="mt-8 rounded-3xl border border-[#DCE3D6] bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 className="text-2xl font-semibold">Tell us about your harvest</h2>

      <p className="mt-2 text-sm leading-6 text-[#607064]">
        Enter your crop, location, vehicle and expenses to compare mandis.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm font-medium">
          Crop name
          <input
            className={inputClass}
            value={crop}
            onChange={(event) => onCropChange(event.target.value)}
            placeholder="e.g. Potato, Wheat"
            required
          />
        </label>

        <label className="text-sm font-medium">
          District
          <select
            className={inputClass}
            value={district}
            onChange={(event) => onDistrictChange(event.target.value)}
            required
          >
            {punjabDistricts.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm font-medium">
          Quantity to sell (quintals)
          <input
            className={inputClass}
            type="number"
            min="0.01"
            step="any"
            value={quantity}
            onChange={(event) => onQuantityChange(event.target.value)}
            required
          />
        </label>

        <label className="text-sm font-medium">
          Total cultivation cost (₹)
          <input
            className={inputClass}
            type="number"
            min="0"
            step="1"
            value={cultivationCost}
            onChange={(event) => onCultivationCostChange(event.target.value)}
            required
          />
          <span className="mt-1 block text-xs font-normal text-[#718074]">
            Seeds, labour, fertilizer and other farm costs.
          </span>
        </label>

        <label className="text-sm font-medium">
          Other selling expenses (₹)
          <input
            className={inputClass}
            type="number"
            min="0"
            step="1"
            value={sellingExpenses}
            onChange={(event) => onSellingExpensesChange(event.target.value)}
            required
          />
          <span className="mt-1 block text-xs font-normal text-[#718074]">
            Loading, unloading or market fees.
          </span>
        </label>

        <label className="text-sm font-medium">
          Starting location
          <input
            className={inputClass}
            value={origin}
            onChange={(event) => onOriginChange(event.target.value)}
            placeholder="latitude, longitude (or use GPS below)"
          />

          <button
            type="button"
            onClick={onGetCurrentLocation}
            className="mt-2 rounded-lg bg-[#EAF0E5] px-4 py-2 text-sm font-semibold text-[#245B3F]"
          >
            Use my current location
          </button>

          {locationStatus && (
            <span className="mt-2 block text-xs">{locationStatus}</span>
          )}
        </label>

        <label className="text-sm font-medium">
          Vehicle type
          <select
            className={inputClass}
            value={vehicle}
            onChange={(event) => {
              const selected = event.target.value;
              const defaults = {
                tractor: "5",
                pickup: "10",
                truck: "4",
              };
              onVehicleChange(selected, defaults[selected]);
            }}
          >
            <option value="tractor">Tractor</option>
            <option value="pickup">Pickup / small vehicle</option>
            <option value="truck">Truck</option>
          </select>
        </label>

        <label className="text-sm font-medium">
          Vehicle mileage (km per litre)
          <input
            className={inputClass}
            type="number"
            min="0.1"
            step="any"
            value={mileage}
            onChange={(event) => onMileageChange(event.target.value)}
            required
          />
        </label>

        <label className="text-sm font-medium">
          Diesel price (₹ per litre)
          <input
            className={inputClass}
            type="number"
            min="0"
            step="any"
            value={dieselPrice}
            onChange={(event) => onDieselPriceChange(event.target.value)}
            required
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="mt-7 w-full rounded-xl bg-[#245B3F] px-6 py-4 font-semibold text-white transition hover:bg-[#19442D] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {status === "loading"
          ? "Searching mandi prices..."
          : "Find and compare mandis →"}
      </button>
    </form>
  );
}
