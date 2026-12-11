import { Clone, useGLTF } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { LandmarkId } from '../../../types/world';
import { useNormalizedStaticGltf } from '../../../utils/assetLoader';
import { useAmbientCgPbr, usePolyHavenPbr } from '../../../utils/pbrTextures';
import { createSignageTexture } from '../../../utils/proceduralTextures';
import { GlassStoryVolume } from './ArchitecturalParts';

interface UniversityBuildingProps {
  isSelected: boolean;
  onSelect: (id: LandmarkId) => void;
}

function useCampusQuadGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-11.0, -7.2);
    shape.lineTo(11.0, -7.2);
    shape.lineTo(14.5, -1.5);
    shape.lineTo(14.5, 7.5);
    shape.lineTo(9.5, 13.0);
    shape.lineTo(-9.5, 13.0);
    shape.lineTo(-14.5, 7.5);
    shape.lineTo(-14.5, -1.5);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: false,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);
}

/**
 * LERQORA University Campus (NW Quarter — Realism Polish).
 * Preserves the U-shaped contemporary campus layout while upgrading:
 * - Stone cantilevered L-frame roof overhang & recessed top-floor steel colonnade
 * - Visible 3-storey diagonal interior staircase inside the left glass stairwell bay
 * - Furnished visible interior floors (desks, monitors, chairs, potted indoor ferns)
 * - Brick-paved axial walkway with stone border curbs, low seating walls, outdoor study tables,
 *   bicycle rack with CC0 bicycles, waste bins, and 5 varied natural tree species.
 */
export function UniversityBuilding({
  isSelected,
  onSelect,
}: UniversityBuildingProps) {
  const concretePbr = useAmbientCgPbr('Concrete049', 3, 2);
  const travertinePbr = useAmbientCgPbr('Travertine005', 3, 2);
  const plazaPaverPbr = useAmbientCgPbr('PavingStones153', 8, 8);
  const brickPaverPbr = usePolyHavenPbr('brick_pavement_02', 3, 8);
  const grassPbr = useAmbientCgPbr('Grass004', 9, 9);
  const quadGeo = useCampusQuadGeometry();

  const oakTree = useNormalizedStaticGltf('/assets/models/nature/oak-tree-light.glb', {
    targetHeight: 10.8,
  });
  const mapleTree = useNormalizedStaticGltf('/assets/models/nature/maple-tree.glb', {
    targetHeight: 8.6,
  });
  const willowTree = useNormalizedStaticGltf('/assets/models/nature/willow-tree.glb', {
    targetHeight: 9.2,
  });
  const cypressTree = useNormalizedStaticGltf('/assets/models/nature/cypress-tree.glb', {
    targetHeight: 7.4,
  });
  const birchTree = useNormalizedStaticGltf('/assets/models/nature/birch-grove-light.glb', {
    targetHeight: 6.9,
  });
  const shrubBright = useNormalizedStaticGltf('/assets/models/shrub_04/shrub_04_1k.gltf', {
    targetHeight: 0.78,
  });
  const shrubDense = useNormalizedStaticGltf('/assets/models/shrub_03/shrub_03_1k.gltf', {
    targetHeight: 0.85,
  });
  const fernScene = useNormalizedStaticGltf('/assets/models/fern_02/fern_02_1k.gltf', {
    targetHeight: 0.48,
  });
  const periwinkleScene = useNormalizedStaticGltf(
    '/assets/models/periwinkle_plant/periwinkle_plant_1k.gltf',
    { targetHeight: 0.45 },
  );
  const grassTuft = useNormalizedStaticGltf('/assets/models/grass_medium_01/grass_medium_01_1k.gltf', {
    targetHeight: 0.36,
  });
  const benchScene = useNormalizedStaticGltf(
    '/assets/models/painted_wooden_bench/painted_wooden_bench_1k.gltf',
    { targetHeight: 0.96 },
  );
  const picnicTableScene = useNormalizedStaticGltf(
    '/assets/models/furniture/picnic-table.glb',
    { targetHeight: 0.76 },
  );
  const trashCanScene = useNormalizedStaticGltf(
    '/assets/models/metal_trash_can/metal_trash_can_1k.gltf',
    { targetHeight: 0.92 },
  );
  const bicycleScene = useNormalizedStaticGltf(
    '/assets/models/vehicles/bicycle-light.glb',
    { targetHeight: 1.05 },
  );
  const planterScene = useNormalizedStaticGltf(
    '/assets/models/planter_box_01/planter_box_01_1k.gltf',
    { targetHeight: 0.58 },
  );
  const lampScene = useNormalizedStaticGltf(
    '/assets/models/street_lamp_01/street_lamp_01_1k.gltf',
    { targetHeight: 4.4 },
  );

  const signMap = useMemo(
    () =>
      createSignageTexture(
        'LERQORA UNIVERSITY',
        'SCHOOL OF CAREERS & INNOVATION',
        '#243040',
        '#f8fafc',
        '#93c5fd',
      ),
    [],
  );

  const mapSignTex = useMemo(
    () =>
      createSignageTexture(
        'CAMPUS DIRECTORY',
        'ATRIUM • LABS • CAREER HALL',
        '#1e293b',
        '#f1f5f9',
        '#38bdf8',
      ),
    [],
  );

  useEffect(() => {
    return () => {
      signMap.dispose();
      mapSignTex.dispose();
      quadGeo.dispose();
    };
  }, [signMap, mapSignTex, quadGeo]);

  // Varied organic hedge & flower clusters (avoiding uniform rows)
  const hedgeIslands: Array<{
    pos: [number, number, number];
    count: number;
    spreadX: number;
    hasFlowers?: boolean;
  }> = [
    { pos: [-5.1, 0.12, 6.2], count: 4, spreadX: 2.9, hasFlowers: true },
    { pos: [5.3, 0.12, 6.4], count: 4, spreadX: 2.8, hasFlowers: true },
    { pos: [-8.0, 0.12, 10.1], count: 5, spreadX: 3.7 },
    { pos: [7.6, 0.12, 9.9], count: 5, spreadX: 3.5, hasFlowers: true },
    { pos: [-6.6, 0.12, 2.4], count: 3, spreadX: 2.0 },
    { pos: [6.6, 0.12, 2.4], count: 3, spreadX: 2.0 },
  ];

  // Asymmetrical 5-species mature campus trees for natural silhouette variation
  const campusTrees: Array<{
    kind: 'oak' | 'maple' | 'willow' | 'cypress' | 'birch';
    pos: [number, number, number];
    scale: number;
    rot: number;
  }> = [
    { kind: 'oak', pos: [-12.4, 0.12, 6.9], scale: 1.08, rot: 0.4 },
    { kind: 'willow', pos: [12.1, 0.12, 6.1], scale: 0.96, rot: 2.1 },
    { kind: 'maple', pos: [-9.0, 0.12, 10.9], scale: 0.92, rot: 1.3 },
    { kind: 'oak', pos: [9.5, 0.12, 10.7], scale: 0.88, rot: 3.4 },
    { kind: 'cypress', pos: [-7.3, 0.12, 1.3], scale: 0.95, rot: 0.8 },
    { kind: 'birch', pos: [7.5, 0.12, 1.4], scale: 0.94, rot: 2.6 },
    { kind: 'maple', pos: [-13.0, 0.12, 1.2], scale: 0.82, rot: 1.9 },
  ];

  return (
    <group
      name="university-building"
      position={[-24, 0.18, -24]}
      rotation={[0, Math.PI / 4, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('university');
      }}
    >
      {/* Lush Sunlit Green Campus Lawn Quad (Grass004 PBR, toned naturally) */}
      <mesh geometry={quadGeo} position={[0, 0.02, 0]} receiveShadow>
        <meshStandardMaterial
          map={grassPbr.map}
          normalMap={grassPbr.normalMap}
          roughnessMap={grassPbr.roughnessMap}
          color="#6aa349"
          roughness={0.95}
        />
      </mesh>

      {/* Main Brick-Paved Axial Approach Walkway with Light Stone Border Curbs */}
      <mesh position={[0, 0.12, 7.6]} receiveShadow>
        <boxGeometry args={[4.0, 0.06, 12.2]} />
        <meshStandardMaterial
          map={brickPaverPbr.map}
          normalMap={brickPaverPbr.normalMap}
          roughnessMap={brickPaverPbr.roughnessMap}
          color="#d5cabd"
          roughness={0.86}
        />
      </mesh>
      {[-2.12, 2.12].map((bx, idx) => (
        <mesh key={`walk-curb-${idx}`} position={[bx, 0.13, 7.6]} receiveShadow>
          <boxGeometry args={[0.24, 0.07, 12.2]} />
          <meshStandardMaterial
            map={travertinePbr.map}
            normalMap={travertinePbr.normalMap}
            color="#d8d1c5"
            roughness={0.84}
          />
        </mesh>
      ))}

      {/* Cross-Courtyard Architectural Paver Plaza & Entrance Terrace */}
      <mesh position={[0, 0.122, 4.0]} receiveShadow>
        <boxGeometry args={[23.4, 0.06, 3.4]} />
        <meshStandardMaterial
          map={plazaPaverPbr.map}
          normalMap={plazaPaverPbr.normalMap}
          roughnessMap={plazaPaverPbr.roughnessMap}
          color="#dcd8d0"
          roughness={0.86}
        />
      </mesh>
      <mesh position={[0, 0.125, 1.8]} receiveShadow>
        <boxGeometry args={[10.8, 0.07, 4.4]} />
        <meshStandardMaterial
          map={plazaPaverPbr.map}
          normalMap={plazaPaverPbr.normalMap}
          roughnessMap={plazaPaverPbr.roughnessMap}
          color="#dcd8d0"
          roughness={0.86}
        />
      </mesh>

      {/* Low Travertine Courtyard Seating Walls Bordering Lawns */}
      {[-3.4, 3.4].map((sx, idx) => (
        <mesh key={`seat-wall-${idx}`} position={[sx, 0.32, 7.6]} castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.42, 4.4]} />
          <meshStandardMaterial
            map={travertinePbr.map}
            normalMap={travertinePbr.normalMap}
            color="#dcd2c2"
            roughness={0.8}
          />
        </mesh>
      ))}

      {/* Dense Layered Shrub, Fern, Grass & Flower Islands */}
      {hedgeIslands.map((island, idx) => (
        <group key={`hedge-island-${idx}`} position={island.pos}>
          {Array.from({ length: island.count }).map((_, sIdx) => {
            const ox =
              island.count > 1
                ? -island.spreadX / 2 + (sIdx / (island.count - 1)) * island.spreadX
                : 0;
            const oz = ((sIdx % 2) - 0.5) * 0.58;
            return (
              <group key={`shrub-unit-${sIdx}`} position={[ox, 0, oz]}>
                <Clone
                  object={sIdx % 2 === 0 ? shrubBright : shrubDense}
                  rotation={[0, sIdx * 1.1 + idx, 0]}
                />
                <Clone
                  object={fernScene}
                  position={[0.35, 0, 0.35]}
                  rotation={[0, sIdx * 0.8, 0]}
                />
                <Clone object={grassTuft} position={[-0.3, 0, 0.3]} />
                {island.hasFlowers && sIdx % 2 === 1 && (
                  <Clone object={periwinkleScene} position={[0, 0, 0.48]} />
                )}
              </group>
            );
          })}
        </group>
      ))}

      {/* 5-Species Mature Campus Trees */}
      {campusTrees.map((t, idx) => {
        const model =
          t.kind === 'oak'
            ? oakTree
            : t.kind === 'maple'
              ? mapleTree
              : t.kind === 'willow'
                ? willowTree
                : t.kind === 'cypress'
                  ? cypressTree
                  : birchTree;
        return (
          <Clone
            key={`campus-tree-${idx}`}
            object={model}
            position={t.pos}
            rotation={[0, t.rot, 0]}
            scale={t.scale}
          />
        );
      })}

      {/* Campus Furniture: Benches, Outdoor Study Tables with Laptops, Waste Bins & Directory */}
      <Clone object={benchScene} position={[-4.2, 0.15, 6.2]} rotation={[0, Math.PI / 2, 0]} />
      <Clone object={benchScene} position={[4.2, 0.15, 6.2]} rotation={[0, -Math.PI / 2, 0]} />

      {/* Courtyard Wooden Study Tables + Laptops */}
      {[
        { pos: [-6.4, 0.15, 4.1] as [number, number, number], rot: 0.15 },
        { pos: [6.4, 0.15, 4.1] as [number, number, number], rot: -0.2 },
      ].map((tbl, idx) => (
        <group key={`study-table-${idx}`} position={tbl.pos} rotation={[0, tbl.rot, 0]}>
          <Clone object={picnicTableScene} />
          {/* Open laptop prop on tabletop */}
          <mesh position={[0.2, 0.78, 0.12]} rotation={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[0.34, 0.02, 0.24]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0.24, 0.89, 0.0]} rotation={[-0.25, 0.3, 0]}>
            <boxGeometry args={[0.34, 0.22, 0.02]} />
            <meshStandardMaterial color="#334155" emissive="#93c5fd" emissiveIntensity={0.45} />
          </mesh>
        </group>
      ))}

      {/* Poly Haven CC0 Waste Bins */}
      <Clone object={trashCanScene} position={[-2.6, 0.15, 5.2]} />
      <Clone object={trashCanScene} position={[2.6, 0.15, 5.2]} rotation={[0, Math.PI, 0]} />

      {/* Campus Bicycle Rack & Parked CC0 Bicycles (Left Courtyard Side) */}
      <group position={[-8.8, 0.15, 2.2]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[2.8, 0.05, 1.4]} />
          <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.45} />
        </mesh>
        {[-0.9, -0.3, 0.3, 0.9].map((rx, idx) => (
          <group key={`bike-slot-${idx}`} position={[rx, 0.05, 0]}>
            <mesh position={[0, 0.28, -0.45]}>
              <torusGeometry args={[0.26, 0.025, 8, 16, Math.PI]} />
              <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
            </mesh>
            <Clone object={bicycleScene} position={[0, 0, 0.1]} rotation={[0, 0.08 * idx, 0]} />
          </group>
        ))}
      </group>

      {/* Campus Directory Signpost */}
      <group position={[2.6, 0.15, 9.8]} rotation={[0, -0.3, 0]}>
        <mesh position={[0, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.05, 1.9, 10]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.72, 0]} castShadow>
          <boxGeometry args={[1.15, 0.42, 0.06]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.72, 0.035]}>
          <planeGeometry args={[1.08, 0.34]} />
          <meshBasicMaterial map={mapSignTex} />
        </mesh>
      </group>

      {/* Courtyard Dark Cast-Iron Lamps */}
      <Clone object={lampScene} position={[-2.9, 0.15, 8.8]} rotation={[0, Math.PI / 2, 0]} />
      <Clone object={lampScene} position={[2.9, 0.15, 8.8]} rotation={[0, -Math.PI / 2, 0]} />
      <Clone object={lampScene} position={[-8.6, 0.15, 3.8]} />
      <Clone object={lampScene} position={[8.6, 0.15, 3.8]} />

      {/* ===================================================================== */}
      {/* POLISHED CONTEMPORARY U-SHAPED UNIVERSITY ARCHITECTURE                */}
      {/* ===================================================================== */}

      {/* 1. CENTRAL PROJECTING 4-STOREY BLUE-TINTED GLASS ATRIUM TOWER */}
      <group position={[0, 0.15, -1.8]}>
        {/* Walkable Double-Height Interior Lobby with Furnished Lounge & Reception */}
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[9.4, 0.06, 6.6]} />
          <meshStandardMaterial color="#d8d0c3" roughness={0.58} />
        </mesh>
        <mesh position={[0, 7.0, -3.25]} receiveShadow>
          <boxGeometry args={[9.6, 14.0, 0.25]} />
          <meshStandardMaterial color="#cfc8bc" roughness={0.82} />
        </mesh>
        {[-3.2, 3.2].map((ix, idx) => (
          <mesh key={`int-col-${idx}`} position={[ix, 3.5, 1.0]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 7.0, 14]} />
            <meshStandardMaterial color="#d6dce4" roughness={0.68} />
          </mesh>
        ))}
        {/* Interior reception desk + desk monitor */}
        <mesh position={[0, 0.55, -1.3]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.05, 0.85]} />
          <meshStandardMaterial color="#8c5a3c" roughness={0.58} />
        </mesh>
        <mesh position={[0.4, 1.24, -1.3]}>
          <boxGeometry args={[0.55, 0.34, 0.04]} />
          <meshStandardMaterial color="#1e293b" emissive="#93c5fd" emissiveIntensity={0.4} />
        </mesh>
        <Clone object={benchScene} position={[-2.8, 0.06, -0.6]} rotation={[0, 0.5, 0]} />
        <Clone object={planterScene} position={[2.6, 0.06, -0.9]} />
        <Clone object={fernScene} position={[2.6, 0.48, -0.9]} />

        {/* Interior Mezzanine Gallery Deck */}
        <mesh position={[0, 3.85, -1.7]} castShadow receiveShadow>
          <boxGeometry args={[9.2, 0.24, 3.2]} />
          <meshStandardMaterial color="#c3cbd6" roughness={0.78} />
        </mesh>
        <mesh position={[0, 4.45, -0.12]}>
          <boxGeometry args={[9.0, 0.95, 0.06]} />
          <meshPhysicalMaterial
            color="#bae6fd"
            transparent
            opacity={0.45}
            roughness={0.08}
            clearcoat={1}
          />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6].map((s) => (
          <mesh key={`int-stair-${s}`} position={[3.35, 0.3 + s * 0.52, -0.2 - s * 0.35]} castShadow>
            <boxGeometry args={[1.4, 0.16, 0.42]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
          </mesh>
        ))}

        {/* Ground-Floor Glass Wall & Open Walkable Double Entrance Doors */}
        {[-3.15, 3.15].map((gx, idx) => (
          <mesh key={`front-glass-side-${idx}`} position={[gx, 1.85, 3.28]}>
            <boxGeometry args={[3.1, 3.65, 0.08]} />
            <meshPhysicalMaterial
              color="#7ec0e3"
              transparent
              opacity={0.35}
              roughness={0.04}
              metalness={0.25}
              ior={1.52}
              clearcoat={1}
              envMapIntensity={1.8}
              depthWrite={false}
            />
          </mesh>
        ))}
        {[-1.58, 1.58].map((dx, idx) => (
          <group
            key={`open-door-${idx}`}
            position={[dx, 1.45, 3.65]}
            rotation={[0, idx === 0 ? -0.45 : 0.45, 0]}
          >
            <mesh>
              <boxGeometry args={[0.08, 2.75, 0.85]} />
              <meshPhysicalMaterial
                color="#9fd3ed"
                transparent
                opacity={0.44}
                roughness={0.05}
                clearcoat={1}
              />
            </mesh>
            {/* Stainless door push handle */}
            <mesh position={[idx === 0 ? 0.07 : -0.07, -0.15, 0.28]}>
              <cylinderGeometry args={[0.018, 0.018, 0.6, 8]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        ))}
        {/* Doorway Frame & Mullions */}
        <mesh position={[0, 3.25, 3.3]}>
          <boxGeometry args={[9.4, 0.14, 0.16]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.32} />
        </mesh>
        {[-4.65, -1.55, 1.55, 4.65].map((mx, idx) => (
          <mesh key={`ent-mull-${idx}`} position={[mx, 1.85, 3.3]}>
            <boxGeometry args={[0.12, 3.7, 0.16]} />
            <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.32} />
          </mesh>
        ))}

        {/* Entrance Canopy & Flanking Planters */}
        <mesh position={[0, 3.92, 4.35]} castShadow>
          <boxGeometry args={[5.8, 0.22, 2.3]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.34} />
        </mesh>
        {[-2.5, 2.5].map((cx, idx) => (
          <mesh key={`canopy-col-${idx}`} position={[cx, 1.92, 5.25]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 3.95, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.28} />
          </mesh>
        ))}
        {[-3.4, 3.4].map((px, idx) => (
          <group key={`ent-planter-${idx}`} position={[px, 0, 3.9]}>
            <Clone object={planterScene} />
            <Clone object={shrubBright} position={[0, 0.45, 0]} scale={0.72} />
          </group>
        ))}

        {/* Upper 3 Stories with Occupied Interior Desks & Monitors */}
        <GlassStoryVolume
          width={9.4}
          depth={6.6}
          floors={3}
          floorHeight={3.4}
          baseY={3.7}
          mullionColor={isSelected ? '#1e293b' : '#334155'}
          glassTint="#6aa7cc"
          includeInteriorFurniture
        />

        {/* Stone Cantilevered L-Frame Roof Overhang & Steel Terrace Columns */}
        <mesh position={[0, 14.3, 0.2]} castShadow>
          <boxGeometry args={[10.4, 0.45, 7.6]} />
          <meshStandardMaterial
            map={travertinePbr.map}
            normalMap={travertinePbr.normalMap}
            color="#d8d0c2"
            roughness={0.78}
          />
        </mesh>
        {[-4.2, -1.4, 1.4, 4.2].map((scx, idx) => (
          <mesh key={`roof-col-${idx}`} position={[scx, 13.75, 3.4]} castShadow>
            <cylinderGeometry args={[0.14, 0.14, 1.1, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* 2. LEFT & RIGHT HYPHEN CONNECTORS + 3-STOREY VISIBLE INTERIOR STAIRWELL (LEFT BAY) */}
      {[-6.35, 6.35].map((hx, idx) => (
        <group key={`hyphen-${idx}`} position={[hx, 0.15, -2.9]}>
          <GlassStoryVolume
            width={3.4}
            depth={4.8}
            floors={3}
            floorHeight={3.4}
            baseY={0}
            mullionColor="#334155"
            glassTint="#629ec4"
          />
          {/* Visible 3-storey diagonal stairwell flights inside left glass connector */}
          {idx === 0 &&
            [0, 1, 2].map((fl) => (
              <group key={`stair-flight-${fl}`} position={[0, fl * 3.4 + 0.85, 0.5]}>
                <mesh rotation={[0, 0, 0.55]} castShadow>
                  <boxGeometry args={[2.5, 0.16, 1.2]} />
                  <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
                </mesh>
                <mesh position={[0, 0.55, 0.55]} rotation={[0, 0, 0.55]}>
                  <boxGeometry args={[2.5, 0.06, 0.06]} />
                  <meshStandardMaterial color="#475569" metalness={0.75} />
                </mesh>
              </group>
            ))}
          <mesh position={[0, 10.35, 0]} castShadow>
            <boxGeometry args={[3.6, 0.35, 5.0]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.38} />
          </mesh>
        </group>
      ))}

      {/* Architectural "LERQORA UNIVERSITY" Lettering Plaque */}
      <mesh position={[-6.35, 9.55, -0.45]}>
        <planeGeometry args={[3.2, 0.68]} />
        <meshBasicMaterial map={signMap} />
      </mesh>

      {/* 3. CONNECTED ANGLED LEFT & RIGHT 3-STOREY ACADEMIC WINGS WITH INTERIOR FURNITURE */}
      {[
        { pos: [-10.4, 0.15, -0.1] as [number, number, number], rotY: 0.38 },
        { pos: [10.4, 0.15, -0.1] as [number, number, number], rotY: -0.38 },
      ].map((wing, wIdx) => (
        <group key={`academic-wing-${wIdx}`} position={wing.pos} rotation={[0, wing.rotY, 0]}>
          <GlassStoryVolume
            width={7.4}
            depth={4.8}
            floors={3}
            floorHeight={3.4}
            baseY={0}
            mullionColor="#334155"
            glassTint="#6aa6ca"
            includeInteriorFurniture
          />
          {[-3.75, 3.75].map((px, pIdx) => (
            <mesh key={`wing-pier-${pIdx}`} position={[px, 5.2, 0]} castShadow>
              <boxGeometry args={[0.52, 10.5, 5.0]} />
              <meshStandardMaterial
                map={concretePbr.map}
                normalMap={concretePbr.normalMap}
                color="#cfd5dc"
                roughness={0.8}
              />
            </mesh>
          ))}
          <mesh position={[0, 10.42, 0]} castShadow>
            <boxGeometry args={[8.1, 0.38, 5.1]} />
            <meshStandardMaterial
              map={concretePbr.map}
              normalMap={concretePbr.normalMap}
              color="#cfd5dc"
              roughness={0.78}
            />
          </mesh>
        </group>
      ))}

      {/* 4. REAR STEPPED CONCRETE LIBRARY / MECHANICAL PENTHOUSE CORE */}
      <mesh position={[0, 7.8, -6.2]} castShadow receiveShadow>
        <boxGeometry args={[12.8, 15.2, 2.2]} />
        <meshStandardMaterial
          map={concretePbr.map}
          normalMap={concretePbr.normalMap}
          color="#cbd2da"
          roughness={0.82}
        />
      </mesh>
    </group>
  );
}

useGLTF.preload('/assets/models/nature/oak-tree-light.glb', true, true);
useGLTF.preload('/assets/models/nature/maple-tree.glb', true, true);
useGLTF.preload('/assets/models/nature/willow-tree.glb', true, true);
useGLTF.preload('/assets/models/nature/cypress-tree.glb', true, true);
useGLTF.preload('/assets/models/nature/birch-grove-light.glb', true, true);
useGLTF.preload('/assets/models/shrub_04/shrub_04_1k.gltf', true, true);
useGLTF.preload('/assets/models/shrub_03/shrub_03_1k.gltf', true, true);
useGLTF.preload('/assets/models/fern_02/fern_02_1k.gltf', true, true);
useGLTF.preload('/assets/models/periwinkle_plant/periwinkle_plant_1k.gltf', true, true);
useGLTF.preload('/assets/models/grass_medium_01/grass_medium_01_1k.gltf', true, true);
useGLTF.preload('/assets/models/painted_wooden_bench/painted_wooden_bench_1k.gltf', true, true);
useGLTF.preload('/assets/models/furniture/picnic-table.glb', true, true);
useGLTF.preload('/assets/models/metal_trash_can/metal_trash_can_1k.gltf', true, true);
useGLTF.preload('/assets/models/vehicles/bicycle-light.glb', true, true);
useGLTF.preload('/assets/models/planter_box_01/planter_box_01_1k.gltf', true, true);
useGLTF.preload('/assets/models/street_lamp_01/street_lamp_01_1k.gltf', true, true);
