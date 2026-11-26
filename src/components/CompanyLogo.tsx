import React, { useState } from "react";

interface CompanyLogoProps {
  name: string;
  logo: string;
  className?: string;
}

const ACCENT_PALETTES = [
  "from-emerald-500 to-teal-600",
  "from-indigo-500 to-violet-600",
  "from-blue-500 to-cyan-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
];

function getInitials(name: string): string {
  const cleaned = name.replace(/\(.*?\)/g, "").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function getPaletteIndex(name: string): number {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return sum % ACCENT_PALETTES.length;
}

export default function CompanyLogo({ name, logo, className = "w-full h-full object-contain" }: CompanyLogoProps) {
  const [failed, setFailed] = useState(false);

  if (!logo || failed) {
    const gradient = ACCENT_PALETTES[getPaletteIndex(name)];
    return (
      <div
        className={`w-full h-full rounded-xl bg-gradient-to-br ${gradient} text-white font-black text-sm flex items-center justify-center shadow-inner select-none`}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={logo}
      alt={`${name} logo`}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
