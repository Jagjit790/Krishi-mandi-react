export default function DemoBanner({ title, description }) {
  return (
    <div
      role="note"
      className="mt-5 flex items-start gap-3 rounded-2xl border border-[#C8D6BF] bg-[#EAF2E6] px-4 py-3 text-xs leading-5 text-[#203B2B] sm:text-sm"
    >
      <span className="mt-0.5 text-base" aria-hidden="true">
        ℹ️
      </span>
      <div>
        <span className="font-semibold text-[#245B3F]">{title}: </span>
        <span className="text-[#526653]">{description}</span>
      </div>
    </div>
  );
}
