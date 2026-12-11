import type {
  BenchSpec,
  LandmarkId,
  LandmarkInfo,
  ModernBuildingSpec,
  PlayerStatus,
  StreetlightSpec,
  TreeSpec,
} from '../types/world';

export const WORLD_BOUNDS = 240;

export const INITIAL_CAMERA_POSITION: [number, number, number] = [-13.6, 1.98, -13.6];
export const INITIAL_CAMERA_TARGET: [number, number, number] = [-24.0, 4.2, -24.0];

export const INITIAL_PLAYER_STATUS: PlayerStatus = {
  name: 'Guest Explorer',
  roleTitle: 'Career Pathfinder',
  level: 1,
  readinessScore: 24,
  discoveredDistricts: 3,
  totalDistricts: 3,
};

export const LANDMARKS: Record<LandmarkId, LandmarkInfo> = {
  plaza: {
    id: 'plaza',
    name: 'Central Knowledge Plaza',
    districtLabel: 'Sector 01 • Civic Hub',
    category: 'District Overview',
    description:
      'Heart of the LERQORA Career District linking academia, industry, and applied skill studios.',
    position: [0, 0, 0],
    eyeLevelPosition: [4.2, 1.75, 16.5],
    eyeLevelTarget: [-14.0, 3.8, -14.0],
    aerialPosition: [16.0, 20.0, 34.0],
    aerialTarget: [-4.0, 4.0, -6.0],
  },
  university: {
    id: 'university',
    name: 'LERQORA University',
    districtLabel: 'NW Quarter • Academic Campus',
    category: 'Higher Education',
    description:
      'Contemporary glass-and-concrete university campus with projecting atrium tower, landscaped lawns, mature oak/maple trees, and walkable lobby.',
    position: [-24, 0, -24],
    eyeLevelPosition: [-13.6, 1.98, -13.6],
    eyeLevelTarget: [-24.0, 4.2, -24.0],
    aerialPosition: [-1.5, 18.5, -1.5],
    aerialTarget: [-23.5, 3.2, -23.5],
  },
  corporate: {
    id: 'corporate',
    name: 'Apex Corporate Tower',
    districtLabel: 'NE Quarter • Enterprise Zone',
    category: 'Corporate & Tech',
    description:
      'High-rise glass-and-aluminum enterprise headquarters with landscaped setback terrace and sunlit lobby.',
    position: [24, 0, -24],
    eyeLevelPosition: [10.5, 1.75, -10.5],
    eyeLevelTarget: [24.0, 7.5, -24.0],
    aerialPosition: [4.0, 20.0, -2.0],
    aerialTarget: [24.0, 10.0, -24.0],
  },
  training: {
    id: 'training',
    name: 'SkillWorks Training Centre',
    districtLabel: 'SW Quarter • Applied Labs',
    category: 'Vocational & Readiness',
    description:
      'Contemporary terracotta-and-timber studio complex built for hands-on workshops and career labs.',
    position: [-24, 0, 24],
    eyeLevelPosition: [-10.5, 1.75, 10.5],
    eyeLevelTarget: [-24.0, 4.5, 24.0],
    aerialPosition: [-4.0, 16.0, 4.0],
    aerialTarget: [-24.0, 4.5, 24.0],
  },
};

export const LANDMARK_ORDER: LandmarkId[] = [
  'plaza',
  'university',
  'corporate',
  'training',
];

/**
 * Surrounding modern city buildings arranged across outer perimeter blocks
 * and the SE outer edge, using varied heights and natural daylight materials.
 */
export const MODERN_CITY_BUILDINGS: ModernBuildingSpec[] = [
  // SE Quadrant outer edge (kept low-rise so foreground sightlines remain wide open)
  {
    id: 'se-hub-1',
    position: [31, 0, 31],
    width: 10,
    depth: 10,
    height: 12,
    style: 'tech-block',
    baseColor: '#d5dde5',
    accentColor: '#0284c7',
  },
  {
    id: 'se-hub-2',
    position: [31, 0, 15],
    width: 9,
    depth: 8,
    height: 9,
    style: 'sandstone-commercial',
    baseColor: '#ccb295',
    accentColor: '#b45309',
  },

  // North Skyline Ring (z = -64 to -68)
  {
    id: 'n-tower-1',
    position: [-68, 0, -68],
    width: 14,
    depth: 14,
    height: 31,
    style: 'glass-tower',
    baseColor: '#cbd5e1',
    accentColor: '#0284c7',
  },
  {
    id: 'n-res-1',
    position: [-34, 0, -66],
    width: 16,
    depth: 12,
    height: 22,
    style: 'stepped-residential',
    baseColor: '#dfd3c1',
    accentColor: '#b45309',
  },
  {
    id: 'n-comm-1',
    position: [-16, 0, -64],
    width: 12,
    depth: 12,
    height: 16,
    style: 'sandstone-commercial',
    baseColor: '#c9a986',
    accentColor: '#b45309',
  },
  {
    id: 'n-tower-2',
    position: [18, 0, -67],
    width: 15,
    depth: 14,
    height: 36,
    style: 'glass-tower',
    baseColor: '#d1dae3',
    accentColor: '#0284c7',
  },
  {
    id: 'n-tech-1',
    position: [37, 0, -65],
    width: 13,
    depth: 11,
    height: 20,
    style: 'tech-block',
    baseColor: '#d5dde6',
    accentColor: '#0ea5e9',
  },
  {
    id: 'n-res-2',
    position: [67, 0, -68],
    width: 15,
    depth: 14,
    height: 28,
    style: 'stepped-residential',
    baseColor: '#e2d7c7',
    accentColor: '#c2593b',
  },

  // West Skyline Ring (x = -66)
  {
    id: 'w-comm-1',
    position: [-66, 0, -32],
    width: 13,
    depth: 15,
    height: 21,
    style: 'sandstone-commercial',
    baseColor: '#caa885',
    accentColor: '#b45309',
  },
  {
    id: 'w-res-1',
    position: [-68, 0, -14],
    width: 12,
    depth: 12,
    height: 25,
    style: 'stepped-residential',
    baseColor: '#e4d8c8',
    accentColor: '#c2593b',
  },
  {
    id: 'w-tech-1',
    position: [-65, 0, 17],
    width: 13,
    depth: 14,
    height: 18,
    style: 'tech-block',
    baseColor: '#d4dce5',
    accentColor: '#0284c7',
  },
  {
    id: 'w-tower-1',
    position: [-68, 0, 35],
    width: 14,
    depth: 14,
    height: 29,
    style: 'glass-tower',
    baseColor: '#cbd5e1',
    accentColor: '#0284c7',
  },

  // East Skyline Ring (x = +66)
  {
    id: 'e-tower-1',
    position: [66, 0, -32],
    width: 14,
    depth: 15,
    height: 34,
    style: 'glass-tower',
    baseColor: '#cfd8e3',
    accentColor: '#0284c7',
  },
  {
    id: 'e-tech-1',
    position: [66, 0, -14],
    width: 12,
    depth: 12,
    height: 19,
    style: 'tech-block',
    baseColor: '#d8e0e8',
    accentColor: '#0ea5e9',
  },
  {
    id: 'e-res-1',
    position: [67, 0, 18],
    width: 13,
    depth: 15,
    height: 24,
    style: 'stepped-residential',
    baseColor: '#dfd3c1',
    accentColor: '#c2593b',
  },
  {
    id: 'e-comm-1',
    position: [65, 0, 36],
    width: 13,
    depth: 12,
    height: 16,
    style: 'sandstone-commercial',
    baseColor: '#cda984',
    accentColor: '#b45309',
  },

  // South Skyline Ring (z = +66)
  {
    id: 's-res-1',
    position: [-67, 0, 67],
    width: 15,
    depth: 14,
    height: 24,
    style: 'stepped-residential',
    baseColor: '#e2d7c7',
    accentColor: '#c2593b',
  },
  {
    id: 's-comm-1',
    position: [-33, 0, 66],
    width: 15,
    depth: 12,
    height: 17,
    style: 'sandstone-commercial',
    baseColor: '#cca987',
    accentColor: '#b45309',
  },
  {
    id: 's-tech-1',
    position: [-16, 0, 65],
    width: 12,
    depth: 12,
    height: 21,
    style: 'tech-block',
    baseColor: '#d6dee6',
    accentColor: '#0284c7',
  },
  {
    id: 's-tower-1',
    position: [18, 0, 67],
    width: 14,
    depth: 14,
    height: 27,
    style: 'glass-tower',
    baseColor: '#cbd5e1',
    accentColor: '#0284c7',
  },
  {
    id: 's-res-2',
    position: [36, 0, 66],
    width: 13,
    depth: 12,
    height: 19,
    style: 'stepped-residential',
    baseColor: '#e5dac9',
    accentColor: '#c2593b',
  },
  {
    id: 's-tech-2',
    position: [67, 0, 67],
    width: 14,
    depth: 14,
    height: 23,
    style: 'tech-block',
    baseColor: '#d5dde5',
    accentColor: '#0ea5e9',
  },
];

export const TREES: TreeSpec[] = [
  // Avenue boulevards (alongside sidewalks at ±8.4m)
  { position: [-8.3, 0, -34], scale: 1.08, variant: 'round' },
  { position: [-8.3, 0, -21], scale: 0.96, variant: 'canopy' },
  { position: [8.3, 0, -34], scale: 1.02, variant: 'cypress' },
  { position: [8.3, 0, -21], scale: 1.12, variant: 'round' },

  { position: [-8.3, 0, 20], scale: 1.02, variant: 'canopy' },
  { position: [-8.3, 0, 33], scale: 0.92, variant: 'round' },
  { position: [8.3, 0, 20], scale: 1.1, variant: 'cypress' },
  { position: [8.3, 0, 33], scale: 1.0, variant: 'canopy' },

  { position: [-34, 0, -8.3], scale: 1.04, variant: 'canopy' },
  { position: [-21, 0, -8.3], scale: 0.94, variant: 'round' },
  { position: [-34, 0, 8.3], scale: 1.08, variant: 'round' },
  { position: [-21, 0, 8.3], scale: 0.95, variant: 'cypress' },

  { position: [21, 0, -8.3], scale: 1.06, variant: 'cypress' },
  { position: [34, 0, -8.3], scale: 0.98, variant: 'round' },
  { position: [21, 0, 8.3], scale: 1.02, variant: 'canopy' },
  { position: [34, 0, 8.3], scale: 1.08, variant: 'round' },

  // SE Civic Pocket Park trees
  { position: [12.5, 0, 13.5], scale: 1.18, variant: 'canopy' },
  { position: [19.5, 0, 12.5], scale: 0.96, variant: 'round' },
  { position: [12.8, 0, 23.5], scale: 1.12, variant: 'round' },
  { position: [22.5, 0, 31.5], scale: 1.05, variant: 'canopy' },
  { position: [13.0, 0, 34.0], scale: 0.92, variant: 'cypress' },

  // Campus & Training courtyard accents
  { position: [-35, 0, -13], scale: 1.12, variant: 'canopy' },
  { position: [-13, 0, -35], scale: 1.0, variant: 'cypress' },
  { position: [-35, 0, 13], scale: 1.02, variant: 'round' },
  { position: [-13, 0, 35], scale: 1.05, variant: 'canopy' },
  { position: [35, 0, -35], scale: 1.12, variant: 'cypress' },
];

export const STREETLIGHTS: StreetlightSpec[] = [
  // North-South Avenue
  { position: [-7.2, 0, -38], rotationY: Math.PI / 2 },
  { position: [-7.2, 0, -17], rotationY: Math.PI / 2 },
  { position: [7.2, 0, -38], rotationY: -Math.PI / 2 },
  { position: [7.2, 0, -17], rotationY: -Math.PI / 2 },

  { position: [-7.2, 0, 17], rotationY: Math.PI / 2 },
  { position: [-7.2, 0, 38], rotationY: Math.PI / 2 },
  { position: [7.2, 0, 17], rotationY: -Math.PI / 2 },
  { position: [7.2, 0, 38], rotationY: -Math.PI / 2 },

  // East-West Avenue
  { position: [-38, 0, -7.2], rotationY: 0 },
  { position: [-17, 0, -7.2], rotationY: 0 },
  { position: [-38, 0, 7.2], rotationY: Math.PI },
  { position: [-17, 0, 7.2], rotationY: Math.PI },

  { position: [17, 0, -7.2], rotationY: 0 },
  { position: [38, 0, -7.2], rotationY: 0 },
  { position: [17, 0, 7.2], rotationY: Math.PI },
  { position: [38, 0, 7.2], rotationY: Math.PI },
];

export const BENCHES: BenchSpec[] = [
  // SE Pocket Park benches
  { position: [15.5, 0.16, 17.2], rotationY: Math.PI / 4 },
  { position: [18.2, 0.16, 20.5], rotationY: -Math.PI * 0.75 },
  { position: [15.0, 0.16, 27.5], rotationY: Math.PI / 2 },
  // University & Training forecourt benches
  { position: [-14.5, 0.16, -13.5], rotationY: Math.PI * 0.75 },
  { position: [-14.5, 0.16, 14.5], rotationY: Math.PI / 4 },
  { position: [14.5, 0.16, -14.5], rotationY: -Math.PI * 0.75 },
];
