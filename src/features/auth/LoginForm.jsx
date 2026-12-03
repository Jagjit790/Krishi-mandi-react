import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import FormField from "../../components/FormField";

export default function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { requestOtp, verifyOtpAndLogin } = useAuth();

  const [krishiId, setKrishiId] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1); // 1 = Enter Krishi ID, 2 = Enter OTP
  const [alertedOtp, setAlertedOtp] = useState(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const queryId = searchParams.get("krishiId");
    if (queryId) {
      setKrishiId(queryId.toUpperCase());
    }
  }, [searchParams]);

  const redirectedFromProfile = Boolean(location.state?.redirectedFromProfile);

  // Request dummy OTP from MongoDB backend (only if Krishi ID exists)
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError("");

    const cleanId = krishiId.trim().toUpperCase();
    if (!cleanId) {
      setError("Please enter your Krishi ID.");
      return;
    }

    setSendingOtp(true);
    try {
      const data = await requestOtp(cleanId);
      setAlertedOtp(data.otp);
      setOtp("");
      setStep(2);

      // Alert dummy OTP matching Next.js Login flow
      setTimeout(() => {
        window.alert(
          `🌾 Krishi Saathi Login Verification\n\nNamaste ${data.farmer?.name || ""}!\nYour Dummy Login OTP for Krishi ID "${cleanId}" is: ${data.otp}\n\nPlease enter this OTP on the screen to complete your login.`
        );
      }, 100);
    } catch (err) {
      setError(
        err.message ||
          `No farmer found with Krishi ID "${cleanId}". Please verify your ID or sign up first.`
      );
    } finally {
      setSendingOtp(false);
    }
  };

  // Verify OTP against MongoDB and issue JWT session
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");

    const cleanOtp = otp.trim();
    if (!cleanOtp) {
      setError("Please enter the 6-digit OTP alerted to you.");
      return;
    }

    setVerifyingOtp(true);
    try {
      const farmer = await verifyOtpAndLogin({
        krishiId: krishiId.trim().toUpperCase(),
        otp: cleanOtp,
      });

      window.alert(
        `🌾 Login Successful!\n\nWelcome back, ${farmer.name}!\nLogged in with Krishi ID: ${farmer.krishiId}`
      );

      navigate("/profile");
    } catch (err) {
      setError(err.message || "Invalid OTP. Please try again.");
    } finally {
      setVerifyingOtp(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#DCE4D6] bg-white p-7 shadow-xl sm:p-10">
      <div className="text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3EBDD] text-2xl text-[#245B3F]">
          🌾
        </span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#56815D]">
          Farmer Portal
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Log in to Krishi Saathi
        </h1>
        <p className="mt-2 text-sm text-[#607064]">
          Access mandi prices, crop intelligence, and customized local recommendations.
        </p>
      </div>

      {redirectedFromProfile && (
        <div
          role="status"
          className="mt-5 rounded-2xl border border-[#C8D6BF] bg-[#EAF2E6] p-3.5 text-xs text-[#203B2B]"
        >
          Please log in with your Krishi ID and OTP to view your Farmer Profile.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p className="font-semibold">⚠️ Notice</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {/* Alerted Dummy OTP banner matching Next.js */}
      {alertedOtp && (
        <div className="mt-6 rounded-2xl border border-[#C8D6BF] bg-[#F5F9F2] p-4 text-sm text-[#203B2B]">
          <div className="flex items-start justify-between">
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-[#245B3F]">
                <span>📲</span> Alerted Dummy OTP
              </p>
              <p className="mt-1 text-xs text-[#607064]">
                Use this alerted OTP to verify your login:
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOtp(alertedOtp)}
              className="rounded-lg bg-[#245B3F] px-2.5 py-1 text-xs font-medium text-white transition hover:bg-[#19442D]"
            >
              Auto-fill
            </button>
          </div>
          <div className="mt-2 flex items-center justify-center rounded-xl border border-[#DCE4D6] bg-white p-2.5 font-mono text-xl font-bold tracking-widest text-[#245B3F]">
            {alertedOtp}
          </div>
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleRequestOtp} className="mt-6 space-y-5">
          <FormField
            label="Krishi ID"
            htmlFor="login-krishi-id"
            required
            hint="Enter your unique registered farmer ID (e.g. KID-10293)"
          >
            <input
              id="login-krishi-id"
              type="text"
              required
              value={krishiId}
              onChange={(e) => setKrishiId(e.target.value.toUpperCase())}
              placeholder="e.g. KID-10293"
              className="min-h-12 w-full rounded-xl border border-[#DCE4D6] bg-[#F9F8F2] px-4 font-mono text-base font-medium uppercase text-[#203B2B] outline-none placeholder:text-[#89948A] focus:border-[#245B3F] focus:ring-2 focus:ring-[#A9C5A0]"
            />
          </FormField>

          <button
            type="submit"
            disabled={sendingOtp}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#245B3F] px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-[#19442D] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {sendingOtp ? (
              <span>Checking Krishi ID...</span>
            ) : (
              <>
                <span>Get Alerted Dummy OTP</span>
                <span>→</span>
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="mt-6 space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-otp"
                className="block text-sm font-semibold text-[#203B2B]"
              >
                Enter 6-Digit OTP <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setAlertedOtp(null);
                  setError("");
                }}
                className="text-xs font-medium text-[#56815D] hover:underline"
              >
                Change Krishi ID
              </button>
            </div>
            <p className="mt-0.5 mb-2 text-xs text-[#718074]">
              Check your browser alert or the banner above for the dummy OTP.
            </p>
            <input
              id="login-otp"
              type="text"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 6-digit OTP"
              className="min-h-12 w-full rounded-xl border border-[#DCE4D6] bg-[#F9F8F2] px-4 text-center font-mono text-xl tracking-widest text-[#203B2B] outline-none focus:border-[#245B3F] focus:ring-2 focus:ring-[#A9C5A0]"
            />
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="submit"
              disabled={verifyingOtp}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#245B3F] px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-[#19442D] disabled:opacity-60"
            >
              {verifyingOtp ? "Verifying OTP..." : "Verify & Log In →"}
            </button>

            <button
              type="button"
              onClick={handleRequestOtp}
              disabled={sendingOtp}
              className="w-full py-2 text-center text-xs font-medium text-[#56815D] hover:text-[#245B3F]"
            >
              Didn&apos;t get the alert? Resend Dummy OTP
            </button>
          </div>
        </form>
      )}

      <div className="mt-8 border-t border-[#E0E6DA] pt-6 text-center">
        <p className="text-sm text-[#607064]">
          Don&apos;t have a Krishi ID yet?{" "}
          <Link to="/signup" className="font-semibold text-[#245B3F] hover:underline">
            Sign up to create one
          </Link>
        </p>
      </div>
    </div>
  );
}
