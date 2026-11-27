import { useMemo, useState } from "react";
import { useSmartMandiFinder } from "../hooks/useSmartMandiFinder";
import { calculateSmartMandiResults } from "../utils/mandiCalculations";
import { detectNearestPunjabDistrict } from "../utils/locationHelper";
import HarvestInputForm from "../features/smart-mandi/HarvestInputForm";
import MandiProfitCards from "../features/smart-mandi/MandiProfitCards";
import MandiProfitTable from "../features/smart-mandi/MandiProfitTable";

export default function SmartMandiFinderPage() {
  const [crop, setCrop] = useState("");
  const [district, setDistrict] = useState("Hoshiarpur");
  const [quantity, setQuantity] = useState("20");
  const [cultivationCost, setCultivationCost] = useState("25000");
  const [sellingExpenses, setSellingExpenses] = useState("1000");

  // Farmer location
  const [origin, setOrigin] = useState("");
  const [originCoordinates, setOriginCoordinates] = useState("");
  const [locationStatus, setLocationStatus] = useState("");

  // Vehicle and fuel details
  const [vehicle, setVehicle] = useState("tractor");
  const [mileage, setMileage] = useState("5");
  const [dieselPrice, setDieselPrice] = useState("90");

  // Manual transport overrides
  const [transportCosts, setTransportCosts] = useState({});

  const {
    records,
    routeDetails,
    routeErrors,
    status,
    message,
    setStatus,
    setMessage,
    searchMandis,
  } = useSmartMandiFinder();

  function updateTransportCost(marketName, value) {
    setTransportCosts((previous) => ({
      ...previous,
      [marketName]: value,
    }));
  }

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationStatus(
        "GPS is not supported. Use a browser with location support or enter latitude, longitude manually."
      );
      return;
    }

    setLocationStatus("Detecting your location...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordinates = `${position.coords.latitude}, ${position.coords.longitude}`;
        setOriginCoordinates(coordinates);
        setOrigin(coordinates);

        const nearDistrict = detectNearestPunjabDistrict(
          position.coords.latitude,
          position.coords.longitude
        );

        setLocationStatus(
          nearDistrict
            ? `GPS detected near ${nearDistrict}, Punjab (${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}).`
            : `GPS detected (${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}).`
        );
      },
      (error) => {
        const messages = {
          1: "Location permission denied. Allow location access in your browser.",
          2: "Your location is unavailable. Check your device location settings.",
          3: "GPS request timed out. Try again.",
        };

        setLocationStatus(
          messages[error.code] ||
            "Unable to access GPS. Enter latitude, longitude manually."
        );
      },
      {
        enableHighAccuracy: false,
        timeout: 20000,
        maximumAge: 60000,
      }
    );
  }

  function handleSearch(event) {
    event.preventDefault();

    if (!crop.trim()) {
      setMessage("Please enter the name of your crop.");
      setStatus("error");
      return;
    }

    if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
      setMessage("Enter a valid harvest quantity greater than zero.");
      setStatus("error");
      return;
    }

    if (
      !Number.isFinite(Number(cultivationCost)) ||
      !Number.isFinite(Number(sellingExpenses)) ||
      Number(cultivationCost) < 0 ||
      Number(sellingExpenses) < 0
    ) {
      setMessage("Enter valid, non-negative expense amounts.");
      setStatus("error");
      return;
    }

    if (
      !Number.isFinite(Number(mileage)) ||
      Number(mileage) <= 0 ||
      !Number.isFinite(Number(dieselPrice)) ||
      Number(dieselPrice) < 0
    ) {
      setMessage("Enter valid vehicle mileage and diesel price.");
      setStatus("error");
      return;
    }

    setTransportCosts({});
    searchMandis({
      crop,
      district,
      origin,
      originCoordinates,
    });
  }

  const results = useMemo(() => {
    return calculateSmartMandiResults({
      records,
      quantity,
      cultivationCost,
      sellingExpenses,
      mileage,
      dieselPrice,
      routeDetails,
      routeErrors,
      transportCosts,
    });
  }, [
    records,
    quantity,
    cultivationCost,
    sellingExpenses,
    transportCosts,
    routeDetails,
    routeErrors,
    mileage,
    dieselPrice,
  ]);

  const topTwo = results.slice(0, 2);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:px-12 lg:py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#56815D]">
        Your crops. Your market. Your choice.
      </p>

      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        Smart Mandi Finder
      </h1>

      <p className="mt-4 max-w-3xl leading-7 text-[#607064]">
        Compare government-reported crop prices and estimate your returns after
        cultivation, transport and selling expenses. Choose a mandi based on
        estimated profit, not just its price.
      </p>

      <HarvestInputForm
        crop={crop}
        onCropChange={setCrop}
        district={district}
        onDistrictChange={setDistrict}
        quantity={quantity}
        onQuantityChange={setQuantity}
        cultivationCost={cultivationCost}
        onCultivationCostChange={setCultivationCost}
        sellingExpenses={sellingExpenses}
        onSellingExpensesChange={setSellingExpenses}
        origin={origin}
        onOriginChange={(val) => {
          setOrigin(val);
          setOriginCoordinates("");
          setLocationStatus("");
        }}
        locationStatus={locationStatus}
        onGetCurrentLocation={getCurrentLocation}
        vehicle={vehicle}
        onVehicleChange={(selected, defaultMileage) => {
          setVehicle(selected);
          setMileage(defaultMileage);
        }}
        mileage={mileage}
        onMileageChange={setMileage}
        dieselPrice={dieselPrice}
        onDieselPriceChange={setDieselPrice}
        status={status}
        onSubmit={handleSearch}
      />

      {message && (
        <div
          role="status"
          className={`mt-5 rounded-xl border p-4 text-sm leading-6 ${
            status === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-[#DCE3D6] bg-white text-[#607064]"
          }`}
        >
          {message}
        </div>
      )}

      {status === "success" && (
        <section className="mt-10">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#56815D]">
            Market comparison
          </p>

          <h2 className="mt-2 text-3xl font-semibold">
            Estimated returns by mandi
          </h2>

          <p className="mt-3 leading-7 text-[#607064]">
            Mandis are ranked by estimated profit after transport costs. Road
            distances and travel times come from OSRM for mandis with verified
            coordinates.
          </p>

          <div className="mt-6 rounded-2xl border border-[#C8D6BF] bg-[#EAF0E5] p-5">
            <h3 className="font-semibold">How profit is calculated</h3>

            <p className="mt-2 text-sm leading-6 text-[#607064]">
              Profit = (quantity × modal price) − cultivation cost − transport
              cost − other selling expenses.
            </p>

            <p className="mt-2 text-sm leading-6 text-[#607064]">
              Round-trip fuel cost = (round-trip distance ÷ vehicle mileage) ×
              diesel price.
            </p>

            <p className="mt-2 text-xs leading-5 text-[#607064]">
              Fuel estimates exclude tolls, loading, vehicle hire and other
              costs unless you include them in a manual transport override.
              Mileage values are estimates and should be adjusted for your
              vehicle.
            </p>
          </div>

          <MandiProfitCards
            topTwo={topTwo}
            cultivationCost={cultivationCost}
            sellingExpenses={sellingExpenses}
            transportCosts={transportCosts}
            onTransportCostChange={updateTransportCost}
          />

          <MandiProfitTable
            results={results}
            transportCosts={transportCosts}
            onTransportCostChange={updateTransportCost}
          />

          <p className="mt-6 text-xs leading-5 text-[#718074]">
            Source: data.gov.in via Cloudflare Worker. Government prices are
            indicative and may vary by crop variety and quality. Route data
            depends on verified mandi coordinates and OSRM. Estimated profits are
            not guaranteed sale returns.
          </p>
        </section>
      )}

      {status === "empty" && (
        <div className="mt-5 rounded-xl border border-[#DCE3D6] bg-white p-4 text-sm text-[#607064]">
          Try another crop or district. The API may not have matching market
          records for your search.
        </div>
      )}
    </div>
  );
}
