export type BoardType = 'edge' | 'end';

export interface WoodSpecie {
  id: string;
  name: string;
  color: string; // Hex
  jankaHardness: number;
  density: number; // lbs/ft³
  pricePerBF: number;
}

export interface Strip {
  id: string;
  specieId: string;
  width: number; // Inches
  trailingAngle: number; // Degrees (0 for straight cuts)
}

export interface BoardConfig {
  name: string;
  boardType: BoardType;
  sourceBoardLength: number;
  sourceBoardThickness: number;
  endGrainThickness: number;
  kerf: number;
  flipEveryOther: boolean;
  rotateEveryOther: boolean;
  strips: Strip[];
}

export interface BoardMetrics {
  edgeBoardLength: number;
  endBoardLength: number;
  boardWidth: number;
  endGrainSlices: number;
  fractionalLeftover: number;
  woodUsed: Record<string, number>; // specieId -> board feet
  totalBoardFeet: number;
  estimatedCost: number;
  weight: number;
}
