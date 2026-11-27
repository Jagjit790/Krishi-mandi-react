import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Navbar() {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }) =>
    `transition hover:text-[#56815D] ${
      isActive ? "font-bold text-[#245B3F] underline underline-offset-4" : ""
    }`;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE4D6] bg-[#F5F1E6]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 lg:px-12">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#245B3F] text-xl text-white shadow-sm">
            🌾
          </span>
          <span className="text-xl font-bold tracking-tight text-[#203B2B]">
            Krishi Saathi
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 text-sm font-medium text-[#203B2B] md:flex"
        >
          <NavLink to="/mandi-prices" className={navLinkClass}>
            Mandi Prices
          </NavLink>
          <NavLink to="/your-crops" className={navLinkClass}>
            Your Crops
          </NavLink>
          <NavLink to="/crop-suggestions" className={navLinkClass}>
            Crop Suggestions
          </NavLink>
          <NavLink to="/smart-mandi-finder" className={navLinkClass}>
            Smart Finder
          </NavLink>
          {isAuthenticated && (
            <NavLink
              to="/profile"
              className="flex items-center gap-1.5 rounded-full border border-[#A9C5A0] bg-[#E8F0E4] px-3.5 py-1.5 text-xs font-bold text-[#245B3F] transition hover:bg-[#D9E6D4]"
            >
              <span>👤</span>
              <span>Profile</span>
            </NavLink>
          )}
        </nav>

        {/* Auth Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isAuthenticated && currentUser ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-full border border-[#245B3F] bg-[#E8F0E4] px-3.5 py-1.5 text-xs font-bold text-[#245B3F] shadow-sm transition hover:bg-[#D9E6D4] sm:text-sm"
                title="View farmer profile"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#245B3F] text-xs font-bold text-white">
                  {currentUser.name ? currentUser.name[0].toUpperCase() : "F"}
                </span>
                <span className="hidden sm:inline">{currentUser.name.split(" ")[0]}</span>
                <span className="rounded-md bg-white/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#203B2B]">
                  {currentUser.krishiId}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-full border border-[#E0C5BF] bg-[#FDF4F2] px-3.5 py-1.5 text-xs font-bold text-[#8B3A2B] shadow-sm transition hover:border-[#D6AFA7] hover:bg-[#F9E2DD] sm:text-sm"
              >
                <span>Log Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/login"
                className="rounded-full border border-[#C8D6BF] bg-white/70 px-4 py-2 text-xs font-semibold text-[#203B2B] transition hover:bg-white sm:text-sm"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-full bg-[#245B3F] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#19442D] sm:text-sm"
              >
                Sign Up ↗
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Sub-Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-[#DCE4D6] bg-[#F5F1E6] px-2 py-2 text-xs font-semibold text-[#203B2B] md:hidden"
      >
        <NavLink to="/mandi-prices" className={navLinkClass}>
          Prices
        </NavLink>
        <NavLink to="/your-crops" className={navLinkClass}>
          Your Crops
        </NavLink>
        <NavLink to="/crop-suggestions" className={navLinkClass}>
          Crops
        </NavLink>
        <NavLink to="/smart-mandi-finder" className={navLinkClass}>
          Smart Finder
        </NavLink>
        {isAuthenticated ? (
          <NavLink to="/profile" className={navLinkClass}>
            Profile
          </NavLink>
        ) : (
          <NavLink to="/login" className={navLinkClass}>
            Login
          </NavLink>
        )}
      </nav>
    </header>
  );
}
