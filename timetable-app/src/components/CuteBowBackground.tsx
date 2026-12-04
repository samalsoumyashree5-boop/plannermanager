"use client";

import React from "react";

function RibbonBow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left ribbon tail */}
      <path
        d="M56 42 C44 54, 34 65, 22 74 C28 63, 33 54, 42 42 Z"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Right ribbon tail */}
      <path
        d="M64 42 C76 54, 86 65, 98 74 C92 63, 87 54, 78 42 Z"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Left bow loop */}
      <path
        d="M54 38 C36 14, 10 14, 14 38 C17 53, 39 50, 54 41 Z"
        fill="currentColor"
        fillOpacity="0.34"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Inner crease left */}
      <path
        d="M51 39 C38 28, 26 30, 22 36"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Right bow loop */}
      <path
        d="M66 38 C84 14, 110 14, 106 38 C103 53, 81 50, 66 41 Z"
        fill="currentColor"
        fillOpacity="0.34"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Inner crease right */}
      <path
        d="M69 39 C82 28, 94 30, 98 36"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Center knot */}
      <rect
        x="52"
        y="32"
        width="16"
        height="14"
        rx="6"
        fill="currentColor"
        fillOpacity="0.55"
        stroke="currentColor"
        strokeWidth="2.2"
      />
    </svg>
  );
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
    </svg>
  );
}

export function CuteBowBackground() {
  return (
    <div
      className="no-print pointer-events-none fixed inset-0 overflow-hidden z-0 select-none"
      aria-hidden="true"
    >
      {/* Ambient rose / cotton-candy / berry-blush glows */}
      <div className="absolute -top-36 -left-28 w-[460px] h-[460px] rounded-full bg-pink-400/20 dark:bg-pink-500/15 blur-3xl" />
      <div className="absolute top-1/3 -right-36 w-[440px] h-[440px] rounded-full bg-rose-400/20 dark:bg-fuchsia-500/12 blur-3xl" />
      <div className="absolute -bottom-32 left-1/3 w-[380px] h-[380px] rounded-full bg-fuchsia-300/15 dark:bg-rose-500/10 blur-3xl" />

      {/* Cute floating ribbon bows */}
      <RibbonBow className="absolute top-[7%] left-[3%] w-24 h-16 -rotate-12 text-pink-400/35 dark:text-pink-300/15" />
      <RibbonBow className="absolute top-[12%] right-[5%] w-28 h-20 rotate-12 text-rose-400/35 dark:text-rose-300/15" />
      <RibbonBow className="absolute top-[42%] left-[1.5%] w-20 h-14 rotate-6 text-fuchsia-400/30 dark:text-pink-400/12" />
      <RibbonBow className="absolute top-[52%] right-[3%] w-24 h-16 -rotate-12 text-pink-400/35 dark:text-rose-300/14" />
      <RibbonBow className="absolute bottom-[9%] left-[10%] w-28 h-20 rotate-12 text-rose-400/30 dark:text-pink-300/14" />
      <RibbonBow className="absolute bottom-[6%] right-[12%] w-20 h-14 -rotate-6 text-pink-500/30 dark:text-fuchsia-300/14" />
      <RibbonBow className="hidden xl:block absolute top-[26%] left-[47%] w-16 h-11 rotate-6 text-pink-400/20 dark:text-pink-300/10" />

      {/* Tiny dreamy sparkles */}
      <Sparkle className="absolute top-[18%] left-[18%] w-3.5 h-3.5 text-pink-400/45 dark:text-pink-300/25" />
      <Sparkle className="absolute top-[24%] right-[22%] w-4 h-4 text-rose-400/40 dark:text-rose-300/25" />
      <Sparkle className="absolute top-[66%] left-[22%] w-3 h-3 text-fuchsia-400/40 dark:text-pink-300/20" />
      <Sparkle className="absolute bottom-[18%] right-[26%] w-4 h-4 text-pink-400/45 dark:text-rose-300/25" />
    </div>
  );
}
