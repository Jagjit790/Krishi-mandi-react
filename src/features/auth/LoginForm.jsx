import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import FormField from "../../components/FormField";

function maskPhone(phone) {
  const digits = String(phone || "");
  if (digits.length < 4) return "+91 XXXXXXXXXX";
  return `+91 XXXXXX${digits.slice(-4)}`;
}

function maskEmail(email) {
  const [user, domain] = String(email || "").split("@");
  if (!user || !domain) return "farmer@gmail.com";
  return `${user.slice(0, 2)}***@${domain}`;
}

export default function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { farmers, findFarmerByKrishiId, loginFarmer } = useAuth();

  const [krishiId, setKrishiId] = useState("");
  const [channel, setChannel] = useState("whatsapp"); // "whatsapp" | "gmail"
  const [step, setStep] = useState(1);
  const [otpInput, setOtpInput] = useState("");
  const [demoOtp, setDemoOtp] = useState("");
  const [matchedFarmer, setMatchedFarmer] = useState(null);
  const [sentAt, setSentAt] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const queryId = searchParams.get("krishiId");
    if (queryId) {
      setKrishiId(queryId.toUpperCase());
    }
  }, [searchParams]);

  const redirectedFromProfile = Boolean(location.state?.redirectedFromProfile);

  const handleSendDemoOtp = (e) => {
    e.preventDefault();
    setError("");

    const farmer = findFarmerByKrishiId(krishiId);
    if (!farmer) {
      setError(
        `No farmer found with Krishi ID "${krishiId.trim().toUpperCase()}". Try a demo ID below or sign up first.`
      );
      return;
    }

    const generated = String(Math.floor(100000 + Math.random() * 900000));
    setMatchedFarmer(farmer);
    setDemoOtp(generated);
    setSentAt(
      new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    );
    setOtpInput("");
    setStep(2);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setError("");

    const cleanOtp = otpInput.trim();
    if (!cleanOtp) {
      setError("Please enter the 6-digit demo OTP shown in the preview card.");
      return;
    }

    if (cleanOtp !== demoOtp && cleanOtp !== "123456") {
      setError("Incorrect demo OTP. Use the code from the preview card or click Auto-fill.");
      return;
    }

    loginFarmer(matchedFarmer);
    navigate("/profile");
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#DCE4D6] bg-white p-7 shadow-xl sm:p-10">
      <div className="text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3EBDD] text-2xl text-[#245B3F]">
          🌾
        </span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#56815D]">
          Academic Demo Portal
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Log in to Krishi Saathi
        </h1>
        <p className="mt-2 text-sm text-[#607064]">
          Frontend-only demo using React state (no real authentication or external messaging).
        </p>
      </div>

      {redirectedFromProfile && (
        <div
          role="status"
          className="mt-5 rounded-2xl border border-[#C8D6BF] bg-[#EAF2E6] p-3.5 text-xs text-[#203B2B]"
        >
          Please log in with a demo Krishi ID to view or edit your Farmer Profile.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p className="font-semibold">Notice</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleSendDemoOtp} className="mt-6 space-y-5">
          <FormField
            label="Krishi ID"
            htmlFor="login-krishi-id"
            required
            hint="Select a demo farmer below or enter your newly registered ID."
          >
            <input
              id="login-krishi-id"
              type="text"
              required
              value={krishiId}
              onChange={(e) => setKrishiId(e.target.value.toUpperCase())}
              placeholder="e.g. KID-10293"
              className="min-h-12 w-full rounded-xl border border-[#DCE4D6] bg-[#F9F8F2] px-4 font-mono text-base font-medium uppercase text-[#203B2B] outline-none focus:border-[#245B3F] focus:ring-2 focus:ring-[#A9C5A0]"
            />
          </FormField>

          {/* Quick Demo IDs */}
          <div className="rounded-2xl border border-[#E0E6DA] bg-[#F9F8F2] p-3">
            <p className="text-xs font-semibold text-[#56815D]">
              Demo Farmer Accounts (click to fill):
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {farmers.slice(0, 4).map((f) => (
                <button
                  key={f.krishiId}
                  type="button"
                  onClick={() => {
                    setKrishiId(f.krishiId);
                    setError("");
                  }}
                  className="rounded-lg border border-[#C8D6BF] bg-white px-2.5 py-1 text-xs font-medium text-[#203B2B] transition hover:bg-[#EAF2E6]"
                >
                  <span className="font-mono font-bold text-[#245B3F]">{f.krishiId}</span>{" "}
                  ({f.name.split(" ")[0]})
                </button>
              ))}
            </div>
          </div>

          {/* Delivery Channel Selector: WhatsApp or Gmail */}
          <div>
            <p className="mb-2 block text-sm font-semibold text-[#203B2B]">
              Simulated OTP Delivery Channel
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setChannel("whatsapp")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                  channel === "whatsapp"
                    ? "border-[#245B3F] bg-[#EAF2E6] text-[#245B3F]"
                    : "border-[#DCE4D6] bg-white text-[#607064] hover:bg-[#F9F8F2]"
                }`}
              >
                <span>💬</span>
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => setChannel("gmail")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                  channel === "gmail"
                    ? "border-[#245B3F] bg-[#EAF2E6] text-[#245B3F]"
                    : "border-[#DCE4D6] bg-white text-[#607064] hover:bg-[#F9F8F2]"
                }`}
              >
                <span>📧</span>
                <span>Gmail</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#245B3F] px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-[#19442D]"
          >
            <span>
              Send Demo OTP via {channel === "whatsapp" ? "WhatsApp" : "Gmail"}
            </span>
            <span>→</span>
          </button>
        </form>
      ) : (
        <div className="mt-6 space-y-5">
          {/* Simulated WhatsApp or Gmail Message Preview Card */}
          {channel === "whatsapp" ? (
            <div className="overflow-hidden rounded-2xl border border-[#A9C5A0] bg-[#EFEAE2] shadow-sm">
              <div className="flex items-center justify-between bg-[#075E54] px-4 py-2.5 text-white">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-sm">
                    🌾
                  </span>
                  <div>
                    <p className="text-xs font-bold">Krishi Saathi (Demo)</p>
                    <p className="text-[10px] text-white/80">
                      To: {maskPhone(matchedFarmer?.whatsapp)}
                    </p>
                  </div>
                </div>
                <span className="rounded bg-white/20 px-2 py-0.5 text-[10px] font-semibold">
                  WhatsApp Preview
                </span>
              </div>

              <div className="p-4">
                <div className="rounded-xl rounded-tl-none bg-white p-3.5 text-xs leading-5 text-[#203B2B] shadow-sm">
                  <p>
                    Namaste <strong>{matchedFarmer?.name}</strong>,
                  </p>
                  <p className="mt-1">
                    Your Krishi Saathi demo login OTP for{" "}
                    <span className="font-mono font-bold">{matchedFarmer?.krishiId}</span> is:
                  </p>
                  <div className="my-2 flex items-center justify-between rounded-lg bg-[#EAF2E6] px-3 py-2">
                    <span className="font-mono text-xl font-extrabold tracking-widest text-[#245B3F]">
                      {demoOtp}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtpInput(demoOtp)}
                      className="rounded-lg bg-[#245B3F] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#19442D]"
                    >
                      Auto-fill
                    </button>
                  </div>
                  <p className="text-[10px] text-[#718074]">
                    Simulated preview at {sentAt} • No real WhatsApp message sent.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#DCE4D6] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#E0E6DA] bg-[#F9F8F2] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-base">📧</span>
                  <div>
                    <p className="text-xs font-bold text-[#203B2B]">
                      Krishi Saathi Demo OTP
                    </p>
                    <p className="text-[10px] text-[#607064]">
                      To: {maskEmail(matchedFarmer?.gmail)}
                    </p>
                  </div>
                </div>
                <span className="rounded bg-[#E8F0E4] px-2 py-0.5 text-[10px] font-semibold text-[#245B3F]">
                  Gmail Preview
                </span>
              </div>

              <div className="p-4 text-xs leading-5 text-[#203B2B]">
                <p>
                  Namaste <strong>{matchedFarmer?.name}</strong>,
                </p>
                <p className="mt-1 text-[#607064]">
                  Use this simulated one-time code to sign in to your academic demo account (
                  <span className="font-mono font-semibold text-[#203B2B]">
                    {matchedFarmer?.krishiId}
                  </span>
                  ):
                </p>
                <div className="my-3 flex items-center justify-between rounded-xl border border-[#C8D6BF] bg-[#F5F9F2] px-4 py-2.5">
                  <span className="font-mono text-2xl font-extrabold tracking-widest text-[#245B3F]">
                    {demoOtp}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOtpInput(demoOtp)}
                    className="rounded-lg bg-[#245B3F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#19442D]"
                  >
                    Auto-fill
                  </button>
                </div>
                <p className="text-[10px] text-[#718074]">
                  Simulated inbox preview at {sentAt} • No real email is sent.
                </p>
              </div>
            </div>
          )}

          {/* OTP Entry Form */}
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-otp"
                className="text-sm font-semibold text-[#203B2B]"
              >
                Enter 6-Digit Demo OTP
              </label>
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setDemoOtp("");
                  setError("");
                }}
                className="text-xs font-semibold text-[#56815D] hover:underline"
              >
                Change ID / Channel
              </button>
            </div>

            <input
              id="login-otp"
              type="text"
              maxLength={6}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              placeholder="Enter 6-digit OTP"
              className="min-h-12 w-full rounded-xl border border-[#DCE4D6] bg-[#F9F8F2] px-4 text-center font-mono text-xl tracking-widest text-[#203B2B] outline-none focus:border-[#245B3F] focus:ring-2 focus:ring-[#A9C5A0]"
            />

            <button
              type="submit"
              className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#245B3F] px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-[#19442D]"
            >
              Verify &amp; Log In →
            </button>
          </form>
        </div>
      )}

      <div className="mt-7 border-t border-[#E0E6DA] pt-5 text-center">
        <p className="text-sm text-[#607064]">
          Don&apos;t have a demo Krishi ID?{" "}
          <Link to="/signup" className="font-semibold text-[#245B3F] hover:underline">
            Sign up now
          </Link>
        </p>
      </div>
    </div>
  );
}
