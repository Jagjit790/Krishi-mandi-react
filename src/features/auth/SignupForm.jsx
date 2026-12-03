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
  const { registerFarmer, loginWithToken } = useAuth();

  // Form State matching Next.js: Name, State, District, PIN code, Village, Block
  const [formData, setFormData] = useState({
    name: "",
    state: "Punjab",
    district: "Ludhiana",
    pincode: "",
    village: "",
    block: "",
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [generatedFarmer, setGeneratedFarmer] = useState(null);
  const [generatedToken, setGeneratedToken] = useState("");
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
    if (submitError) {
      setSubmitError("");
    }
  };

  const handleCopyId = () => {
    if (generatedFarmer?.krishiId) {
      navigator.clipboard?.writeText(generatedFarmer.krishiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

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
    setSubmitting(true);

    try {
      const { farmer, token } = await registerFarmer(parsed.data);
      setGeneratedFarmer(farmer);
      setGeneratedToken(token);

      // Alert generated Krishi ID matching Next.js Signup flow
      setTimeout(() => {
        window.alert(
          `🌾 Registration Successful!\n\nNamaste ${farmer.name}!\nYour Krishi ID has been generated:\n\n👉  ${farmer.krishiId}  👈\n\nPlease save this Krishi ID. You will use it to log in with your dummy OTP.`
        );
      }, 100);
    } catch (err) {
      setSubmitError(
        err.message || "Failed to complete registration. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleProceedToLogin = () => {
    if (generatedFarmer?.krishiId) {
      navigate(`/login?krishiId=${encodeURIComponent(generatedFarmer.krishiId)}`);
    } else {
      navigate("/login");
    }
  };

  const handleDirectDashboard = () => {
    if (generatedFarmer) {
      loginWithToken(generatedFarmer, generatedToken);
      navigate("/profile");
    }
  };

  if (generatedFarmer) {
    return (
      <div className="w-full max-w-2xl rounded-3xl border border-[#DCE4D6] bg-white p-7 text-center shadow-xl sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E3EBDD] text-3xl text-[#245B3F] shadow-inner">
          ✨
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#56815D]">
          Registration Complete
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#203B2B] sm:text-3xl">
          Krishi ID Generated Successfully!
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#607064]">
          Namaste <strong className="text-[#203B2B]">{generatedFarmer.name}</strong>, your farmer profile has been registered in the database.
        </p>

        <div className="my-6 rounded-2xl border-2 border-[#A9C5A0] bg-[#F5F9F2] p-5 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#56815D]">
            Your Official Krishi ID
          </p>
          <div className="mt-2 flex items-center justify-center gap-3">
            <span className="font-mono text-3xl font-extrabold tracking-wider text-[#245B3F]">
              {generatedFarmer.krishiId}
            </span>
            <button
              type="button"
              onClick={handleCopyId}
              className="rounded-xl border border-[#C8D6BF] bg-white px-3 py-1.5 text-xs font-semibold text-[#245B3F] shadow-sm transition hover:bg-[#E3EBDD]"
            >
              {copied ? "✓ Copied!" : "📋 Copy ID"}
            </button>
          </div>
          <p className="mt-2 text-xs text-[#607064]">
            Keep this ID safe. You will use this Krishi ID to log in with an OTP.
          </p>
        </div>

        {/* Summary of Farmer Details (matching Next.js) */}
        <div className="space-y-1.5 rounded-2xl border border-[#E0E6DA] bg-[#F9F8F2] p-4 text-left text-xs text-[#607064]">
          <p>
            <span className="font-semibold text-[#203B2B]">Farmer Name:</span>{" "}
            {generatedFarmer.name}
          </p>
          <p>
            <span className="font-semibold text-[#203B2B]">State:</span>{" "}
            {generatedFarmer.state}
          </p>
          <p>
            <span className="font-semibold text-[#203B2B]">District:</span>{" "}
            {generatedFarmer.district}
          </p>
          <p>
            <span className="font-semibold text-[#203B2B]">Block / Tehsil:</span>{" "}
            {generatedFarmer.block}
          </p>
          <p>
            <span className="font-semibold text-[#203B2B]">Village:</span>{" "}
            {generatedFarmer.village}
          </p>
          <p>
            <span className="font-semibold text-[#203B2B]">PIN Code:</span>{" "}
            {generatedFarmer.pincode}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleProceedToLogin}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#245B3F] px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-[#19442D]"
          >
            <span>Proceed to Login with OTP</span>
            <span>→</span>
          </button>
          <button
            type="button"
            onClick={handleDirectDashboard}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#C8D6BF] bg-white px-6 py-3 font-semibold text-[#203B2B] transition hover:bg-[#F5F1E6]"
          >
            <span>Go to Dashboard</span>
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
          Farmer Registration
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Create Farmer Profile
        </h1>
        <p className="mt-2 text-sm text-[#607064]">
          Enter your agricultural details below. Your unique Krishi ID will be automatically generated upon submission.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p className="font-semibold">⚠️ Could not register</p>
          <p className="mt-1">{submitError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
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
          disabled={submitting}
          className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#245B3F] px-6 py-3.5 font-semibold text-white shadow-md transition hover:bg-[#19442D] disabled:cursor-wait disabled:opacity-60"
        >
          {submitting
            ? "Generating Krishi ID..."
            : "Submit & Generate Krishi ID ↗"}
        </button>
      </form>

      <div className="mt-7 border-t border-[#E0E6DA] pt-5 text-center">
        <p className="text-sm text-[#607064]">
          Already have a Krishi ID?{" "}
          <Link to="/login" className="font-semibold text-[#245B3F] hover:underline">
            Log in with OTP
          </Link>
        </p>
      </div>
    </div>
  );
}
