import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BoardConfig, BoardMetrics, Strip, BoardType } from '@/types/board';
import { DEFAULT_SPECIES, getSpecieById } from '@/data/species';

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

function calculateMetrics(config: BoardConfig): BoardMetrics {
  const { sourceBoardLength, sourceBoardThickness, endGrainThickness, kerf, strips } = config;

  const boardWidth = strips.reduce((sum, s) => sum + s.width, 0);
  const edgeBoardLength = sourceBoardLength;

  // End-grain: how many slices can we cut from the edge-grain board?
  const sliceWidth = endGrainThickness + kerf;
  const endGrainSlices = sliceWidth > 0 ? Math.floor(sourceBoardLength / sliceWidth) : 0;
  const endBoardLength = endGrainSlices * sourceBoardThickness;
  const fractionalLeftover = sourceBoardLength - endGrainSlices * sliceWidth;

  // Wood used per species (board feet)
  const woodUsed: Record<string, number> = {};
  let totalBoardFeet = 0;
  let estimatedCost = 0;
  let weight = 0;

  for (const strip of strips) {
    // Board feet = (width * length * thickness) / 144
    const bf = (strip.width * sourceBoardLength * sourceBoardThickness) / 144;
    woodUsed[strip.specieId] = (woodUsed[strip.specieId] ?? 0) + bf;
    totalBoardFeet += bf;

    const specie = getSpecieById(strip.specieId);
    if (specie) {
      estimatedCost += bf * specie.pricePerBF;
      // Weight: bf * density * (1/12) roughly — board foot is 1x12x12 inches = 1/12 ft³
      weight += (bf / 12) * specie.density;
    }
  }

  return {
    edgeBoardLength,
    endBoardLength,
    boardWidth,
    endGrainSlices,
    fractionalLeftover,
    woodUsed,
    totalBoardFeet,
    estimatedCost,
    weight,
  };
}

const DEFAULT_STRIPS: Strip[] = [
  { id: generateId(), specieId: 'walnut', width: 1.5, trailingAngle: 0 },
  { id: generateId(), specieId: 'maple', width: 1, trailingAngle: 0 },
  { id: generateId(), specieId: 'cherry', width: 1.5, trailingAngle: 0 },
  { id: generateId(), specieId: 'maple', width: 1, trailingAngle: 0 },
  { id: generateId(), specieId: 'walnut', width: 1.5, trailingAngle: 0 },
  { id: generateId(), specieId: 'maple', width: 1, trailingAngle: 0 },
  { id: generateId(), specieId: 'cherry', width: 1.5, trailingAngle: 0 },
  { id: generateId(), specieId: 'maple', width: 1, trailingAngle: 0 },
];

interface BoardStore {
  config: BoardConfig;
  metrics: BoardMetrics;
  selectedStripId: string | null;
  currentStep: number;

  setCurrentStep: (v: number) => void;
  setBoardType: (v: BoardType) => void;
  setSourceBoardLength: (v: number) => void;
  setSourceBoardThickness: (v: number) => void;
  setEndGrainThickness: (v: number) => void;
  setKerf: (v: number) => void;
  setFlipEveryOther: (v: boolean) => void;
  setRotateEveryOther: (v: boolean) => void;
  addStrip: (specieId?: string) => void;
  removeStrip: (id: string) => void;
  updateStrip: (id: string, updates: Partial<Omit<Strip, 'id'>>) => void;
  reorderStrips: (strips: Strip[]) => void;
  selectStrip: (id: string | null) => void;
  clearAllStrips: () => void;
  loadPreset: (strips: Strip[]) => void;
}


const DEFAULT_CONFIG: BoardConfig = {
  name: 'My Cutting Board',
  boardType: 'edge',
  sourceBoardLength: 20,
  sourceBoardThickness: 1.2,
  endGrainThickness: 1.5,
  kerf: 0.125,
  flipEveryOther: false,
  rotateEveryOther: true,
  strips: DEFAULT_STRIPS,
};

export const useBoardStore = create<BoardStore>()(
  persist(
    (set) => {
      const recalc = (config: BoardConfig) => ({
        config,
        metrics: calculateMetrics(config),
      });

      return {
        config: DEFAULT_CONFIG,
        metrics: calculateMetrics(DEFAULT_CONFIG),
        selectedStripId: null,
        currentStep: 0,

        setCurrentStep: (v) => set({ currentStep: v }),
        setBoardType: (v) => set((s) => recalc({ ...s.config, boardType: v })),
        setSourceBoardLength: (v) =>
          set((s) => recalc({ ...s.config, sourceBoardLength: v })),
        setSourceBoardThickness: (v) =>
          set((s) => recalc({ ...s.config, sourceBoardThickness: v })),
        setEndGrainThickness: (v) =>
          set((s) => recalc({ ...s.config, endGrainThickness: v })),
        setKerf: (v) =>
          set((s) => recalc({ ...s.config, kerf: v })),
        setFlipEveryOther: (v) =>
          set((s) => recalc({ ...s.config, flipEveryOther: v })),
        setRotateEveryOther: (v) =>
          set((s) => recalc({ ...s.config, rotateEveryOther: v })),
        addStrip: (specieId) =>
          set((s) => {
            const id = specieId ?? DEFAULT_SPECIES[0].id;
            const strip: Strip = { id: generateId(), specieId: id, width: 1, trailingAngle: 0 };
            return recalc({ ...s.config, strips: [...s.config.strips, strip] });
          }),
        removeStrip: (id) =>
          set((s) => recalc({ ...s.config, strips: s.config.strips.filter((st) => st.id !== id) })),
        updateStrip: (id, updates) =>
          set((s) =>
            recalc({
              ...s.config,
              strips: s.config.strips.map((st) => (st.id === id ? { ...st, ...updates } : st)),
            })
          ),
        reorderStrips: (strips) =>
          set((s) => recalc({ ...s.config, strips })),
        selectStrip: (id) => set({ selectedStripId: id }),
        clearAllStrips: () =>
          set((s) => recalc({ ...s.config, strips: [] })),
        loadPreset: (strips) =>
          set((s) => recalc({ ...s.config, strips })),
      };
    },
    {
      name: 'cbdjs-board-config',
    }
  )
);
