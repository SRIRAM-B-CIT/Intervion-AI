export type ShapeType =
  | "circle"
  | "triangle"
  | "square"
  | "diamond"
  | "pentagon"
  | "arrow"
  | "star";

export type ShapeColor = "emerald" | "indigo" | "amber" | "rose" | "cyan";

export interface VisualCell {
  shape: ShapeType;
  rotation: number; // degrees: 0, 45, 90, 135, 180, 270
  fill: "solid" | "outline" | "striped";
  color: ShapeColor;
  count?: number; // 1 to 4
}

export interface PatternOption {
  id: string;
  label?: string;
  visual?: VisualCell;
}

export interface PatternQuestion {
  id: string;
  category:
    | "Geometric Rotation"
    | "Matrix Logic"
    | "Numeric Progression"
    | "Multi-Rule Visual";
  difficulty: "Easy" | "Medium" | "Hard";
  prompt: string;
  mode: "sequence" | "matrix";
  items: Array<string | VisualCell | null>; // null denotes the missing "?" slot
  options: PatternOption[];
  correctOptionId: string;
  explanation: string;
}

export const PATTERN_BANK: PatternQuestion[] = [
  // 1. Arrow Rotation + Color Alternation
  {
    id: "pat-rot-1",
    category: "Geometric Rotation",
    difficulty: "Easy",
    prompt: "Identify the missing figure that continues the directional rotation sequence.",
    mode: "sequence",
    items: [
      { shape: "arrow", rotation: 0, fill: "solid", color: "indigo" },
      { shape: "arrow", rotation: 90, fill: "outline", color: "emerald" },
      { shape: "arrow", rotation: 180, fill: "solid", color: "indigo" },
      null,
    ],
    options: [
      { id: "a", visual: { shape: "arrow", rotation: 270, fill: "outline", color: "emerald" } },
      { id: "b", visual: { shape: "arrow", rotation: 270, fill: "solid", color: "indigo" } },
      { id: "c", visual: { shape: "arrow", rotation: 90, fill: "outline", color: "emerald" } },
      { id: "d", visual: { shape: "arrow", rotation: 0, fill: "outline", color: "amber" } },
    ],
    correctOptionId: "a",
    explanation:
      "The arrow rotates +90° clockwise each step (0° → 90° → 180° → 270°), while alternating between solid Indigo and outline Emerald.",
  },

  // 2. Numeric: Second-order Differences
  {
    id: "pat-num-1",
    category: "Numeric Progression",
    difficulty: "Easy",
    prompt: "Which number completes the sequence?",
    mode: "sequence",
    items: ["4", "7", "12", "19", "28", null],
    options: [
      { id: "a", label: "37" },
      { id: "b", label: "39" },
      { id: "c", label: "41" },
      { id: "d", label: "36" },
    ],
    correctOptionId: "b",
    explanation:
      "Consecutive differences increase by consecutive odd numbers: +3, +5, +7, +9, so the next difference is +11 (28 + 11 = 39).",
  },

  // 3. Multi-Rule Visual: Count + Shape Cycling
  {
    id: "pat-multi-1",
    category: "Multi-Rule Visual",
    difficulty: "Medium",
    prompt: "Determine which card logically replaces the question mark.",
    mode: "sequence",
    items: [
      { shape: "circle", rotation: 0, fill: "solid", color: "cyan", count: 1 },
      { shape: "triangle", rotation: 0, fill: "solid", color: "amber", count: 2 },
      { shape: "square", rotation: 0, fill: "solid", color: "rose", count: 3 },
      null,
    ],
    options: [
      { id: "a", visual: { shape: "diamond", rotation: 0, fill: "solid", color: "emerald", count: 4 } },
      { id: "b", visual: { shape: "circle", rotation: 0, fill: "solid", color: "emerald", count: 4 } },
      { id: "c", visual: { shape: "square", rotation: 0, fill: "outline", color: "amber", count: 4 } },
      { id: "d", visual: { shape: "diamond", rotation: 0, fill: "solid", color: "rose", count: 3 } },
    ],
    correctOptionId: "a",
    explanation:
      "Two simultaneous progressions: polygon vertices increase (Circle → 3-sided Triangle → 4-sided Square → rotated Diamond) and item count increases from 1 → 2 → 3 → 4 with a new color.",
  },

  // 4. 3x3 Raven's Matrix: Latin Square (Shape & Color)
  {
    id: "pat-mat-1",
    category: "Matrix Logic",
    difficulty: "Medium",
    prompt: "Complete the 3×3 logic matrix by identifying the missing bottom-right element.",
    mode: "matrix",
    items: [
      { shape: "circle", rotation: 0, fill: "solid", color: "emerald" },
      { shape: "square", rotation: 0, fill: "outline", color: "indigo" },
      { shape: "triangle", rotation: 0, fill: "striped", color: "amber" },

      { shape: "square", rotation: 0, fill: "striped", color: "amber" },
      { shape: "triangle", rotation: 0, fill: "solid", color: "emerald" },
      { shape: "circle", rotation: 0, fill: "outline", color: "indigo" },

      { shape: "triangle", rotation: 0, fill: "outline", color: "indigo" },
      { shape: "circle", rotation: 0, fill: "striped", color: "amber" },
      null,
    ],
    options: [
      { id: "a", visual: { shape: "square", rotation: 0, fill: "solid", color: "emerald" } },
      { id: "b", visual: { shape: "square", rotation: 0, fill: "outline", color: "amber" } },
      { id: "c", visual: { shape: "triangle", rotation: 0, fill: "solid", color: "emerald" } },
      { id: "d", visual: { shape: "circle", rotation: 0, fill: "solid", color: "indigo" } },
    ],
    correctOptionId: "a",
    explanation:
      "Each row and column contains every shape (Circle, Square, Triangle), every fill (Solid, Outline, Striped), and every color (Emerald, Indigo, Amber) exactly once. Row 3 is missing a Solid Emerald Square.",
  },

  // 5. Numeric: Interleaved Alternating Sequences
  {
    id: "pat-num-2",
    category: "Numeric Progression",
    difficulty: "Medium",
    prompt: "Find the missing value in this alternating series.",
    mode: "sequence",
    items: ["2", "20", "6", "17", "18", "14", "54", null],
    options: [
      { id: "a", label: "162" },
      { id: "b", label: "11" },
      { id: "c", label: "10" },
      { id: "d", label: "22" },
    ],
    correctOptionId: "b",
    explanation:
      "Two interleaved patterns: odd positions multiply by 3 (2, 6, 18, 54); even positions subtract 3 (20, 17, 14, 11). The 8th term belongs to the even-position series: 14 - 3 = 11.",
  },

  // 6. Geometric 45-degree Star / Triangle Rotation
  {
    id: "pat-rot-2",
    category: "Geometric Rotation",
    difficulty: "Medium",
    prompt: "Which rotated figure belongs in the 4th position?",
    mode: "sequence",
    items: [
      { shape: "triangle", rotation: 0, fill: "solid", color: "rose" },
      { shape: "triangle", rotation: 45, fill: "solid", color: "rose" },
      { shape: "triangle", rotation: 90, fill: "outline", color: "rose" },
      null,
    ],
    options: [
      { id: "a", visual: { shape: "triangle", rotation: 135, fill: "outline", color: "rose" } },
      { id: "b", visual: { shape: "triangle", rotation: 180, fill: "solid", color: "rose" } },
      { id: "c", visual: { shape: "triangle", rotation: 135, fill: "solid", color: "rose" } },
      { id: "d", visual: { shape: "triangle", rotation: 225, fill: "outline", color: "rose" } },
    ],
    correctOptionId: "a",
    explanation:
      "The triangle rotates +45° clockwise at every step (0° → 45° → 90° → 135°), and the fill switches from Solid (first two) to Outline (next two).",
  },

  // 7. 3x3 Matrix: Directional Arrows + Count
  {
    id: "pat-mat-2",
    category: "Matrix Logic",
    difficulty: "Hard",
    prompt: "Solve the 3×3 spatial matrix to deduce the missing cell.",
    mode: "matrix",
    items: [
      { shape: "arrow", rotation: 0, fill: "solid", color: "cyan", count: 1 },
      { shape: "arrow", rotation: 90, fill: "solid", color: "cyan", count: 2 },
      { shape: "arrow", rotation: 180, fill: "solid", color: "cyan", count: 3 },

      { shape: "arrow", rotation: 90, fill: "outline", color: "amber", count: 1 },
      { shape: "arrow", rotation: 180, fill: "outline", color: "amber", count: 2 },
      { shape: "arrow", rotation: 270, fill: "outline", color: "amber", count: 3 },

      { shape: "arrow", rotation: 180, fill: "striped", color: "indigo", count: 1 },
      { shape: "arrow", rotation: 270, fill: "striped", color: "indigo", count: 2 },
      null,
    ],
    options: [
      { id: "a", visual: { shape: "arrow", rotation: 0, fill: "striped", color: "indigo", count: 3 } },
      { id: "b", visual: { shape: "arrow", rotation: 90, fill: "striped", color: "indigo", count: 3 } },
      { id: "c", visual: { shape: "arrow", rotation: 0, fill: "solid", color: "indigo", count: 3 } },
      { id: "d", visual: { shape: "arrow", rotation: 270, fill: "striped", color: "amber", count: 3 } },
    ],
    correctOptionId: "a",
    explanation:
      "Across each row: the item count increases 1 → 2 → 3, color and fill stay consistent per row (Striped Indigo in Row 3), and rotation advances +90° per column (180° → 270° → 0°).",
  },

  // 8. Numeric: Cube minus Offset / Multiplication + Addition
  {
    id: "pat-num-3",
    category: "Numeric Progression",
    difficulty: "Hard",
    prompt: "Identify the next value in this compound sequence.",
    mode: "sequence",
    items: ["2", "5", "11", "23", "47", null],
    options: [
      { id: "a", label: "91" },
      { id: "b", label: "95" },
      { id: "c", label: "94" },
      { id: "d", label: "89" },
    ],
    correctOptionId: "b",
    explanation:
      "Each term follows the rule (previous × 2) + 1: 2×2+1=5, 5×2+1=11, 11×2+1=23, 23×2+1=47, so 47×2+1 = 95.",
  },

  // 9. 3x3 Numeric Matrix
  {
    id: "pat-mat-num-1",
    category: "Matrix Logic",
    difficulty: "Medium",
    prompt: "Deduce the missing number in the 3×3 numerical matrix.",
    mode: "matrix",
    items: ["3", "5", "15", "4", "7", "28", "6", "9", null],
    options: [
      { id: "a", label: "45" },
      { id: "b", label: "54" },
      { id: "c", label: "15" },
      { id: "d", label: "48" },
    ],
    correctOptionId: "b",
    explanation:
      "In every row, the 3rd column equals the product of the first two columns: 3×5=15, 4×7=28, and therefore 6×9 = 54.",
  },

  // 10. Multi-Rule Visual: Fill + Star/Pentagon Progression
  {
    id: "pat-multi-2",
    category: "Multi-Rule Visual",
    difficulty: "Hard",
    prompt: "Select the figure that correctly replaces the question mark.",
    mode: "sequence",
    items: [
      { shape: "pentagon", rotation: 0, fill: "outline", color: "amber", count: 4 },
      { shape: "pentagon", rotation: 36, fill: "striped", color: "emerald", count: 3 },
      { shape: "pentagon", rotation: 72, fill: "solid", color: "indigo", count: 2 },
      null,
    ],
    options: [
      { id: "a", visual: { shape: "pentagon", rotation: 108, fill: "outline", color: "rose", count: 1 } },
      { id: "b", visual: { shape: "pentagon", rotation: 108, fill: "solid", color: "rose", count: 1 } },
      { id: "c", visual: { shape: "star", rotation: 108, fill: "outline", color: "cyan", count: 1 } },
      { id: "d", visual: { shape: "pentagon", rotation: 72, fill: "outline", color: "amber", count: 1 } },
    ],
    correctOptionId: "a",
    explanation:
      "Count decreases 4 → 3 → 2 → 1, rotation increases +36° each step (0° → 36° → 72° → 108°), fill cycles (Outline → Striped → Solid → Outline), and a new color appears each step.",
  },

  // 11. Numeric: Fibonacci-variant
  {
    id: "pat-num-4",
    category: "Numeric Progression",
    difficulty: "Medium",
    prompt: "Find the missing term in the modified sum sequence.",
    mode: "sequence",
    items: ["1", "3", "4", "7", "11", "18", null],
    options: [
      { id: "a", label: "27" },
      { id: "b", label: "29" },
      { id: "c", label: "31" },
      { id: "d", label: "25" },
    ],
    correctOptionId: "b",
    explanation:
      "Lucas numbers sequence: each term equals the sum of the two preceding terms (1+3=4, 3+4=7, 4+7=11, 7+11=18), so 11+18 = 29.",
  },

  // 12. 3x3 Matrix: Middle Slot Missing!
  {
    id: "pat-mat-3",
    category: "Matrix Logic",
    difficulty: "Hard",
    prompt: "Identify the missing center-right element in this 3×3 matrix.",
    mode: "matrix",
    items: [
      { shape: "star", rotation: 0, fill: "solid", color: "amber", count: 1 },
      { shape: "diamond", rotation: 0, fill: "solid", color: "amber", count: 2 },
      { shape: "circle", rotation: 0, fill: "solid", color: "amber", count: 3 },

      { shape: "diamond", rotation: 0, fill: "outline", color: "cyan", count: 2 },
      { shape: "circle", rotation: 0, fill: "outline", color: "cyan", count: 3 },
      null,

      { shape: "circle", rotation: 0, fill: "striped", color: "rose", count: 3 },
      { shape: "star", rotation: 0, fill: "striped", color: "rose", count: 1 },
      { shape: "diamond", rotation: 0, fill: "striped", color: "rose", count: 2 },
    ],
    options: [
      { id: "a", visual: { shape: "star", rotation: 0, fill: "outline", color: "cyan", count: 1 } },
      { id: "b", visual: { shape: "star", rotation: 0, fill: "striped", color: "cyan", count: 1 } },
      { id: "c", visual: { shape: "diamond", rotation: 0, fill: "outline", color: "cyan", count: 1 } },
      { id: "d", visual: { shape: "star", rotation: 0, fill: "outline", color: "rose", count: 2 } },
    ],
    correctOptionId: "a",
    explanation:
      "Row 2 uses Outline Cyan shapes, and every row has counts {1, 2, 3} paired strictly with {Star=1, Diamond=2, Circle=3}. Row 2 already has Diamond(2) and Circle(3), so Star(1) Outline Cyan completes it.",
  },
];

export function generatePatternSet(count = 8): PatternQuestion[] {
  const shuffled = [...PATTERN_BANK].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
