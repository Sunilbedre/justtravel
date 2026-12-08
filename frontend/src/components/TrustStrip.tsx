import React from "react";

const BLUE = "#0E6397";
const GOLD = "#F4B544";

const ICON_PROPS = {
  viewBox: "0 0 48 48",
  fill: "none",
  strokeWidth: 3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "w-11 h-11",
  "aria-hidden": true,
};

const CalendarIcon = (
  <svg {...ICON_PROPS}>
    <path d="M7 15a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v3H7z" fill={BLUE} />
    <path d="M26 40H11a4 4 0 0 1-4-4V15a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v12" stroke={BLUE} />
    <path d="M16 6v8M30 6v8" stroke={GOLD} />
    <path d="m30 36 4 4 8-9" stroke={GOLD} />
  </svg>
);

const MountainIcon = (
  <svg {...ICON_PROPS}>
    <path d="m3 41 11-15 7 9 4-6 3 4 5-5 12 13z" fill={BLUE} stroke={BLUE} />
    <path d="M13 41 25 19l11 22" stroke={BLUE} />
    <path d="M25 20V6" stroke={BLUE} />
    <path d="M26 7h12l-3 4.500L38 16H26z" fill={GOLD} />
  </svg>
);

const CoinsIcon = (
  <svg {...ICON_PROPS}>
    <ellipse cx="33" cy="11" rx="9" ry="4" stroke={BLUE} />
    <path d="M24 11v22c0 2.200 4 4 9 4s9-1.800 9-4V11M24 18c0 2.200 4 4 9 4s9-1.800 9-4" stroke={BLUE} />
    <path d="M24 25c0 2.200 4 4 9 4s9-1.800 9-4" stroke={GOLD} />
    <path d="M6 28v9c0 2.200 4.500 4 10 4s10-1.800 10-4v-9" fill="#fff" stroke={BLUE} />
    <path d="M6 33c0 2.200 4.500 4 10 4s10-1.800 10-4" stroke={GOLD} />
    <ellipse cx="16" cy="28" rx="10" ry="4" fill="#fff" stroke={GOLD} />
  </svg>
);

const HeadsetIcon = (
  <svg {...ICON_PROPS}>
    <path d="M9 27v-5a15 15 0 0 1 30 0v5" stroke={BLUE} />
    <rect x="6" y="25" width="9" height="13" rx="4" fill={BLUE} stroke={BLUE} />
    <rect x="33" y="25" width="9" height="13" rx="4" fill={GOLD} stroke={BLUE} />
    <path d="M38 38c0 4-4 5-11 5" stroke={BLUE} />
    <circle cx="24" cy="43" r="3" fill={BLUE} />
  </svg>
);

const BENEFITS = [
  {
    icon: CalendarIcon,
    title: ["Personalised", "Holidays"],
    desc: "Itineraries crafted around your interests, style and budget.",
  },
  {
    icon: MountainIcon,
    title: ["Handpicked", "Experiences"],
    desc: "Carefully selected stays, activities and destinations.",
  },
  {
    icon: CoinsIcon,
    title: ["Transparent", "Pricing"],
    desc: "Clear package details and honest recommendations.",
  },
  {
    icon: HeadsetIcon,
    title: ["Dedicated", "Travel Experts"],
    desc: "Personal assistance before, during and after your journey.",
  },
];

export default function TrustStrip() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#EEF7FD]">
      {/* Soft mountain silhouettes along the bottom */}
      <svg
        viewBox="0 0 1200 90"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 w-full h-[90px] pointer-events-none"
        aria-hidden="true"
      >
        <path
          d="M0 40 60 22l50 26 60 14 90-12 80 20 90-6 70 16 110-30 90 22 90 8 90-22 80-14 80 24 70 6 90-30 100 18v48H0z"
          fill="#DDEEFB"
        />
        <path
          d="M0 72 90 52l110 22 120-10 130 18 150-20 140 22 150-16 130 12 90-18 90 8v20H0z"
          fill="#D3E8F9"
          opacity="0.7"
        />
      </svg>

      <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-8 px-5 py-8 lg:px-4 lg:py-10">
        {BENEFITS.map((b, i) => (
          <div
            key={b.title.join(" ")}
            className={`flex items-start gap-4 lg:px-4 xl:px-6 ${i > 0 ? "lg:border-l lg:border-[#C3DDEF]" : ""}`}
          >
            <div className="w-16 h-16 rounded-2xl bg-[#DCEEFB] flex items-center justify-center shrink-0">
              {b.icon}
            </div>
            <div>
              <h3 className="text-[19px] font-extrabold leading-tight text-[#08233F] mb-2.5">
                {b.title[0]}
                <br />
                {b.title[1]}
              </h3>
              <p className="text-[14px] leading-relaxed text-[#1E3A56]">{b.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
