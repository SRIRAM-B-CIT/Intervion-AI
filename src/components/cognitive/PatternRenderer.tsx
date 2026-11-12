import React, { useId } from "react";
import type { ShapeColor, VisualCell } from "../../data/patternBank";

const COLOR_HEX: Record<ShapeColor, { stroke: string; fill: string }> = {
  emerald: { stroke: "#059669", fill: "#10b981" },
  indigo: { stroke: "#4f46e5", fill: "#6366f1" },
  amber: { stroke: "#d97706", fill: "#f59e0b" },
  rose: { stroke: "#e11d48", fill: "#f43f5e" },
  cyan: { stroke: "#0891b2", fill: "#06b6d4" },
};

interface SingleShapeProps {
  cell: VisualCell;
  size?: number;
}

function SingleShape({ cell, size = 44 }: SingleShapeProps) {
  const patternId = useId();
  const palette = COLOR_HEX[cell.color];

  const fillAttr =
    cell.fill === "solid"
      ? palette.fill
      : cell.fill === "striped"
        ? `url(#${patternId})`
        : "transparent";

  const strokeWidth = cell.fill === "outline" ? 3.5 : 2.5;

  const renderShapePath = () => {
    switch (cell.shape) {
      case "circle":
        return (
          <circle
            cx="24"
            cy="24"
            r="16"
            fill={fillAttr}
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
          />
        );
      case "square":
        return (
          <rect
            x="9"
            y="9"
            width="30"
            height="30"
            rx="4"
            fill={fillAttr}
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
          />
        );
      case "diamond":
        return (
          <polygon
            points="24,5 43,24 24,43 5,24"
            fill={fillAttr}
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case "triangle":
        return (
          <polygon
            points="24,6 42,39 6,39"
            fill={fillAttr}
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case "pentagon":
        return (
          <polygon
            points="24,5 42,18 35,40 13,40 6,18"
            fill={fillAttr}
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case "arrow":
        return (
          <polygon
            points="24,4 40,21 30,21 30,43 18,43 18,21 8,21"
            fill={fillAttr}
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
      case "star":
        return (
          <polygon
            points="24,4 29.8,16.5 43.5,18.2 33.4,27.8 36,41.4 24,34.7 12,41.4 14.6,27.8 4.5,18.2 18.2,16.5"
            fill={fillAttr}
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      style={{ transform: `rotate(${cell.rotation}deg)` }}
      className="transition-transform duration-300 shrink-0"
    >
      <defs>
        <pattern
          id={patternId}
          width="6"
          height="6"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="6"
            stroke={palette.fill}
            strokeWidth="3"
          />
        </pattern>
      </defs>
      {renderShapePath()}
    </svg>
  );
}

interface PatternRendererProps {
  item: string | VisualCell;
  compact?: boolean;
}

export default function PatternRenderer({ item, compact = false }: PatternRendererProps) {
  if (typeof item === "string") {
    return (
      <span
        className={`font-black text-zinc-900 tracking-tight ${
          compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"
        }`}
      >
        {item}
      </span>
    );
  }

  const count = item.count || 1;
  const shapeSize = count === 1 ? (compact ? 38 : 48) : count <= 2 ? (compact ? 26 : 32) : (compact ? 20 : 24);

  return (
    <div
      className={`flex flex-wrap items-center justify-center ${
        count >= 3 ? "gap-1 max-w-[68px]" : "gap-1.5"
      }`}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <SingleShape key={idx} cell={item} size={shapeSize} />
      ))}
    </div>
  );
}
