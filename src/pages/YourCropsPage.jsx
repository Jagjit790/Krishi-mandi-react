import { useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useTrackedCrops } from "../hooks/useTrackedCrops";
import InfoBanner from "../components/InfoBanner";
import EmptyState from "../components/EmptyState";
import TrackCropForm from "../features/your-crops/TrackCropForm";
import TrackedCropCard from "../features/your-crops/TrackedCropCard";

export default function YourCropsPage() {
  const { currentUser } = useAuth();
  const {
    trackedCrops,
    cropsLoading,
    cropsError,
    addTrackedCrop,
    deleteTrackedCrop,
    refreshTrackedCrop,
  } = useTrackedCrops();

  const [searchQuery, setSearchQuery] = useState("");
  const [refreshingId, setRefreshingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "info", message: "" });

  const showFeedback = (message, type = "info") => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: "info", message: "" }), 4000);
  };

  const handleAddCrop = async (data) => {
    const res = await addTrackedCrop(data);
    if (res.added) {
      showFeedback(res.message, "info");
    }
    return res;
  };

  const handleDeleteCrop = async (id, cropName) => {
    try {
      await deleteTrackedCrop(id);
      showFeedback(`Removed ${cropName} from Your Crops.`, "info");
    } catch (err) {
      showFeedback(
        err.message || `Could not remove ${cropName}.`,
        "error"
      );
    }
  };

  const handleRefreshCrop = async (id, cropName) => {
    setRefreshingId(id);
    try {
      await refreshTrackedCrop(id);
      showFeedback(`Updated live data.gov.in prices for ${cropName}.`, "info");
    } catch (err) {
      showFeedback(
        err.message || `Could not refresh live prices for ${cropName}.`,
        "error"
      );
    } finally {
      setRefreshingId(null);
    }
  };

  const filteredCrops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return trackedCrops;

    return trackedCrops.filter(
      (item) =>
        item.crop.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        item.market.toLowerCase().includes(q)
    );
  }, [trackedCrops, searchQuery]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-12">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCE4D6] pb-6 md:flex-row md:items-end">
        <div>
          
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold tracking-tight sm:text-4xl">
            <span>Your Crops</span>
            <span>🌾</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#607064]">
            Add crops to monitor live government mandi prices fetched via the
            Cloudflare Worker, refresh rates, or manage your saved crops in MongoDB.
          </p>
        </div>

        {currentUser && (
          <div className="self-start rounded-2xl border border-[#C8D6BF] bg-[#F5F9F2] px-4 py-2.5 text-xs text-[#203B2B] md:self-auto">
            <span className="text-[#607064]">Farmer:</span>{" "}
            <strong>{currentUser.name}</strong>{" "}
            <span className="rounded bg-[#E8F0E4] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#245B3F]">
              {currentUser.krishiId}
            </span>
          </div>
        )}
      </div>

      {!currentUser && (
        <InfoBanner
          title="Guest Watchlist Mode"
          description="You are currently viewing the guest watchlist. Log in with your Krishi ID to store tracked crops privately"
        />
      )}

      {cropsError && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {cropsError}
        </div>
      )}

      {feedback.message && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mt-5 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-[#A9C5A0] bg-[#EAF2E6] text-[#203B2B]"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <TrackCropForm
        defaultDistrict={currentUser?.district || "Ludhiana"}
        onAddCrop={handleAddCrop}
      />

      {trackedCrops.length > 0 && (
        <div className="mt-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-xl font-bold text-[#203B2B]">
            Tracked Crops ({filteredCrops.length})
          </h2>

          <div className="relative w-full max-w-xs">
            <input
              type="text"
              aria-label="Filter your saved crops"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter saved crops..."
              className="w-full rounded-xl border border-[#DCE4D6] bg-white px-4 py-2 text-xs text-[#203B2B] outline-none focus:border-[#245B3F]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-2 text-xs text-[#89948A] hover:text-[#203B2B]"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      )}

      <div className="mt-6">
        {cropsLoading ? (
          <div className="rounded-2xl border border-[#DCE4D6] bg-white p-8 text-center text-sm text-[#607064]">
            Loading your saved crops...
          </div>
        ) : trackedCrops.length === 0 ? (
          <EmptyState
            icon="🌱"
            title="No crops tracked yet"
            description="Search any crop in Mandi Prices to save it automatically, or select a district and crop above to track live data.gov.in prices."
          />
        ) : filteredCrops.length === 0 ? (
          <EmptyState
            icon="🔍"
            title={`No saved crops match "${searchQuery}"`}
            description="Clear the filter box to see all your tracked crops."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredCrops.map((item) => (
              <TrackedCropCard
                key={item.id}
                item={item}
                onDelete={handleDeleteCrop}
                onRefresh={handleRefreshCrop}
                isRefreshing={refreshingId === item.id}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
