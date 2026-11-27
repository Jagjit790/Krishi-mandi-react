import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function FarmerWelcomeBanner() {
  const { currentUser, isAuthenticated } = useAuth();

  if (!isAuthenticated || !currentUser) {
    return (
      <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#C8D6BF] bg-white/70 px-4 py-2 text-sm">
        <span className="h-2 w-2 rounded-full bg-[#56815D]" />
        Smarter decisions for better farming • Krishi Saathi
      </div>
    );
  }

  return (
    <div className="mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#A9C5A0] bg-[#EAF2E6] px-4 py-2.5 text-sm shadow-sm">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#245B3F] text-xs text-white">
        ✓
      </span>
      <span className="font-semibold text-[#203B2B]">
        Namaste, {currentUser.name}!
      </span>
      <span className="rounded-lg border border-[#C8D6BF] bg-white/80 px-2 py-0.5 font-mono text-xs font-bold text-[#245B3F]">
        {currentUser.krishiId}
      </span>
      <span className="hidden text-xs text-[#607064] sm:inline">
        📍 {currentUser.village}, {currentUser.district}
      </span>
      <Link
        to="/profile"
        className="ml-1 text-xs font-semibold text-[#245B3F] hover:underline"
      >
        View Profile →
      </Link>
    </div>
  );
}
