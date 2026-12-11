import { Clone, useGLTF } from '@react-three/drei';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { WORLD_BOUNDS } from '../../data/cityLayout';
import { useNormalizedStaticGltf } from '../../utils/assetLoader';
import { useAmbientCgPbr, usePolyHavenPbr } from '../../utils/pbrTextures';

const CROSSWALK_OFFSETS = [-4.2, -2.5, -0.8, 0.8, 2.5, 4.2];
const MANHOLE_POSITIONS: Array<[number, number]> = [
  [-2.4, -32],
  [2.4, -22],
  [-2.4, 22],
  [2.4, 32],
  [-28, 2.4],
  [28, -2.4],
];
const DRAIN_POSITIONS: Array<[number, number, number]> = [
  [-5.65, -18, 0],
  [5.65, -18, 0],
  [-5.65, 18, 0],
  [5.65, 18, 0],
  [-18, -5.65, Math.PI / 2],
  [18, 5.65, Math.PI / 2],
];
const TRAFFIC_LIGHT_CORNERS: Array<{ pos: [number, number]; rot: number }> = [
  { pos: [-7.0, -14.2], rot: 0 },
  { pos: [7.0, 14.2], rot: Math.PI },
  { pos: [14.2, -7.0], rot: -Math.PI / 2 },
  { pos: [-14.2, 7.0], rot: Math.PI / 2 },
];
const BUS_STOPS: Array<{ pos: [number, number, number]; rot: number }> = [
  { pos: [-7.1, 0.17, 25], rot: Math.PI / 2 },
  { pos: [25, 0.17, 7.1], rot: Math.PI },
];

interface MedianArmSpec {
  axis: 'ns' | 'ew';
  center: number;
}

const MEDIAN_ARMS: MedianArmSpec[] = [
  { axis: 'ns', center: -28.8 },
  { axis: 'ns', center: 28.8 },
  { axis: 'ew', center: -28.8 },
  { axis: 'ew', center: 28.8 },
];

const LANE_DASH_OFFSETS = [-37.5, -33.0, -28.5, -24.0, -19.5, 19.5, 24.0, 28.5, 33.0, 37.5];

const ROAD_ARROW_ZONES: Array<{ pos: [number, number]; rotY: number }> = [
  { pos: [-2.6, -18.2], rotY: 0 },
  { pos: [2.6, 18.2], rotY: Math.PI },
  { pos: [-18.2, 2.6], rotY: Math.PI / 2 },
  { pos: [18.2, -2.6], rotY: -Math.PI / 2 },
];

const ROAD_SIGNS: Array<{
  pos: [number, number, number];
  rotY: number;
  kind: 'speed' | 'crossing' | 'direction';
}> = [
  { pos: [-6.55, 0.17, -18.5], rotY: Math.PI, kind: 'crossing' },
  { pos: [6.55, 0.17, 18.5], rotY: 0, kind: 'crossing' },
  { pos: [-6.55, 0.17, -36.0], rotY: Math.PI, kind: 'speed' },
  { pos: [6.55, 0.17, 36.0], rotY: 0, kind: 'speed' },
  { pos: [-8.4, 0.17, -11.8], rotY: Math.PI / 4, kind: 'direction' },
  { pos: [11.8, 0.17, -8.4], rotY: -Math.PI / 4, kind: 'direction' },
];

interface CurbBlock {
  x: number;
  z: number;
  w: number;
  d: number;
  dark: boolean;
}

function buildMedianCurbBlocks(): CurbBlock[] {
  const blocks: CurbBlock[] = [];
  const blockLen = 0.72;
  const steps = 28; // 28 * 0.72 = 20.16m inside 21.0m median

  for (const arm of MEDIAN_ARMS) {
    const start = arm.center - ((steps - 1) * blockLen) / 2;
    for (let i = 0; i < steps; i++) {
      const c = start + i * blockLen;
      const dark = i % 2 === 0;
      if (arm.axis === 'ns') {
        blocks.push({ x: -0.46, z: c, w: 0.11, d: blockLen * 0.96, dark });
        blocks.push({ x: 0.46, z: c, w: 0.11, d: blockLen * 0.96, dark });
      } else {
        blocks.push({ x: c, z: -0.46, w: blockLen * 0.96, d: 0.11, dark });
        blocks.push({ x: c, z: 0.46, w: blockLen * 0.96, d: 0.11, dark });
      }
    }
  }
  return blocks;
}

const MEDIAN_CURB_BLOCKS = buildMedianCurbBlocks();

const PARK_SWALE_ROCKS: Array<{
  pos: [number, number, number];
  rot: number;
  scale: number;
}> = [
  { pos: [17.4, 0.11, 20.2], rot: 0.4, scale: 1.25 },
  { pos: [18.9, 0.11, 21.4], rot: 1.7, scale: 0.92 },
  { pos: [20.4, 0.11, 19.6], rot: 2.8, scale: 1.35 },
  { pos: [16.2, 0.11, 22.8], rot: 0.9, scale: 1.05 },
  { pos: [21.3, 0.11, 21.9], rot: 2.1, scale: 0.85 },
  { pos: [19.7, 0.11, 23.7], rot: 1.2, scale: 1.18 },
];

const PARK_SWALE_PLANTS: Array<{
  pos: [number, number, number];
  rot: number;
  kind: 'grass' | 'fern' | 'shrub';
  scale: number;
}> = [
  { pos: [17.0, 0.13, 21.0], rot: 0.3, kind: 'grass', scale: 1.25 },
  { pos: [18.1, 0.13, 19.8], rot: 1.4, kind: 'fern', scale: 1.2 },
  { pos: [19.4, 0.13, 20.6], rot: 2.1, kind: 'grass', scale: 1.35 },
  { pos: [20.8, 0.13, 20.7], rot: 0.8, kind: 'shrub', scale: 0.95 },
  { pos: [16.8, 0.13, 22.1], rot: 1.9, kind: 'fern', scale: 1.15 },
  { pos: [18.6, 0.13, 22.9], rot: 2.7, kind: 'grass', scale: 1.3 },
  { pos: [20.4, 0.13, 22.9], rot: 0.5, kind: 'fern', scale: 1.1 },
  { pos: [21.6, 0.13, 20.1], rot: 1.1, kind: 'grass', scale: 1.2 },
];

function createDirectionSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f4c81';
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, 484, 356);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('LERQORA SECTOR 01', 36, 68);

    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(36, 86, 440, 4);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('↖  UNIVERSITY CAMPUS', 38, 152);
    ctx.fillText('↗  APEX CORP TOWER', 38, 220);
    ctx.fillText('↙  SKILLWORKS LABS', 38, 288);
    ctx.fillStyle = '#fde047';
    ctx.fillText('↘  CIVIC POCKET PARK', 38, 344);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSpeedSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(128, 128, 102, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 92px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('40', 128, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCrossingSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 232, 232);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(128, 42);
    ctx.lineTo(222, 206);
    ctx.lineTo(34, 206);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(128, 108, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(118, 126, 20, 44);
    ctx.fillRect(102, 182, 52, 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTurnArrowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 256);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
    ctx.fillRect(54, 72, 20, 152);
    ctx.beginPath();
    ctx.moveTo(64, 24);
    ctx.lineTo(106, 86);
    ctx.lineTo(22, 86);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function useFountainBasinGeometry() {
  return useMemo(() => {
    const pts = [
      new THREE.Vector2(2.7, 0.0),
      new THREE.Vector2(3.45, 0.0),
      new THREE.Vector2(3.45, 0.22),
      new THREE.Vector2(3.32, 0.26),
      new THREE.Vector2(3.32, 0.54),
      new THREE.Vector2(3.42, 0.58),
      new THREE.Vector2(3.42, 0.72),
      new THREE.Vector2(2.85, 0.72),
      new THREE.Vector2(2.85, 0.38),
      new THREE.Vector2(2.7, 0.38),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);
}

function useSculptureBladeGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.45, 0);
    shape.quadraticCurveTo(-0.55, 1.3, -0.15, 2.55);
    shape.quadraticCurveTo(0.05, 3.1, 0.35, 3.45);
    shape.quadraticCurveTo(0.32, 2.15, 0.45, 0.95);
    shape.quadraticCurveTo(0.48, 0.35, 0.28, 0);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
  }, []);
}

function useCornerCurbGeometry() {
  return useMemo(() => {
    const outerR = 3.2;
    const innerR = 2.75;
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI / 2, false);
    shape.lineTo(0, innerR);
    shape.absarc(0, 0, innerR, Math.PI / 2, 0, true);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
      curveSegments: 16,
    });
  }, []);
}

/**
 * Renders weathered asphalt arterial avenues, central planted medians with painted Indian curbstones
 * and twin-arm streetlights, terracotta cycle tracks, concrete sidewalks, SE park rain-garden swale,
 * Central Knowledge Plaza fountain, and urban traffic infrastructure.
 */
export function GroundAndRoads() {
  const mainAsphaltPbr = useAmbientCgPbr('Asphalt031', 16, 16);
  const crossAsphaltPbr = usePolyHavenPbr('clean_asphalt', 12, 12);
  const concretePbr = usePolyHavenPbr('brushed_concrete', 8, 8);
  const brickPaverPbr = usePolyHavenPbr('brick_pavement_02', 6, 6);
  const cycleTrackPbr = usePolyHavenPbr('brick_pavement_02', 14, 2);
  const plazaPaverPbr = useAmbientCgPbr('PavingStones153', 10, 10);
  const travertinePbr = useAmbientCgPbr('Travertine005', 3, 3);
  const soilPbr = useAmbientCgPbr('Ground048', 4, 4);
  const woodPbr = useAmbientCgPbr('Wood099', 4, 2);

  const shrubScene = useNormalizedStaticGltf('/assets/models/shrub_04/shrub_04_1k.gltf', {
    targetHeight: 0.52,
  });
  const fernScene = useNormalizedStaticGltf('/assets/models/fern_02/fern_02_1k.gltf', {
    targetHeight: 0.44,
  });
  const grassScene = useNormalizedStaticGltf('/assets/models/grass_medium_01/grass_medium_01_1k.gltf', {
    targetHeight: 0.42,
  });
  const rockScene = useNormalizedStaticGltf('/assets/models/rock_09/rock_09_1k.gltf', {
    targetHeight: 0.42,
  });

  const fountainBasinGeo = useFountainBasinGeometry();
  const sculptureBladeGeo = useSculptureBladeGeometry();
  const cornerCurbGeo = useCornerCurbGeometry();

  const directionSignTex = useMemo(() => createDirectionSignTexture(), []);
  const speedSignTex = useMemo(() => createSpeedSignTexture(), []);
  const crossingSignTex = useMemo(() => createCrossingSignTexture(), []);
  const turnArrowTex = useMemo(() => createTurnArrowTexture(), []);

  const medianCurbRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = medianCurbRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const darkColor = new THREE.Color('#1f2937');
    const lightColor = new THREE.Color('#f1f5f9');

    MEDIAN_CURB_BLOCKS.forEach((b, i) => {
      dummy.position.set(b.x, 0.1, b.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(b.w, 0.16, b.d);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, b.dark ? darkColor : lightColor);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      fountainBasinGeo.dispose();
      sculptureBladeGeo.dispose();
      cornerCurbGeo.dispose();
      directionSignTex.dispose();
      speedSignTex.dispose();
      crossingSignTex.dispose();
      turnArrowTex.dispose();
    };
  }, [
    fountainBasinGeo,
    sculptureBladeGeo,
    cornerCurbGeo,
    directionSignTex,
    speedSignTex,
    crossingSignTex,
    turnArrowTex,
  ]);

  const fountainRingAngles = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    [],
  );

  return (
    <group name="ground-and-roads">
      {/* Sunlit natural green-meadow base terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[WORLD_BOUNDS, WORLD_BOUNDS]} />
        <meshStandardMaterial color="#587648" roughness={0.95} metalness={0.02} />
      </mesh>

      {/* Main North-South Avenue (Progress Boulevard) with ambientCG Asphalt031 PBR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[12, 196]} />
        <meshStandardMaterial
          map={mainAsphaltPbr.map}
          normalMap={mainAsphaltPbr.normalMap}
          roughnessMap={mainAsphaltPbr.roughnessMap}
          color="#969ca4"
          roughness={0.88}
          metalness={0.04}
        />
      </mesh>

      {/* Main East-West Avenue (Horizon Marg) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]} receiveShadow>
        <planeGeometry args={[196, 12]} />
        <meshStandardMaterial
          map={mainAsphaltPbr.map}
          normalMap={mainAsphaltPbr.normalMap}
          roughnessMap={mainAsphaltPbr.roughnessMap}
          color="#969ca4"
          roughness={0.88}
          metalness={0.04}
        />
      </mesh>

      {/* Secondary Perimeter Cross-Streets (Poly Haven clean_asphalt PBR) */}
      {[-46, 46].map((offset) => (
        <group key={`cross-streets-${offset}`}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, offset]} receiveShadow>
            <planeGeometry args={[196, 9]} />
            <meshStandardMaterial
              map={crossAsphaltPbr.map}
              normalMap={crossAsphaltPbr.normalMap}
              roughnessMap={crossAsphaltPbr.roughnessMap}
              color="#adb3bb"
              roughness={0.91}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[offset, 0.019, 0]} receiveShadow>
            <planeGeometry args={[9, 196]} />
            <meshStandardMaterial
              map={crossAsphaltPbr.map}
              normalMap={crossAsphaltPbr.normalMap}
              roughnessMap={crossAsphaltPbr.roughnessMap}
              color="#adb3bb"
              roughness={0.91}
            />
          </mesh>
        </group>
      ))}

      {/* Central Roundabout Asphalt Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]} receiveShadow>
        <ringGeometry args={[7.2, 14.5, 56]} />
        <meshStandardMaterial
          map={mainAsphaltPbr.map}
          normalMap={mainAsphaltPbr.normalMap}
          roughnessMap={mainAsphaltPbr.roughnessMap}
          color="#8f959d"
          roughness={0.86}
        />
      </mesh>

      {/* Planted Avenue Central Medians & Twin-Arm Galvanized Boulevard Streetlights */}
      {MEDIAN_ARMS.map((arm, armIdx) => {
        const isNS = arm.axis === 'ns';
        const plantOffsets = [-8.2, -4.6, -1.2, 2.2, 5.6, 8.6];
        const poleOffsets = [-5.4, 5.4];
        return (
          <group
            key={`median-arm-${armIdx}`}
            position={isNS ? [0, 0, arm.center] : [arm.center, 0, 0]}
            rotation={[0, isNS ? 0 : Math.PI / 2, 0]}
          >
            {/* Concrete Median Core */}
            <mesh position={[0, 0.09, 0]} receiveShadow castShadow>
              <boxGeometry args={[0.84, 0.16, 20.6]} />
              <meshStandardMaterial color="#a6adb6" roughness={0.84} />
            </mesh>
            {/* Soil Planter Bed inside Median */}
            <mesh position={[0, 0.175, 0]} receiveShadow>
              <boxGeometry args={[0.66, 0.03, 20.0]} />
              <meshStandardMaterial
                map={soilPbr.map}
                normalMap={soilPbr.normalMap}
                roughnessMap={soilPbr.roughnessMap}
                roughness={0.94}
              />
            </mesh>
            {/* Dense Low-Growing Median Greenery */}
            {plantOffsets.map((po, pIdx) => (
              <group key={`med-plant-${pIdx}`} position={[0, 0.19, po]}>
                <Clone
                  object={pIdx % 2 === 0 ? shrubScene : grassScene}
                  scale={pIdx % 2 === 0 ? 0.72 : 1.05}
                  rotation={[0, pIdx * 1.1, 0]}
                />
              </group>
            ))}
            {/* Twin-Arm Galvanized Boulevard Streetlights */}
            {poleOffsets.map((po, poleIdx) => (
              <group key={`med-pole-${poleIdx}`} position={[0, 0.18, po]}>
                <mesh position={[0, 3.0, 0]} castShadow>
                  <cylinderGeometry args={[0.055, 0.095, 6.0, 10]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.28} />
                </mesh>
                <mesh position={[0, 0.25, 0]} castShadow>
                  <cylinderGeometry args={[0.14, 0.16, 0.5, 10]} />
                  <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.35} />
                </mesh>
                {[-1, 1].map((side) => (
                  <group key={`arm-${side}`}>
                    <mesh
                      position={[side * 0.85, 6.18, 0]}
                      rotation={[0, 0, side * -0.22]}
                      castShadow
                    >
                      <cylinderGeometry args={[0.032, 0.04, 1.85, 8]} />
                      <meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.28} />
                    </mesh>
                    <mesh position={[side * 1.72, 6.38, 0]} castShadow>
                      <boxGeometry args={[0.42, 0.08, 0.22]} />
                      <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.3} />
                    </mesh>
                    <mesh position={[side * 1.72, 6.33, 0]}>
                      <planeGeometry args={[0.32, 0.14]} />
                      <meshStandardMaterial
                        color="#fef3c7"
                        emissive="#fde68a"
                        emissiveIntensity={0.45}
                        side={THREE.DoubleSide}
                      />
                    </mesh>
                  </group>
                ))}
              </group>
            ))}
          </group>
        );
      })}

      {/* Instanced Black-and-White Painted Median Curbstones */}
      <instancedMesh
        ref={medianCurbRef}
        args={[undefined, undefined, MEDIAN_CURB_BLOCKS.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.78} />
      </instancedMesh>

      {/* Solid Yellow Inner Median Guidelines */}
      {[-0.62, 0.62].map((offset, idx) => (
        <group key={`median-yellow-${idx}`}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[offset, 0.032, -29.0]}>
            <planeGeometry args={[0.11, 22.0]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[offset, 0.032, 29.0]}>
            <planeGeometry args={[0.11, 22.0]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-29.0, 0.032, offset]}>
            <planeGeometry args={[22.0, 0.11]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[29.0, 0.032, offset]}>
            <planeGeometry args={[22.0, 0.11]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Crisp White Dashed Sub-Lane Dividers */}
      {LANE_DASH_OFFSETS.map((dashPos, dIdx) => (
        <group key={`lane-dash-${dIdx}`}>
          {[-3.15, 3.15].map((laneOffset, lIdx) => (
            <group key={`ld-${lIdx}`}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[laneOffset, 0.031, dashPos]}>
                <planeGeometry args={[0.12, 2.05]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.65} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[dashPos, 0.031, laneOffset]}>
                <planeGeometry args={[2.05, 0.12]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.65} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Road Edge Lines & Stop Bars before Crosswalks */}
      {[-5.55, 5.55].map((edge, idx) => (
        <group key={`road-edges-${idx}`}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[edge, 0.03, -29.0]}>
            <planeGeometry args={[0.15, 24.5]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.62} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[edge, 0.03, 29.0]}>
            <planeGeometry args={[0.15, 24.5]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.62} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-29.0, 0.03, edge]}>
            <planeGeometry args={[24.5, 0.15]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.62} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[29.0, 0.03, edge]}>
            <planeGeometry args={[24.5, 0.15]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.62} />
          </mesh>
        </group>
      ))}

      {/* Crisp White Stop Bars & Painted Directional Lane Arrows */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.9, 0.033, -17.3]}>
        <planeGeometry args={[4.4, 0.34]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.62} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.9, 0.033, 17.3]}>
        <planeGeometry args={[4.4, 0.34]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.62} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-17.3, 0.033, 2.9]}>
        <planeGeometry args={[0.34, 4.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.62} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[17.3, 0.033, -2.9]}>
        <planeGeometry args={[0.34, 4.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.62} />
      </mesh>

      {ROAD_ARROW_ZONES.map((arr, idx) => (
        <mesh
          key={`road-arrow-${idx}`}
          position={[arr.pos[0], 0.034, arr.pos[1]]}
          rotation={[-Math.PI / 2, 0, arr.rotY]}
        >
          <planeGeometry args={[1.2, 2.4]} />
          <meshStandardMaterial map={turnArrowTex} transparent roughness={0.68} />
        </mesh>
      ))}

      {/* Marked Roadside Parking Bays with Concrete Wheel Stops */}
      {[21.5, 27.5, 33.5].map((pz, idx) => (
        <group key={`park-bay-ns-${idx}`} position={[4.7, 0.032, pz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.75, 0, 0]}>
            <planeGeometry args={[0.1, 4.8]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.68} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2.4]}>
            <planeGeometry args={[1.5, 0.1]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.05, 1.9]} castShadow>
            <boxGeometry args={[1.15, 0.1, 0.16]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.85} />
          </mesh>
        </group>
      ))}
      {[22.5, 28.5, 34.5].map((px, idx) => (
        <group key={`park-bay-ew-${idx}`} position={[px, 0.032, -4.7]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.75]}>
            <planeGeometry args={[4.8, 0.1]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.68} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.4, 0, 0]}>
            <planeGeometry args={[0.1, 1.5]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.68} />
          </mesh>
          <mesh position={[1.9, 0.05, 0]} castShadow>
            <boxGeometry args={[0.16, 0.1, 1.15]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Pedestrian Crosswalks */}
      {CROSSWALK_OFFSETS.map((stripe) => (
        <group key={`crosswalk-${stripe}`}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[stripe, 0.033, -15.6]}>
            <planeGeometry args={[0.72, 2.7]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.62} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[stripe, 0.033, 15.6]}>
            <planeGeometry args={[0.72, 2.7]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.62} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-15.6, 0.033, stripe]}>
            <planeGeometry args={[2.7, 0.72]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.62} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[15.6, 0.033, stripe]}>
            <planeGeometry args={[2.7, 0.72]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.62} />
          </mesh>
        </group>
      ))}

      {/* Cast-Iron Manholes & Curb Stormwater Drains */}
      {MANHOLE_POSITIONS.map(([mx, mz], idx) => (
        <group key={`manhole-${idx}`} position={[mx, 0.032, mz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.35, 0.42, 18]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.5} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.35, 18]} />
            <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.58} />
          </mesh>
        </group>
      ))}
      {DRAIN_POSITIONS.map(([dx, dz, rot], idx) => (
        <mesh key={`drain-${idx}`} position={[dx, 0.034, dz]} rotation={[0, rot, 0]}>
          <boxGeometry args={[0.42, 0.02, 0.92]} />
          <meshStandardMaterial color="#334155" metalness={0.72} roughness={0.48} />
        </mesh>
      ))}

      {/* Raised Large-Format Concrete Paver Sidewalk Platforms */}
      {[
        [-23.8, -23.8],
        [23.8, -23.8],
        [-23.8, 23.8],
        [23.8, 23.8],
      ].map(([x, z], idx) => (
        <group key={`sidewalk-block-${idx}`} position={[x, 0, z]}>
          <mesh position={[0, 0.075, 0]} receiveShadow>
            <boxGeometry args={[35.7, 0.15, 35.7]} />
            <meshStandardMaterial color="#b4bac2" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.16, 0]} receiveShadow>
            <boxGeometry args={[35.1, 0.03, 35.1]} />
            <meshStandardMaterial
              map={idx === 0 ? plazaPaverPbr.map : concretePbr.map}
              normalMap={idx === 0 ? plazaPaverPbr.normalMap : concretePbr.normalMap}
              roughnessMap={idx === 0 ? plazaPaverPbr.roughnessMap : concretePbr.roughnessMap}
              color="#e6e9ed"
              roughness={0.86}
              metalness={0.02}
            />
          </mesh>
        </group>
      ))}

      {/* Curved Beveled Corner Curbs at Intersection Quadrants */}
      {[
        { pos: [-8.75, 0.015, -8.75] as [number, number, number], rotY: 0 },
        { pos: [8.75, 0.015, -8.75] as [number, number, number], rotY: -Math.PI / 2 },
        { pos: [8.75, 0.015, 8.75] as [number, number, number], rotY: Math.PI },
        { pos: [-8.75, 0.015, 8.75] as [number, number, number], rotY: Math.PI / 2 },
      ].map((curb, idx) => (
        <mesh
          key={`corner-curb-${idx}`}
          geometry={cornerCurbGeo}
          position={curb.pos}
          rotation={[-Math.PI / 2, 0, curb.rotY]}
          receiveShadow
        >
          <meshStandardMaterial color="#aeb5bf" roughness={0.84} />
        </mesh>
      ))}

      {/* Terracotta-Brick Boulevard Cycle Tracks Along Inner Sidewalk Verges */}
      {[
        [-8.85, -28.8, 1.32, 22.0, 0],
        [8.85, -28.8, 1.32, 22.0, 0],
        [-8.85, 28.8, 1.32, 22.0, 0],
        [8.85, 28.8, 1.32, 22.0, 0],
        [-28.8, -8.85, 22.0, 1.32, Math.PI / 2],
        [-28.8, 8.85, 22.0, 1.32, Math.PI / 2],
        [28.8, -8.85, 22.0, 1.32, Math.PI / 2],
        [28.8, 8.85, 22.0, 1.32, Math.PI / 2],
      ].map(([cx, cz, cw, cd, rotY], idx) => (
        <group key={`cycle-track-${idx}`} position={[cx, 0.179, cz]}>
          <mesh receiveShadow>
            <boxGeometry args={[cw, 0.012, cd]} />
            <meshStandardMaterial
              map={cycleTrackPbr.map}
              normalMap={cycleTrackPbr.normalMap}
              roughnessMap={cycleTrackPbr.roughnessMap}
              color="#c87b64"
              roughness={0.84}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, rotY]} position={[0, 0.008, 0]}>
            <planeGeometry args={[0.08, 19.5]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.68} />
          </mesh>
        </group>
      ))}

      {/* Landscaped Campus Terraces & Lawns */}
      {[
        [-24, -24],
        [24, -24],
        [-24, 24],
      ].map(([x, z], idx) => (
        <mesh key={`inner-lawn-${idx}`} position={[x, 0.19, z]} receiveShadow>
          <boxGeometry args={[28.4, 0.03, 28.4]} />
          <meshStandardMaterial color="#4b7940" roughness={0.94} />
        </mesh>
      ))}

      {/* SE Quadrant Civic Pocket Park: Travertine Pond + Naturalistic Rain-Garden Swale + Timber Boardwalk */}
      <group position={[24, 0.19, 24]}>
        <mesh receiveShadow>
          <boxGeometry args={[28.4, 0.03, 28.4]} />
          <meshStandardMaterial color="#4f7e45" roughness={0.94} />
        </mesh>
        <mesh rotation={[0, Math.PI / 4, 0]} position={[-3.2, 0.025, -3.2]} receiveShadow>
          <boxGeometry args={[6.0, 0.04, 26]} />
          <meshStandardMaterial
            map={brickPaverPbr.map}
            normalMap={brickPaverPbr.normalMap}
            roughnessMap={brickPaverPbr.roughnessMap}
            color="#e2d9ce"
            roughness={0.86}
          />
        </mesh>
        <mesh position={[-7.2, 0.14, -7.2]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 0.28, 6.6]} />
          <meshStandardMaterial
            map={travertinePbr.map}
            normalMap={travertinePbr.normalMap}
            roughness={0.78}
          />
        </mesh>
        <mesh position={[-7.2, 0.29, -7.2]}>
          <boxGeometry args={[5.7, 0.04, 5.7]} />
          <meshPhysicalMaterial
            color="#3b94b8"
            roughness={0.06}
            metalness={0.12}
            clearcoat={1}
          />
        </mesh>
      </group>

      {/* Recessed Rain-Garden Bio-Swale in SE Pocket Park (World Coords) */}
      <group name="se-park-rain-swale">
        <mesh position={[19.1, 0.16, 21.3]} rotation={[0, 0.45, 0]} receiveShadow>
          <boxGeometry args={[6.4, 0.1, 4.8]} />
          <meshStandardMaterial
            map={soilPbr.map}
            normalMap={soilPbr.normalMap}
            roughnessMap={soilPbr.roughnessMap}
            color="#9a8c7b"
            roughness={0.94}
          />
        </mesh>
        {/* Timber Boardwalk Bridge & Wide Seating Deck over Rain-Garden Swale */}
        <group position={[18.8, 0.27, 21.1]} rotation={[0, 0.45, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.65, 0.11, 5.4]} />
            <meshStandardMaterial
              map={woodPbr.map}
              normalMap={woodPbr.normalMap}
              roughnessMap={woodPbr.roughnessMap}
              roughness={0.8}
            />
          </mesh>
          <mesh position={[0, -0.09, -2.2]} castShadow>
            <boxGeometry args={[1.5, 0.12, 0.2]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.09, 2.2]} castShadow>
            <boxGeometry args={[1.5, 0.12, 0.2]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.45} />
          </mesh>
        </group>
        {/* Poly Haven CC0 Natural Boulders & Native Swale Grasses/Ferns */}
        {PARK_SWALE_ROCKS.map((r, idx) => (
          <Clone
            key={`swale-rock-${idx}`}
            object={rockScene}
            position={r.pos}
            rotation={[0, r.rot, 0]}
            scale={r.scale}
          />
        ))}
        {PARK_SWALE_PLANTS.map((pl, idx) => (
          <Clone
            key={`swale-plant-${idx}`}
            object={pl.kind === 'grass' ? grassScene : pl.kind === 'fern' ? fernScene : shrubScene}
            position={pl.pos}
            rotation={[0, pl.rot, 0]}
            scale={pl.scale}
          />
        ))}
      </group>

      {/* Outer Perimeter Concrete Sidewalk Rings */}
      {[
        [0, -72, 196, 36],
        [0, 72, 196, 36],
        [-72, 0, 36, 108],
        [72, 0, 36, 108],
      ].map(([x, z, w, d], idx) => (
        <mesh key={`outer-pad-${idx}`} position={[x, 0.07, z]} receiveShadow>
          <boxGeometry args={[w, 0.14, d]} />
          <meshStandardMaterial
            map={concretePbr.map}
            normalMap={concretePbr.normalMap}
            roughnessMap={concretePbr.roughnessMap}
            color="#d8dce0"
            roughness={0.88}
          />
        </mesh>
      ))}

      {/* Central Knowledge Plaza Fountain & Botanical Green Ring (Natural Greens & Soil) */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.14, 0]} receiveShadow>
          <cylinderGeometry args={[7.35, 7.55, 0.28, 56]} />
          <meshStandardMaterial
            map={brickPaverPbr.map}
            normalMap={brickPaverPbr.normalMap}
            roughnessMap={brickPaverPbr.roughnessMap}
            color="#e2d9cc"
            roughness={0.85}
          />
        </mesh>
        <mesh position={[0, 0.3, 0]} receiveShadow>
          <cylinderGeometry args={[5.6, 5.7, 0.08, 48]} />
          <meshStandardMaterial
            map={soilPbr.map}
            normalMap={soilPbr.normalMap}
            roughnessMap={soilPbr.roughnessMap}
            color="#7a6f5f"
            roughness={0.94}
          />
        </mesh>
        {fountainRingAngles.map((ang, idx) => (
          <group key={`f-garden-${idx}`}>
            <Clone
              object={idx % 2 === 0 ? shrubScene : fernScene}
              position={[Math.cos(ang) * 4.55, 0.34, Math.sin(ang) * 4.55]}
              rotation={[0, ang, 0]}
              scale={idx % 2 === 0 ? 1.0 : 1.15}
            />
            <Clone
              object={grassScene}
              position={[Math.cos(ang + 0.26) * 4.72, 0.34, Math.sin(ang + 0.26) * 4.72]}
              rotation={[0, ang + 0.5, 0]}
            />
          </group>
        ))}

        {/* Profiled Lathe Travertine Fountain Basin */}
        <mesh geometry={fountainBasinGeo} position={[0, 0.28, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={travertinePbr.map}
            normalMap={travertinePbr.normalMap}
            roughnessMap={travertinePbr.roughnessMap}
            roughness={0.76}
          />
        </mesh>

        {/* Reflective Shimmering Fountain Water */}
        <mesh position={[0, 0.88, 0]}>
          <cylinderGeometry args={[2.84, 2.84, 0.04, 48]} />
          <meshPhysicalMaterial
            color="#49a0c4"
            roughness={0.05}
            metalness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.04}
          />
        </mesh>

        {/* Subtle Water Jet Plumes */}
        {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((ang, idx) => (
          <mesh
            key={`jet-${idx}`}
            position={[Math.cos(ang) * 1.65, 1.32, Math.sin(ang) * 1.65]}
          >
            <cylinderGeometry args={[0.025, 0.06, 0.9, 8]} />
            <meshPhysicalMaterial
              color="#e0f2fe"
              transparent
              opacity={0.55}
              roughness={0.1}
            />
          </mesh>
        ))}

        {/* Sculptural Twisted Travertine Centerpiece */}
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.82, 0.95, 0.38, 24]} />
          <meshStandardMaterial
            map={travertinePbr.map}
            normalMap={travertinePbr.normalMap}
            roughness={0.72}
          />
        </mesh>
        <group position={[0, 1.18, 0]}>
          <mesh geometry={sculptureBladeGeo} position={[-0.08, 0, -0.14]} rotation={[0, 0.25, 0]} castShadow>
            <meshStandardMaterial
              map={travertinePbr.map}
              normalMap={travertinePbr.normalMap}
              roughness={0.68}
            />
          </mesh>
          <mesh
            geometry={sculptureBladeGeo}
            position={[0.12, 0, 0.14]}
            rotation={[0, Math.PI * 0.72, 0]}
            scale={[0.85, 0.88, 0.85]}
            castShadow
          >
            <meshStandardMaterial
              map={travertinePbr.map}
              normalMap={travertinePbr.normalMap}
              roughness={0.68}
            />
          </mesh>
        </group>
      </group>

      {/* Intersection Traffic Light Gantries + Pedestrian Crossing Signals */}
      {TRAFFIC_LIGHT_CORNERS.map((sig, idx) => (
        <group
          key={`traffic-light-${idx}`}
          position={[sig.pos[0], 0.17, sig.pos[1]]}
          rotation={[0, sig.rot, 0]}
        >
          <mesh position={[0, 2.35, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.13, 4.7, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[1.45, 4.55, 0]} castShadow>
            <boxGeometry args={[3.0, 0.12, 0.12]} />
            <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[2.3, 4.15, 0]} castShadow>
            <boxGeometry args={[0.32, 0.85, 0.24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} />
          </mesh>
          <mesh position={[2.3, 4.4, 0.13]}>
            <circleGeometry args={[0.08, 12]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[2.3, 4.16, 0.13]}>
            <circleGeometry args={[0.08, 12]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
          <mesh position={[2.3, 3.92, 0.13]}>
            <circleGeometry args={[0.08, 12]} />
            <meshStandardMaterial
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={idx % 2 === 0 ? 1.1 : 0.15}
            />
          </mesh>
          {/* Pedestrian Signal Head Mounted on Main Signal Post */}
          <mesh position={[0, 2.3, 0.16]} castShadow>
            <boxGeometry args={[0.26, 0.48, 0.2]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} />
          </mesh>
          <mesh position={[0, 2.41, 0.27]}>
            <planeGeometry args={[0.16, 0.16]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, 2.19, 0.27]}>
            <planeGeometry args={[0.16, 0.16]} />
            <meshStandardMaterial
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={idx % 2 === 0 ? 0.95 : 0.15}
            />
          </mesh>
        </group>
      ))}

      {/* Road & District Directional Signboards */}
      {ROAD_SIGNS.map((sign, idx) => (
        <group
          key={`road-sign-${idx}`}
          position={sign.pos}
          rotation={[0, sign.rotY, 0]}
        >
          <mesh position={[0, 1.35, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.05, 2.7, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.32} />
          </mesh>
          {sign.kind === 'direction' ? (
            <group position={[0, 2.3, 0]}>
              <mesh castShadow>
                <boxGeometry args={[1.15, 0.85, 0.05]} />
                <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.45} />
              </mesh>
              <mesh position={[0, 0, 0.03]}>
                <planeGeometry args={[1.12, 0.82]} />
                <meshStandardMaterial map={directionSignTex} roughness={0.45} />
              </mesh>
            </group>
          ) : (
            <group position={[0, 2.35, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.56, 0.56, 0.04]} />
                <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0, 0.024]}>
                <planeGeometry args={[0.54, 0.54]} />
                <meshStandardMaterial
                  map={sign.kind === 'speed' ? speedSignTex : crossingSignTex}
                  roughness={0.45}
                />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Modern Architectural Bus Stop Shelters */}
      {BUS_STOPS.map((stop, idx) => (
        <group key={`bus-stop-${idx}`} position={stop.pos} rotation={[0, stop.rot, 0]}>
          {[-1.6, 1.6].map((px, pIdx) => (
            <mesh key={`bs-post-${pIdx}`} position={[px, 1.25, -0.55]} castShadow>
              <cylinderGeometry args={[0.055, 0.06, 2.5, 10]} />
              <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
            </mesh>
          ))}
          <mesh position={[0, 1.25, -0.58]}>
            <boxGeometry args={[3.1, 2.0, 0.05]} />
            <meshPhysicalMaterial
              color="#bae6fd"
              transparent
              opacity={0.42}
              roughness={0.08}
              clearcoat={1}
            />
          </mesh>
          <mesh position={[0, 2.52, 0.15]} rotation={[0.06, 0, 0]} castShadow>
            <boxGeometry args={[3.6, 0.1, 1.7]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.62} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.45, -0.2]} castShadow>
            <boxGeometry args={[2.3, 0.08, 0.42]} />
            <meshStandardMaterial
              map={woodPbr.map}
              normalMap={woodPbr.normalMap}
              roughness={0.72}
            />
          </mesh>
          <mesh position={[1.85, 1.4, 0]} castShadow>
            <boxGeometry args={[0.14, 1.9, 0.95]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

useGLTF.preload('/assets/models/rock_09/rock_09_1k.gltf');
