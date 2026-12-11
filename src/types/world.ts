export type LandmarkId = 'plaza' | 'university' | 'corporate' | 'training';

export type CameraMode = 'eye-level' | 'aerial';

export interface LandmarkInfo {
  id: LandmarkId;
  name: string;
  districtLabel: string;
  category: string;
  description: string;
  position: [number, number, number];
  eyeLevelPosition: [number, number, number];
  eyeLevelTarget: [number, number, number];
  aerialPosition: [number, number, number];
  aerialTarget: [number, number, number];
}

export type ArchitecturalStyle =
  | 'glass-tower'
  | 'stepped-residential'
  | 'sandstone-commercial'
  | 'tech-block';

export interface ModernBuildingSpec {
  id: string;
  position: [number, number, number];
  width: number;
  depth: number;
  height: number;
  rotationY?: number;
  style: ArchitecturalStyle;
  accentColor: string;
  baseColor: string;
}

export interface TreeSpec {
  position: [number, number, number];
  scale: number;
  variant: 'round' | 'cypress' | 'canopy';
}

export interface StreetlightSpec {
  position: [number, number, number];
  rotationY: number;
}

export interface BenchSpec {
  position: [number, number, number];
  rotationY: number;
}

export interface PlayerStatus {
  name: string;
  roleTitle: string;
  level: number;
  readinessScore: number;
  discoveredDistricts: number;
  totalDistricts: number;
}

