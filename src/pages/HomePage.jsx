import { Link } from "react-router-dom";
import FarmerWelcomeBanner from "../components/FarmerWelcomeBanner";

const featureCards = [
  {
    number: "01",
    title: "Check Mandi Prices",
    description:
      "Search, filter, and compare government-reported crop prices across Punjab mandis via data.gov.in.",
    to: "/mandi-prices",
    icon: "₹",
  },
  {
    number: "02",
    title: "Find Suitable Crops",
    description:
      "Get rule-based crop recommendations tailored to your district, soil type, season, and water supply.",
    to: "/crop-suggestions",
    icon: "🌱",
  },
  {
    number: "03",
    title: "Smart Mandi Finder",
    description:
      "Combine live mandi prices with transport estimates and user expenses to rank estimated net profit.",
    to: "/smart-mandi-finder",
    icon: "📊",
  },
  {
    number: "04",
    title: "Track Your Crops",
    description:
      "Maintain your personal watchlist of crops and districts with instant add, search, and remove actions.",
    to: "/your-crops",
    icon: "🌾",
  },
];

const workflowSteps = [
  {
    number: "01",
    title: "Enter your farm details",
    description:
      "Choose your Punjab district, crop, soil type, and season using simple guided forms.",
  },
  {
    number: "02",
    title: "Explore local market insights",
    description:
      "Review government-reported modal prices, date trends, and crop suitability scores in one place.",
  },
  {
    number: "03",
    title: "Plan smarter selling decisions",
    description:
      "Compare estimated net returns across mandis after factoring in transport and farm expenses.",
  },
];

export default function HomePage() {
  return (
    <div className="overflow-x-clip">
      {/* Hero Section */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-16 pt-10 lg:grid-cols-2 lg:px-12 lg:pb-20 lg:pt-14">
        <div>
          <FarmerWelcomeBanner />

          <h1 className="max-w-xl text-5xl font-semibold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
            Grow better.
            <br />
            <span className="text-amber-500">Earn smarter.</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-[#607064]">
            Find the right crops for your land, check sample mandi prices, and
            compare estimated returns before deciding where to sell.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#features"
              className="rounded-full bg-[#245B3F] px-7 py-4 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#19442D] hover:shadow-lg"
            >
              Explore your options ↗
            </a>
            <a
              href="#how-it-works"
              className="rounded-full border border-[#C8D6BF] px-7 py-4 font-semibold transition hover:bg-white"
            >
              How it works
            </a>
          </div>

          <p className="mt-8 text-sm text-[#718074]">
            Designed around farmers • Academic React JS Version (INT252)
          </p>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 rounded-[2rem] bg-[#DCE6D4] blur-2xl" />

          <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-[#DCE6D4] p-3 shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=85"
              alt="Green agricultural fields stretching across the countryside"
              className="h-[340px] w-full rounded-[1.5rem] object-cover sm:h-[430px]"
            />

            <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/60 bg-[#F5F1E6]/95 p-5 shadow-lg backdrop-blur">
              <p className="text-sm text-[#607064]">Better farming starts with</p>
              <p className="mt-1 text-xl font-semibold text-[#203B2B]">
                The right information.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section
        id="features"
        className="scroll-mt-16 bg-white/60 px-6 py-16 lg:px-12 lg:py-20"
      >
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#56815D]">
            Your farming companion
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            What would you like to do today?
          </h2>
          <p className="mt-4 max-w-2xl leading-7 text-[#607064]">
            Choose a module below to explore mandi prices, crop suggestions,
            net-profit estimates, or your saved crops watchlist.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {featureCards.map((card) => (
              <Link
                key={card.number}
                to={card.to}
                className="group block h-full rounded-3xl border border-[#E0E6DA] bg-[#F9F8F2] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#A9C5A0] hover:shadow-xl sm:p-9"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3EBDD] text-2xl transition duration-300 group-hover:scale-110">
                    {card.icon}
                  </span>
                  <span className="text-sm font-semibold text-[#8A998A]">
                    {card.number}
                  </span>
                </div>

                <h3 className="mt-6 text-2xl font-semibold text-[#203B2B]">
                  {card.title}
                </h3>
                <p className="mt-3 max-w-md leading-7 text-[#607064]">
                  {card.description}
                </p>

                <span className="mt-6 inline-flex items-center gap-2 font-semibold text-[#245B3F]">
                  Get started
                  <span className="transition-transform duration-300 group-hover:translate-x-1.5">
                    →
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="scroll-mt-16 mx-auto max-w-7xl px-6 py-16 lg:px-12 lg:py-20"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#56815D]">
          Simple by design
        </p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold sm:text-4xl">
          Useful information. Clearer decisions.
        </h2>

        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {workflowSteps.map((step) => (
            <div key={step.number} className="border-t border-[#C8D6BF] pt-5">
              <span className="text-sm font-semibold text-[#56815D]">
                STEP {step.number}
              </span>
              <h3 className="mt-4 text-xl font-semibold text-[#203B2B]">
                {step.title}
              </h3>
              <p className="mt-3 leading-7 text-[#607064]">{step.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
