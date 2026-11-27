import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { indianStates, punjabDistricts } from "../../data/districts";
import { farmerProfileSchema } from "../../utils/validationSchemas";
import FormField from "../../components/FormField";

const inputClass =
  "min-h-12 w-full rounded-xl border border-[#DCE4D6] bg-[#F9F8F2] px-4 text-sm text-[#203B2B] outline-none focus:border-[#245B3F] focus:ring-2 focus:ring-[#A9C5A0]";

export default function SignupForm() {
  const navigate = useNavigate();
  const { registerFarmer, loginFarmer } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    state: "Punjab",
    district: "Ludhiana",
    block: "",
    village: "",
    pincode: "",
    gmail: "",
    whatsapp: "",
  });

  const [errors, setErrors] = useState({});
  const [generatedFarmer, setGeneratedFarmer] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsed = farmerProfileSchema.safeParse(formData);

    if (!parsed.success) {
      const fieldErrors = {};
      parsed.error.errors.forEach((err) => {
        const key = err.path[0];
        if (!fieldErrors[key]) fieldErrors[key] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    const newFarmer = registerFarmer(parsed.data);
    setGeneratedFarmer(newFarmer);
  };

  const handleCopyId = () => {
    if (generatedFarmer?.krishiId) {
      navigator.clipboard?.writeText(generatedFarmer.krishiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (generatedFarmer) {
    return (
      <div className="w-full max-w-2xl rounded-3xl border border-[#DCE4D6] bg-white p-7 text-center shadow-xl sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E3EBDD] text-3xl text-[#245B3F]">
          ✨
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#56815D]">
          Demo Registration Complete
        </p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
          Krishi ID Generated Successfully!
        </h1>
        <p className="mt-2 text-sm text-[#607064]">
          Namaste <strong>{generatedFarmer.name}</strong>, your demo profile is stored in React state.
        </p>

        <div className="my-6 rounded-2xl border-2 border-[#A9C5A0] bg-[#F5F9F2] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#56815D]">
            Your Demo Krishi ID
          </p>
          <div className="mt-2 flex items-center justify-center gap-3">
            <span className="font-mono text-3xl font-extrabold tracking-wider text-[#245B3F]">
              {generatedFarmer.krishiId}
            </span>
            <button
              type="button"
              onClick={handleCopyId}
              className="rounded-xl border border-[#C8D6BF] bg-white px-3 py-1.5 text-xs font-semibold text-[#245B3F] hover:bg-[#E3EBDD]"
            >
              {copied ? "✓ Copied!" : "📋 Copy ID"}
            </button>
          </div>
          <p className="mt-2 text-xs text-[#607064]">
            Linked Demo Channels: {generatedFarmer.whatsapp} (WhatsApp) • {generatedFarmer.gmail}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              navigate(`/login?krishiId=${encodeURIComponent(generatedFarmer.krishiId)}`)
            }
            className="flex min-h-12 flex-1 items-center justify-center rounded-xl bg-[#245B3F] px-6 py-3 font-semibold text-white transition hover:bg-[#19442D]"
          >
            Proceed to Demo OTP Login →
          </button>
          <button
            type="button"
            onClick={() => {
              loginFarmer(generatedFarmer);
              navigate("/profile");
            }}
            className="flex min-h-12 flex-1 items-center justify-center rounded-xl border border-[#C8D6BF] bg-white px-6 py-3 font-semibold text-[#203B2B] transition hover:bg-[#F5F1E6]"
          >
            Open Profile Directly
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl rounded-3xl border border-[#DCE4D6] bg-white p-7 shadow-xl sm:p-10">
      <div className="text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3EBDD] text-2xl text-[#245B3F]">
          👨‍🌾
        </span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#56815D]">
          Demo Farmer Registration
        </p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
          Create Farmer Profile
        </h1>
        <p className="mt-2 text-sm text-[#607064]">
          Enter your details to generate a demo Krishi ID in React state. Validated with Zod.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <FormField
          label="Farmer's Full Name"
          htmlFor="su-name"
          required
          error={errors.name}
        >
          <input
            id="su-name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Gurpreet Singh"
            className={inputClass}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="State" htmlFor="su-state" required error={errors.state}>
            <select
              id="su-state"
              name="state"
              value={formData.state}
              onChange={(e) => {
                const nextState = e.target.value;
                setFormData((prev) => ({
                  ...prev,
                  state: nextState,
                  district: nextState === "Punjab" ? "Ludhiana" : "",
                }));
              }}
              className={inputClass}
            >
              {indianStates.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="District"
            htmlFor="su-district"
            required
            error={errors.district}
          >
            {formData.state === "Punjab" ? (
              <select
                id="su-district"
                name="district"
                value={formData.district}
                onChange={handleChange}
                className={inputClass}
              >
                {punjabDistricts.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="su-district"
                name="district"
                type="text"
                value={formData.district}
                onChange={handleChange}
                placeholder="Enter district name"
                className={inputClass}
              />
            )}
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Block / Tehsil"
            htmlFor="su-block"
            required
            error={errors.block}
          >
            <input
              id="su-block"
              name="block"
              type="text"
              value={formData.block}
              onChange={handleChange}
              placeholder="e.g. Jagraon"
              className={inputClass}
            />
          </FormField>

          <FormField
            label="Village Name"
            htmlFor="su-village"
            required
            error={errors.village}
          >
            <input
              id="su-village"
              name="village"
              type="text"
              value={formData.village}
              onChange={handleChange}
              placeholder="e.g. Baddowal"
              className={inputClass}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Gmail / Email Address"
            htmlFor="su-gmail"
            required
            hint="Used for simulated Gmail OTP preview"
            error={errors.gmail}
          >
            <input
              id="su-gmail"
              name="gmail"
              type="email"
              value={formData.gmail}
              onChange={handleChange}
              placeholder="e.g. farmer@gmail.com"
              className={inputClass}
            />
          </FormField>

          <FormField
            label="WhatsApp Mobile Number"
            htmlFor="su-whatsapp"
            required
            hint="10-digit Indian mobile number"
            error={errors.whatsapp}
          >
            <input
              id="su-whatsapp"
              name="whatsapp"
              type="tel"
              maxLength={10}
              value={formData.whatsapp}
              onChange={handleChange}
              placeholder="e.g. 9876543210"
              className={`${inputClass} font-mono`}
            />
          </FormField>
        </div>

        <FormField
          label="PIN Code (6 digits)"
          htmlFor="su-pincode"
          required
          error={errors.pincode}
        >
          <input
            id="su-pincode"
            name="pincode"
            type="text"
            maxLength={6}
            value={formData.pincode}
            onChange={handleChange}
            placeholder="e.g. 141001"
            className={`${inputClass} font-mono`}
          />
        </FormField>

        <button
          type="submit"
          className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#245B3F] px-6 py-3.5 font-semibold text-white shadow-md transition hover:bg-[#19442D]"
        >
          Submit &amp; Generate Demo Krishi ID ↗
        </button>
      </form>

      <div className="mt-7 border-t border-[#E0E6DA] pt-5 text-center">
        <p className="text-sm text-[#607064]">
          Already have a demo Krishi ID?{" "}
          <Link to="/login" className="font-semibold text-[#245B3F] hover:underline">
            Log in with Demo OTP
          </Link>
        </p>
      </div>
    </div>
  );
}
