import { Clone, useGLTF } from '@react-three/drei';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { BENCHES, STREETLIGHTS, TREES } from '../../data/cityLayout';
import { useNormalizedStaticGltf } from '../../utils/assetLoader';
import { useAmbientCgPbr } from '../../utils/pbrTextures';

const PLAZA_BOLLARD_COUNT = 12;

const PLANTER_LOCATIONS: Array<{ pos: [number, number, number]; rot: number }> = [
  { pos: [-13.2, 0.17, -14.8], rot: Math.PI / 4 },
  { pos: [-14.8, 0.17, -13.2], rot: Math.PI / 4 },
  { pos: [13.2, 0.17, -14.8], rot: -Math.PI / 4 },
  { pos: [14.8, 0.17, -13.2], rot: -Math.PI / 4 },
  { pos: [-13.2, 0.17, 14.8], rot: Math.PI * 0.75 },
  { pos: [-14.8, 0.17, 13.2], rot: Math.PI * 0.75 },
];

const SHRUB_CLUSTERS: Array<{ pos: [number, number, number]; scale: number; rot: number }> = [
  { pos: [12.4, 0.2, 16.5], scale: 1.2, rot: 0.6 },
  { pos: [14.0, 0.2, 29.2], scale: 1.25, rot: 2.5 },
  { pos: [-15.8, 0.2, -16.2], scale: 1.15, rot: 1.1 },
  { pos: [-12.8, 0.2, -19.2], scale: 1.1, rot: 0.3 },
  { pos: [-19.2, 0.2, -12.8], scale: 1.1, rot: 1.9 },
  { pos: [-15.8, 0.2, 16.2], scale: 1.15, rot: 0.4 },
  { pos: [16.0, 0.2, -15.8], scale: 1.15, rot: 2.0 },
  { pos: [14.2, 0.2, 18.8], scale: 1.15, rot: 0.5 },
  { pos: [-13.6, 0.2, -13.6], scale: 1.2, rot: 0.7 },
  { pos: [-13.6, 0.2, 13.6], scale: 1.18, rot: 1.9 },
  { pos: [13.6, 0.2, -13.6], scale: 1.18, rot: 2.6 },
];

const HYDRANT_LOCATIONS: Array<{ pos: [number, number, number]; rot: number }> = [
  { pos: [-6.5, 0.175, -26.5], rot: Math.PI / 2 },
  { pos: [6.5, 0.175, 29.5], rot: -Math.PI / 2 },
  { pos: [-26.5, 0.175, 6.5], rot: Math.PI },
  { pos: [27.5, 0.175, -6.5], rot: 0 },
];

const TRASH_CAN_LOCATIONS: Array<{ pos: [number, number, number]; rot: number }> = [
  { pos: [-6.9, 0.175, 22.8], rot: Math.PI / 2 },
  { pos: [22.8, 0.175, 6.9], rot: Math.PI },
  { pos: [-10.6, 0.175, -11.4], rot: Math.PI / 4 },
  { pos: [10.8, 0.175, -11.2], rot: -Math.PI / 4 },
  { pos: [16.6, 0.2, 18.4], rot: -Math.PI * 0.75 },
  { pos: [-11.2, 0.175, 11.4], rot: Math.PI * 0.75 },
];

const UTILITY_CABINETS: Array<{ pos: [number, number, number]; rot: number }> = [
  { pos: [9.8, 0.175, -37.2], rot: -Math.PI / 2 },
  { pos: [-9.8, 0.175, 37.5], rot: Math.PI / 2 },
  { pos: [37.2, 0.175, 9.8], rot: Math.PI },
];

const CORNER_BARRIERS: Array<{ pos: [number, number, number]; rot: number }> = [
  { pos: [-6.35, 0.175, -12.6], rot: 0 },
  { pos: [6.35, 0.175, 12.6], rot: 0 },
  { pos: [-12.6, 0.175, 6.35], rot: Math.PI / 2 },
  { pos: [12.6, 0.175, -6.35], rot: Math.PI / 2 },
];

function createUtilityPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, 232, 232);
    ctx.beginPath();
    ctx.moveTo(128, 12);
    ctx.lineTo(128, 244);
    ctx.stroke();

    // Vent louvers
    ctx.fillStyle = '#1e293b';
    for (let y = 160; y <= 216; y += 12) {
      ctx.fillRect(28, y, 76, 5);
      ctx.fillRect(152, y, 76, 5);
    }

    // Small yellow high-voltage warning triangle
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(66, 54);
    ctx.lineTo(90, 96);
    ctx.lineTo(42, 96);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Populates mature naturalistic trees in organic soil tree pits, evergreen & fern foliage,
 * Poly Haven streetlights, benches, fire hydrants, public bins, utility cabinets, and curb bollards.
 */
export function StreetDetails() {
  const soilPbr = useAmbientCgPbr('Ground048', 2, 2);

  const oakTree = useNormalizedStaticGltf('/assets/models/nature/oak-tree-light.glb', {
    targetHeight: 8.8,
  });
  const mapleTree = useNormalizedStaticGltf('/assets/models/nature/maple-tree.glb', {
    targetHeight: 7.4,
  });
  const willowTree = useNormalizedStaticGltf('/assets/models/nature/willow-tree.glb', {
    targetHeight: 8.0,
  });
  const cypressTree = useNormalizedStaticGltf('/assets/models/nature/cypress-tree.glb', {
    targetHeight: 7.6,
  });
  const birchTree = useNormalizedStaticGltf('/assets/models/nature/birch-grove-light.glb', {
    targetHeight: 7.2,
  });

  const streetLamp = useNormalizedStaticGltf(
    '/assets/models/street_lamp_01/street_lamp_01_1k.gltf',
    { targetHeight: 4.85 },
  );
  const benchScene = useNormalizedStaticGltf(
    '/assets/models/painted_wooden_bench/painted_wooden_bench_1k.gltf',
    { targetHeight: 1.05 },
  );
  const shrubScene = useNormalizedStaticGltf('/assets/models/shrub_04/shrub_04_1k.gltf', {
    targetHeight: 0.85,
  });
  const shrub03Scene = useNormalizedStaticGltf('/assets/models/shrub_03/shrub_03_1k.gltf', {
    targetHeight: 0.78,
  });
  const fernScene = useNormalizedStaticGltf('/assets/models/fern_02/fern_02_1k.gltf', {
    targetHeight: 0.48,
  });
  const grassScene = useNormalizedStaticGltf(
    '/assets/models/grass_medium_01/grass_medium_01_1k.gltf',
    { targetHeight: 0.44 },
  );
  const planterScene = useNormalizedStaticGltf(
    '/assets/models/planter_box_01/planter_box_01_1k.gltf',
    { targetHeight: 0.62 },
  );
  const coffeeCartScene = useNormalizedStaticGltf(
    '/assets/models/CoffeeCart_01/CoffeeCart_01_1k.gltf',
    { targetHeight: 1.72 },
  );
  const fireHydrantScene = useNormalizedStaticGltf(
    '/assets/models/fire_hydrant/fire_hydrant_1k.gltf',
    { targetHeight: 0.82 },
  );
  const trashCanScene = useNormalizedStaticGltf(
    '/assets/models/metal_trash_can/metal_trash_can_1k.gltf',
    { targetHeight: 0.86 },
  );
  const rockScene = useNormalizedStaticGltf('/assets/models/rock_09/rock_09_1k.gltf', {
    targetHeight: 0.36,
  });

  const utilityPanelTex = useMemo(() => createUtilityPanelTexture(), []);
  const bollardRef = useRef<THREE.InstancedMesh>(null);
  const treePitRimRef = useRef<THREE.InstancedMesh>(null);
  const treePitSoilRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    return () => {
      utilityPanelTex.dispose();
    };
  }, [utilityPanelTex]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    for (let i = 0; i < PLAZA_BOLLARD_COUNT; i++) {
      const angle = (i / PLAZA_BOLLARD_COUNT) * Math.PI * 2;
      const radius = 6.75;
      dummy.position.set(Math.cos(angle) * radius, 0.52, Math.sin(angle) * radius);
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bollardRef.current?.setMatrixAt(i, dummy.matrix);
    }
    if (bollardRef.current) bollardRef.current.instanceMatrix.needsUpdate = true;

    TREES.forEach((tree, i) => {
      const inLawn = Math.abs(tree.position[0]) > 10 && Math.abs(tree.position[2]) > 10;
      const baseY = inLawn ? 0.21 : 0.184;
      const pitScale = 0.85 * tree.scale;

      dummy.position.set(tree.position[0], baseY, tree.position[2]);
      dummy.rotation.set(0, (i * 0.7) % Math.PI, 0);
      dummy.scale.set(pitScale, 1, pitScale);
      dummy.updateMatrix();
      treePitRimRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tree.position[0], baseY + 0.01, tree.position[2]);
      dummy.scale.set(pitScale * 0.88, 1, pitScale * 0.88);
      dummy.updateMatrix();
      treePitSoilRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (treePitRimRef.current) treePitRimRef.current.instanceMatrix.needsUpdate = true;
    if (treePitSoilRef.current) treePitSoilRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group name="street-details">
      {/* Realistic CC0 Botanical Trees across 5 Natural Green Species */}
      {TREES.map((tree, idx) => {
        const treeModel =
          tree.variant === 'canopy'
            ? idx % 2 === 0
              ? oakTree
              : birchTree
            : tree.variant === 'cypress'
              ? idx % 2 === 0
                ? cypressTree
                : willowTree
              : mapleTree;
        const inLawn = Math.abs(tree.position[0]) > 10 && Math.abs(tree.position[2]) > 10;
        const baseY = inLawn ? 0.19 : 0.165;
        return (
          <Clone
            key={`real-tree-${idx}`}
            object={treeModel}
            position={[tree.position[0], baseY, tree.position[2]]}
            rotation={[0, (idx * 1.37) % (Math.PI * 2), 0]}
            scale={tree.scale}
          />
        );
      })}

      {/* Instanced Stone Tree-Pit Curbs & Ground048 Soil Mulch Transitions */}
      <instancedMesh
        ref={treePitRimRef}
        args={[undefined, undefined, TREES.length]}
        receiveShadow
      >
        <boxGeometry args={[1.48, 0.04, 1.48]} />
        <meshStandardMaterial color="#8b929b" roughness={0.85} />
      </instancedMesh>
      <instancedMesh
        ref={treePitSoilRef}
        args={[undefined, undefined, TREES.length]}
        receiveShadow
      >
        <cylinderGeometry args={[0.74, 0.78, 0.045, 16]} />
        <meshStandardMaterial
          map={soilPbr.map}
          normalMap={soilPbr.normalMap}
          roughnessMap={soilPbr.roughnessMap}
          roughness={0.95}
        />
      </instancedMesh>

      {/* Poly Haven CC0 Cast-Iron Boulevard Lampposts */}
      {STREETLIGHTS.map((light, idx) => (
        <group
          key={`real-lamp-${idx}`}
          position={[light.position[0], 0.16, light.position[2]]}
          rotation={[0, light.rotationY, 0]}
        >
          <Clone object={streetLamp} />
        </group>
      ))}

      {/* Poly Haven CC0 Wooden Benches */}
      {BENCHES.map((bench, idx) => (
        <Clone
          key={`cc0-bench-${idx}`}
          object={benchScene}
          position={bench.position}
          rotation={[0, bench.rotationY, 0]}
        />
      ))}

      {/* Poly Haven CC0 Planter Boxes */}
      {PLANTER_LOCATIONS.map((planter, idx) => (
        <Clone
          key={`cc0-planter-${idx}`}
          object={planterScene}
          position={planter.pos}
          rotation={[0, planter.rot, 0]}
        />
      ))}

      {/* Natural Green Shrubs, Ferns, Grass Tufts & Rock Accents */}
      {SHRUB_CLUSTERS.map((shrub, idx) => (
        <group key={`cc0-shrub-${idx}`}>
          <Clone
            object={idx % 2 === 0 ? shrubScene : shrub03Scene}
            position={shrub.pos}
            rotation={[0, shrub.rot, 0]}
            scale={shrub.scale}
          />
          <Clone
            object={grassScene}
            position={[shrub.pos[0] + 0.55, shrub.pos[1], shrub.pos[2] - 0.35]}
            rotation={[0, shrub.rot + 0.8, 0]}
          />
          <Clone
            object={fernScene}
            position={[shrub.pos[0] - 0.5, shrub.pos[1], shrub.pos[2] + 0.4]}
            rotation={[0, shrub.rot + 1.3, 0]}
          />
          {idx % 3 === 0 && (
            <Clone
              object={rockScene}
              position={[shrub.pos[0] + 0.2, shrub.pos[1] - 0.02, shrub.pos[2] + 0.52]}
              rotation={[0, shrub.rot, 0]}
            />
          )}
        </group>
      ))}

      {/* Poly Haven CC0 Fire Hydrants */}
      {HYDRANT_LOCATIONS.map((hyd, idx) => (
        <Clone
          key={`cc0-hydrant-${idx}`}
          object={fireHydrantScene}
          position={hyd.pos}
          rotation={[0, hyd.rot, 0]}
        />
      ))}

      {/* Poly Haven CC0 Public Metal Waste Bins */}
      {TRASH_CAN_LOCATIONS.map((bin, idx) => (
        <Clone
          key={`cc0-trash-${idx}`}
          object={trashCanScene}
          position={bin.pos}
          rotation={[0, bin.rot, 0]}
        />
      ))}

      {/* Street Utility & Power Distribution Cabinets */}
      {UTILITY_CABINETS.map((cab, idx) => (
        <group key={`utility-cab-${idx}`} position={cab.pos} rotation={[0, cab.rot, 0]}>
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <boxGeometry args={[1.05, 0.16, 0.72]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 1.16, 0.56]} />
            <meshStandardMaterial
              map={utilityPanelTex}
              roughness={0.55}
              metalness={0.45}
            />
          </mesh>
        </group>
      ))}

      {/* Roadside Steel Pedestrian Barrier Railings at Intersection Corners */}
      {CORNER_BARRIERS.map((bar, idx) => (
        <group key={`curb-barrier-${idx}`} position={bar.pos} rotation={[0, bar.rot, 0]}>
          {[-0.9, 0, 0.9].map((zOff, pIdx) => (
            <mesh key={`bp-${pIdx}`} position={[0, 0.45, zOff]} castShadow>
              <cylinderGeometry args={[0.032, 0.036, 0.9, 8]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.38} />
            </mesh>
          ))}
          <mesh position={[0, 0.82, 0]} castShadow>
            <boxGeometry args={[0.05, 0.06, 1.92]} />
            <meshStandardMaterial color="#eab308" metalness={0.35} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.48, 0]} castShadow>
            <boxGeometry args={[0.04, 0.045, 1.88]} />
            <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Poly Haven CC0 Coffee Cart */}
      <Clone
        object={coffeeCartScene}
        position={[17.2, 0.21, 16.0]}
        rotation={[0, -Math.PI * 0.75, 0]}
      />

      {/* Plaza Sandstone Bollards */}
      <instancedMesh
        ref={bollardRef}
        args={[undefined, undefined, PLAZA_BOLLARD_COUNT]}
        castShadow
      >
        <cylinderGeometry args={[0.12, 0.15, 0.84, 10]} />
        <meshStandardMaterial color="#cfc4b2" roughness={0.72} />
      </instancedMesh>
    </group>
  );
}

useGLTF.preload('/assets/models/nature/oak-tree-light.glb');
useGLTF.preload('/assets/models/nature/maple-tree.glb');
useGLTF.preload('/assets/models/nature/willow-tree.glb');
useGLTF.preload('/assets/models/nature/cypress-tree.glb');
useGLTF.preload('/assets/models/nature/birch-grove-light.glb');
useGLTF.preload('/assets/models/street_lamp_01/street_lamp_01_1k.gltf');
useGLTF.preload('/assets/models/painted_wooden_bench/painted_wooden_bench_1k.gltf');
useGLTF.preload('/assets/models/shrub_04/shrub_04_1k.gltf');
useGLTF.preload('/assets/models/shrub_03/shrub_03_1k.gltf');
useGLTF.preload('/assets/models/fern_02/fern_02_1k.gltf');
useGLTF.preload('/assets/models/grass_medium_01/grass_medium_01_1k.gltf');
useGLTF.preload('/assets/models/planter_box_01/planter_box_01_1k.gltf');
useGLTF.preload('/assets/models/CoffeeCart_01/CoffeeCart_01_1k.gltf');
useGLTF.preload('/assets/models/fire_hydrant/fire_hydrant_1k.gltf');
useGLTF.preload('/assets/models/metal_trash_can/metal_trash_can_1k.gltf');
useGLTF.preload('/assets/models/rock_09/rock_09_1k.gltf');
