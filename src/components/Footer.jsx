import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-[#DCE3D6] bg-[#F5F1E6] px-6 py-7 lg:px-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-[#607064] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-[#245B3F]">🌾 Krishi Saathi</p>
          <p className="mt-1 text-xs text-[#718074]">
            Krishi Saathi (React + Vite) • Live mandi prices via data.gov.in • Demo Auth &amp; Your Crops in React state.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-medium text-[#203B2B]">
          <Link to="/mandi-prices" className="hover:text-[#245B3F] hover:underline">
            Mandi Prices
          </Link>
          <Link to="/crop-suggestions" className="hover:text-[#245B3F] hover:underline">
            Crop Suggestions
          </Link>
          <Link to="/smart-mandi-finder" className="hover:text-[#245B3F] hover:underline">
            Smart Finder
          </Link>
          <Link to="/your-crops" className="hover:text-[#245B3F] hover:underline">
            Your Crops
          </Link>
        </div>
      </div>
    </footer>
  );
}
