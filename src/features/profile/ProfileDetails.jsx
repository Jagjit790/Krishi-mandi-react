import { useState } from "react";
import { Link } from "react-router-dom";

export default function ProfileDetails({ user, onStartEdit, onLogout }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (user?.krishiId) {
      navigator.clipboard?.writeText(user.krishiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const detailFields = [
    { label: "Farmer Full Name", value: user.name },
    { label: "Krishi ID", value: user.krishiId, mono: true },
    { label: "State", value: user.state },
    { label: "District", value: user.district },
    { label: "Block / Tehsil", value: user.block },
    { label: "Village Name", value: user.village },
    { label: "Postal PIN Code", value: user.pincode, mono: true },
    { label: "Gmail Address", value: user.gmail || "Not added" },
    {
      label: "WhatsApp Mobile",
      value: user.whatsapp ? `+91 ${user.whatsapp}` : "Not added",
      mono: Boolean(user.whatsapp),
    },
  ];

  return (
    <div className="rounded-3xl border border-[#DCE4D6] bg-white p-6 shadow-lg sm:p-10">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#E0E6DA] pb-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#245B3F] text-2xl font-bold text-white shadow-md">
            {user.name ? user.name[0].toUpperCase() : "K"}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#203B2B]">{user.name}</h2>
            <p className="text-sm text-[#607064]">
              📍 {user.village}, {user.district} ({user.state})
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#C8D6BF] bg-[#F5F9F2] p-4 text-center sm:text-right">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#56815D]">
            Krishi ID
          </p>
          <div className="mt-1 flex items-center justify-center gap-2 sm:justify-end">
            <span className="font-mono text-xl font-extrabold tracking-wider text-[#245B3F] sm:text-2xl">
              {user.krishiId}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg border border-[#C8D6BF] bg-white px-2.5 py-1 text-xs font-semibold text-[#245B3F] hover:bg-[#E3EBDD]"
            >
              {copied ? "✓ Copied" : "📋 Copy"}
            </button>
          </div>
        </div>
      </div>

      {/* Info Grid */}
      <div className="mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[#56815D]">
            Agricultural &amp; Contact Details
          </h3>
          <button
            type="button"
            onClick={onStartEdit}
            className="rounded-xl border border-[#245B3F] bg-[#E8F0E4] px-4 py-2 text-xs font-bold text-[#245B3F] transition hover:bg-[#D9E6D4]"
          >
            ✏️ Edit Profile
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {detailFields.map((field) => (
            <div
              key={field.label}
              className="rounded-2xl border border-[#E0E6DA] bg-[#F9F8F2] p-4"
            >
              <p className="text-xs text-[#718074]">{field.label}</p>
              <p
                className={`mt-1 break-all text-base font-semibold text-[#203B2B] ${
                  field.mono ? "font-mono" : ""
                }`}
              >
                {field.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Shortcuts */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E0E6DA] pt-6">
        <div className="flex flex-wrap gap-3">
          <Link
            to="/your-crops"
            className="rounded-xl border border-[#245B3F] bg-[#E8F0E4] px-4 py-2.5 text-xs font-bold text-[#245B3F] hover:bg-[#D9E6D4] sm:text-sm"
          >
            🌱 Your Tracked Crops ↗
          </Link>
          <Link
            to={`/mandi-prices?district=${encodeURIComponent(user.district)}`}
            className="rounded-xl bg-[#245B3F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#19442D] sm:text-sm"
          >
            Check Prices in {user.district} ↗
          </Link>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="text-xs font-semibold text-[#8B3A2B] hover:underline sm:text-sm"
        >
          Log Out of Session
        </button>
      </div>
    </div>
  );
}
