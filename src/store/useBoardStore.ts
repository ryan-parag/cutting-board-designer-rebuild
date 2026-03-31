import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BoardConfig, BoardMetrics, Strip, BoardType } from '@/types/board';
import { DEFAULT_SPECIES, getSpecieById } from '@/data/species';
import { saveDesignToSupabase } from '@/services/designService';

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

function generateDesignName(config: BoardConfig): string {
  // Get unique species in order
  const uniqueSpecies = Array.from(
    new Map(config.strips.map((s) => [s.specieId, getSpecieById(s.specieId)])).values()
  )
    .filter((s) => s !== undefined)
    .map((s) => s!.name);

  const speciesString = uniqueSpecies.length > 0 ? uniqueSpecies.join(', ') : 'Wood';
  const width = config.sourceBoardLength.toFixed(2);
  const height = config.sourceBoardThickness.toFixed(2);
  const length = (config.sourceBoardLength * config.sourceBoardThickness).toFixed(2);
  
  return `${speciesString} - ${width}" × ${height}" × ${length}"`;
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
  unitSystem: 'imperial' | 'metric';
  user: any | null;
  isAuthLoading: boolean;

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
  resetBoard: () => void;
  loadConfig: (config: BoardConfig, unitSystem: 'imperial' | 'metric') => void;
  setUnitSystem: (v: 'imperial' | 'metric') => void;
  setUser: (user: any | null) => void;
  setIsAuthLoading: (v: boolean) => void;
  saveDesign: (name?: string) => Promise<void>;
}


const DEFAULT_CONFIG: BoardConfig = {
  name: '', // Will be auto-generated
  boardType: 'edge',
  sourceBoardLength: 20,
  sourceBoardThickness: 1.2,
  endGrainThickness: 1.5,
  kerf: 0.125,
  flipEveryOther: false,
  rotateEveryOther: true,
  strips: DEFAULT_STRIPS,
};

// Generate the default name after strips are initialized
DEFAULT_CONFIG.name = generateDesignName(DEFAULT_CONFIG);

export const useBoardStore = create<BoardStore>()(
  persist(
    (set) => {
      const recalc = (config: BoardConfig) => {
        // Auto-generate name based on species and dimensions
        const updatedConfig = {
          ...config,
          name: generateDesignName(config),
        };
        return {
          config: updatedConfig,
          metrics: calculateMetrics(updatedConfig),
        };
      };

      return {
        config: DEFAULT_CONFIG,
        metrics: calculateMetrics(DEFAULT_CONFIG),
        selectedStripId: null,
        currentStep: 0,
        unitSystem: 'imperial',
        user: null,
        isAuthLoading: true,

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
        resetBoard: () => {
          const freshConfig = {
            name: '',
            boardType: 'edge' as BoardType,
            sourceBoardLength: 20,
            sourceBoardThickness: 1.2,
            endGrainThickness: 1.5,
            kerf: 0.125,
            flipEveryOther: false,
            rotateEveryOther: true,
            strips: DEFAULT_STRIPS.map(strip => ({ ...strip, id: generateId() })),
          };
          set(recalc(freshConfig));
          set({ selectedStripId: null, currentStep: 0 });
        },
        loadConfig: (config, unitSystem) => {
          set(recalc(config));
          set({ unitSystem, selectedStripId: null, currentStep: 0 });
        },
        setUnitSystem: (v) => set({ unitSystem: v }),
        setUser: (user) => set({ user }),
        setIsAuthLoading: (v) => set({ isAuthLoading: v }),
        saveDesign: async (name?: string) => {
          const state = useBoardStore.getState();
          const designName = name || state.config.name;

          // Save to localStorage as backup (works offline)
          const designData = {
            name: designName,
            config: state.config,
            metrics: state.metrics,
            unitSystem: state.unitSystem,
            savedAt: new Date().toISOString(),
          };

          const savedDesigns = JSON.parse(
            localStorage.getItem('cbdjs-saved-designs') || '[]'
          );
          const existingIndex = savedDesigns.findIndex(
            (d: any) => d.name === designName
          );

          if (existingIndex >= 0) {
            savedDesigns[existingIndex] = designData;
          } else {
            savedDesigns.push(designData);
          }

          localStorage.setItem('cbdjs-saved-designs', JSON.stringify(savedDesigns));

          // Save to Supabase if user is logged in
          if (state.user) {
            try {
              await saveDesignToSupabase(
                designName,
                state.config,
                state.metrics,
                state.unitSystem
              );
            } catch (error) {
              console.error('Failed to save design to Supabase:', error);
              // Design is still saved to localStorage, so don't throw
              throw error;
            }
          }
        },
      };
    },
    {
      name: 'cbdjs-board-config',
    }
  )
);
