import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-6 py-20 text-center">
      <span className="text-5xl">🌾</span>
      <h1 className="mt-4 text-3xl font-bold text-[#203B2B]">Page Not Found</h1>
      <p className="mt-2 text-sm text-[#607064]">
        The route you visited does not exist in Krishi Saathi.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-full bg-[#245B3F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#19442D]"
      >
        ← Return to Home
      </Link>
    </section>
  );
}
