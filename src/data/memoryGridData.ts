import React from "react";
import {
  Compass,
  Zap,
  Shield,
  Anchor,
  Flame,
  Key,
  Bell,
  Heart,
  Camera,
  Coffee,
  Globe,
  Truck,
  Rocket,
  Award,
  BookOpen,
  CloudSun,
  Headphones,
  Cpu,
  Feather,
  Umbrella,
  Watch,
  Music,
  Trees,
  Diamond,
} from "lucide-react";

export interface GridItemDef {
  id: string;
  label: string;
  category: "Nature" | "Tools" | "Tech" | "Transport" | "Objects";
  colorName: "Emerald" | "Rose" | "Indigo" | "Amber" | "Cyan" | "Violet";
  colorBg: string;
  colorBorder: string;
  colorText: string;
  iconName: string;
}

export const MEMORY_ICON_CATALOG: GridItemDef[] = [
  { id: "zap", label: "Lightning", category: "Nature", colorName: "Amber", colorBg: "bg-amber-500/15", colorBorder: "border-amber-500/40", colorText: "text-amber-400", iconName: "Zap" },
  { id: "shield", label: "Shield", category: "Objects", colorName: "Indigo", colorBg: "bg-indigo-500/15", colorBorder: "border-indigo-500/40", colorText: "text-indigo-400", iconName: "Shield" },
  { id: "anchor", label: "Anchor", category: "Transport", colorName: "Cyan", colorBg: "bg-cyan-500/15", colorBorder: "border-cyan-500/40", colorText: "text-cyan-400", iconName: "Anchor" },
  { id: "flame", label: "Flame", category: "Nature", colorName: "Rose", colorBg: "bg-rose-500/15", colorBorder: "border-rose-500/40", colorText: "text-rose-400", iconName: "Flame" },
  { id: "compass", label: "Compass", category: "Tools", colorName: "Emerald", colorBg: "bg-emerald-500/15", colorBorder: "border-emerald-500/40", colorText: "text-emerald-400", iconName: "Compass" },
  { id: "key", label: "Key", category: "Objects", colorName: "Amber", colorBg: "bg-amber-500/15", colorBorder: "border-amber-500/40", colorText: "text-amber-400", iconName: "Key" },
  { id: "bell", label: "Bell", category: "Objects", colorName: "Violet", colorBg: "bg-violet-500/15", colorBorder: "border-violet-500/40", colorText: "text-violet-400", iconName: "Bell" },
  { id: "heart", label: "Heart", category: "Nature", colorName: "Rose", colorBg: "bg-rose-500/15", colorBorder: "border-rose-500/40", colorText: "text-rose-400", iconName: "Heart" },
  { id: "camera", label: "Camera", category: "Tech", colorName: "Cyan", colorBg: "bg-cyan-500/15", colorBorder: "border-cyan-500/40", colorText: "text-cyan-400", iconName: "Camera" },
  { id: "coffee", label: "Coffee", category: "Objects", colorName: "Amber", colorBg: "bg-amber-500/15", colorBorder: "border-amber-500/40", colorText: "text-amber-400", iconName: "Coffee" },
  { id: "globe", label: "Globe", category: "Tech", colorName: "Emerald", colorBg: "bg-emerald-500/15", colorBorder: "border-emerald-500/40", colorText: "text-emerald-400", iconName: "Globe" },
  { id: "truck", label: "Truck", category: "Transport", colorName: "Indigo", colorBg: "bg-indigo-500/15", colorBorder: "border-indigo-500/40", colorText: "text-indigo-400", iconName: "Truck" },
  { id: "rocket", label: "Rocket", category: "Transport", colorName: "Rose", colorBg: "bg-rose-500/15", colorBorder: "border-rose-500/40", colorText: "text-rose-400", iconName: "Rocket" },
  { id: "award", label: "Medal", category: "Objects", colorName: "Amber", colorBg: "bg-amber-500/15", colorBorder: "border-amber-500/40", colorText: "text-amber-400", iconName: "Award" },
  { id: "book", label: "Book", category: "Objects", colorName: "Violet", colorBg: "bg-violet-500/15", colorBorder: "border-violet-500/40", colorText: "text-violet-400", iconName: "BookOpen" },
  { id: "cloud", label: "Cloud", category: "Nature", colorName: "Cyan", colorBg: "bg-cyan-500/15", colorBorder: "border-cyan-500/40", colorText: "text-cyan-400", iconName: "CloudSun" },
  { id: "headphones", label: "Headphones", category: "Tech", colorName: "Indigo", colorBg: "bg-indigo-500/15", colorBorder: "border-indigo-500/40", colorText: "text-indigo-400", iconName: "Headphones" },
  { id: "cpu", label: "Microchip", category: "Tech", colorName: "Emerald", colorBg: "bg-emerald-500/15", colorBorder: "border-emerald-500/40", colorText: "text-emerald-400", iconName: "Cpu" },
  { id: "feather", label: "Feather", category: "Nature", colorName: "Violet", colorBg: "bg-violet-500/15", colorBorder: "border-violet-500/40", colorText: "text-violet-400", iconName: "Feather" },
  { id: "umbrella", label: "Umbrella", category: "Tools", colorName: "Cyan", colorBg: "bg-cyan-500/15", colorBorder: "border-cyan-500/40", colorText: "text-cyan-400", iconName: "Umbrella" },
  { id: "watch", label: "Watch", category: "Tech", colorName: "Amber", colorBg: "bg-amber-500/15", colorBorder: "border-amber-500/40", colorText: "text-amber-400", iconName: "Watch" },
  { id: "music", label: "Music Note", category: "Objects", colorName: "Rose", colorBg: "bg-rose-500/15", colorBorder: "border-rose-500/40", colorText: "text-rose-400", iconName: "Music" },
  { id: "trees", label: "Forest", category: "Nature", colorName: "Emerald", colorBg: "bg-emerald-500/15", colorBorder: "border-emerald-500/40", colorText: "text-emerald-400", iconName: "Trees" },
  { id: "diamond", label: "Diamond", category: "Objects", colorName: "Cyan", colorBg: "bg-cyan-500/15", colorBorder: "border-cyan-500/40", colorText: "text-cyan-400", iconName: "Diamond" },
];

export const ICON_COMPONENT_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap,
  Shield,
  Anchor,
  Flame,
  Compass,
  Key,
  Bell,
  Heart,
  Camera,
  Coffee,
  Globe,
  Truck,
  Rocket,
  Award,
  BookOpen,
  CloudSun,
  Headphones,
  Cpu,
  Feather,
  Umbrella,
  Watch,
  Music,
  Trees,
  Diamond,
};

export interface PlacedGridCell {
  row: number; // 0, 1, 2 (Top, Middle, Bottom)
  col: number; // 0, 1, 2 (Left, Center, Right)
  index: number; // 0..8
  item: GridItemDef;
  positionLabel: string; // e.g. "Top-Left", "Center", "Bottom-Right"
}

export interface MemoryQuestion {
  id: string;
  prompt: string;
  category: "position" | "color" | "relation" | "count" | "absence";
  options: string[];
  correctAnswer: string;
  explanation: string;
}

const POSITION_LABELS: Record<string, string> = {
  "0,0": "Top-Left",
  "0,1": "Top-Center",
  "0,2": "Top-Right",
  "1,0": "Middle-Left",
  "1,1": "Center",
  "1,2": "Middle-Right",
  "2,0": "Bottom-Left",
  "2,1": "Bottom-Center",
  "2,2": "Bottom-Right",
};

export function generateRandomGrid(): PlacedGridCell[] {
  const shuffled = [...MEMORY_ICON_CATALOG].sort(() => Math.random() - 0.5);
  const selected9 = shuffled.slice(0, 9);

  return selected9.map((item, idx) => {
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    return {
      row,
      col,
      index: idx,
      item,
      positionLabel: POSITION_LABELS[`${row},${col}`] || `Row ${row + 1}, Col ${col + 1}`,
    };
  });
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateMemoryQuestions(grid: PlacedGridCell[]): MemoryQuestion[] {
  const questions: MemoryQuestion[] = [];
  const gridItemIds = new Set(grid.map((c) => c.item.id));
  const unusedCatalog = MEMORY_ICON_CATALOG.filter((item) => !gridItemIds.has(item.id));

  // 1. Position Recall Question
  const targetCell = grid[Math.floor(Math.random() * grid.length)];
  const otherItems = grid
    .filter((c) => c.index !== targetCell.index)
    .map((c) => c.item.label);
  const positionDistractors = shuffleArray(otherItems).slice(0, 3);
  questions.push({
    id: "q-pos",
    prompt: `Which item was located in the ${targetCell.positionLabel} cell?`,
    category: "position",
    options: shuffleArray([targetCell.item.label, ...positionDistractors]),
    correctAnswer: targetCell.item.label,
    explanation: `The ${targetCell.item.label} was positioned at Row ${targetCell.row + 1}, Column ${targetCell.col + 1} (${targetCell.positionLabel}).`,
  });

  // 2. Color / Theme Recall Question
  const colorTarget = grid[(targetCell.index + 3) % grid.length];
  const allColorNames = ["Emerald", "Rose", "Indigo", "Amber", "Cyan", "Violet"];
  const colorDistractors = shuffleArray(
    allColorNames.filter((c) => c !== colorTarget.item.colorName),
  ).slice(0, 3);
  questions.push({
    id: "q-color",
    prompt: `What was the accent color theme of the ${colorTarget.item.label} card?`,
    category: "color",
    options: shuffleArray([colorTarget.item.colorName, ...colorDistractors]),
    correctAnswer: colorTarget.item.colorName,
    explanation: `The ${colorTarget.item.label} card featured a glowing ${colorTarget.item.colorName} accent theme.`,
  });

  // 3. Relational / Spatial Question (Adjacent item)
  // Pick a cell with at least one neighbor
  const neighbors: { cell: PlacedGridCell; neighbor: PlacedGridCell; dir: string }[] = [];
  grid.forEach((c1) => {
    grid.forEach((c2) => {
      if (c1.row === c2.row && c2.col === c1.col + 1) {
        neighbors.push({ cell: c1, neighbor: c2, dir: "directly to the right of" });
      } else if (c1.col === c2.col && c2.row === c1.row + 1) {
        neighbors.push({ cell: c1, neighbor: c2, dir: "directly below" });
      }
    });
  });

  if (neighbors.length > 0) {
    const pair = neighbors[Math.floor(Math.random() * neighbors.length)];
    const relationalDistractors = shuffleArray(
      grid.filter((c) => c.item.id !== pair.neighbor.item.id).map((c) => c.item.label),
    ).slice(0, 3);
    questions.push({
      id: "q-rel",
      prompt: `Which item was positioned ${pair.dir} the ${pair.cell.item.label}?`,
      category: "relation",
      options: shuffleArray([pair.neighbor.item.label, ...relationalDistractors]),
      correctAnswer: pair.neighbor.item.label,
      explanation: `The ${pair.neighbor.item.label} was ${pair.dir} the ${pair.cell.item.label}.`,
    });
  }

  // 4. Category Count Question
  const categoryCounts: Record<string, number> = {};
  grid.forEach((c) => {
    categoryCounts[c.item.category] = (categoryCounts[c.item.category] || 0) + 1;
  });
  // Pick the most interesting category
  const categories = Object.keys(categoryCounts);
  const targetCategory = categories[Math.floor(Math.random() * categories.length)];
  const actualCount = categoryCounts[targetCategory];
  const countOptions = Array.from(new Set([actualCount, actualCount + 1, Math.max(0, actualCount - 1), actualCount + 2]))
    .slice(0, 4)
    .sort((a, b) => a - b)
    .map(String);
  questions.push({
    id: "q-count",
    prompt: `How many items belonging to the "${targetCategory}" category appeared in the grid?`,
    category: "count",
    options: countOptions,
    correctAnswer: String(actualCount),
    explanation: `There was/were exactly ${actualCount} "${targetCategory}" item(s) on the board.`,
  });

  // 5. Absence / Negative Recognition Question
  const absentItem = unusedCatalog[Math.floor(Math.random() * unusedCatalog.length)];
  const present3 = shuffleArray(grid.map((c) => c.item.label)).slice(0, 3);
  questions.push({
    id: "q-abs",
    prompt: "Which of the following items was NOT present anywhere on the 3×3 grid?",
    category: "absence",
    options: shuffleArray([absentItem.label, ...present3]),
    correctAnswer: absentItem.label,
    explanation: `The ${absentItem.label} was NOT in the 3×3 grid.`,
  });

  return questions;
}
