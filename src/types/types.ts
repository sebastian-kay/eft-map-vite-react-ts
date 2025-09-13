// MARK: src/types/types.ts

// ----------------------
// Position & Outline
// ----------------------
export interface Position3D {
  x: number;
  y?: number; // optional, nicht immer vorhanden
  z: number;
}

export interface OutlinePoint {
  x: number;
  z: number;
}

// ----------------------
// Extracts
// ----------------------
export interface Extract {
  name: string;
  position: Position3D;
  sides?: string[];
  categories?: string[];
  requirements?: string[];
}

// ----------------------
// Spawns
// ----------------------
export interface Spawn {
  position: Position3D;
  sides?: string[];
  categories?: string[];
  zoneName?: string;
}

// ----------------------
// Labels
// ----------------------
export interface Label {
  position: [number, number]; // [x, z] aus API
  text: string;
}

// ----------------------
// Hazards
// ----------------------
export interface Hazard {
  hazardType: "sniper" | "minefield" | string;
  outline: OutlinePoint[];
}

// ----------------------
// Map Data
// ----------------------
export interface MapData {
  displayText?: string;
  description?: string;
  svgPath?: string;
  bounds: [[number, number], [number, number]];
  transform?: [number, number, number, number];
  coordinateRotation?: number;
  minZoom?: number;
  maxZoom?: number;

  extracts?: Extract[];
  spawns?: Spawn[];
  labels?: Label[];
  hazards?: Hazard[];
}

// ----------------------
// Map Selector Option
// ----------------------
export interface MapSelectOption {
  key: string;
  displayName: string;
}
