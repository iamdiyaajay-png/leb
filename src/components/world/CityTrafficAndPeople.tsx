import { Clone, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import {
  useNormalizedStaticGltf,
  useRiggedHumanWithAnimation,
} from '../../utils/assetLoader';

const CHARACTER_MODELS = [
  '/assets/models/humans/female-adult-01.glb', // 0 (F)
  '/assets/models/humans/male-adult-01.glb',   // 1 (M)
  '/assets/models/humans/female-adult-02.glb', // 2 (F)
  '/assets/models/humans/male-adult-02.glb',   // 3 (M)
  '/assets/models/humans/female-adult-03.glb', // 4 (F)
  '/assets/models/humans/male-adult-03.glb',   // 5 (M)
  '/assets/models/humans/female-adult-04.glb', // 6 (F)
  '/assets/models/humans/male-adult-04.glb',   // 7 (M)
  '/assets/models/humans/female-adult-05.glb', // 8 (F)
  '/assets/models/humans/male-adult-05.glb',   // 9 (M)
  '/assets/models/humans/female-adult-06.glb', // 10 (F)
  '/assets/models/humans/male-adult-06.glb',   // 11 (M)
] as const;

const MALE_WALK_CLIP = '/assets/models/humans/m_walk_neutral_01.glb';
const FEMALE_WALK_CLIP = '/assets/models/humans/f_walk_neutral_01.glb';
const MALE_TALK_CLIP = '/assets/models/humans/m_gestic_talk_neutral_01.glb';
const FEMALE_TALK_CLIP = '/assets/models/humans/f_gestic_talk_neutral_01.glb';
const IDLE_CLIP = '/assets/models/humans/m_idle_neutral_01.glb';
const LOOK_IDLE_CLIP = '/assets/models/humans/m_idle_look_around_01.glb';
const THOUGHTFUL_CLIP = '/assets/models/humans/m_gestic_thoughtful_01.glb';
const BACKPACK_MODEL = '/assets/models/props/backpack.glb';

const SQRT1_2 = Math.SQRT1_2;

function uniToWorld(lx: number, y: number, lz: number): [number, number, number] {
  return [
    -24 + lx * SQRT1_2 + lz * SQRT1_2,
    y,
    -24 - lx * SQRT1_2 + lz * SQRT1_2,
  ];
}

interface WalkerSpec {
  id: string;
  modelIndex: number;
  start: [number, number, number];
  end: [number, number, number];
  speed: number;
  height: number;
  phase: number;
  timeOffset: number;
  hasBackpack?: boolean;
}

const WALKING_STUDENTS: WalkerSpec[] = [
  {
    id: 'uni-walk-1',
    modelIndex: 0,
    start: uniToWorld(-1.1, 0.34, 12.2),
    end: uniToWorld(-0.9, 0.34, 2.2),
    speed: 1.14,
    height: 1.66,
    phase: 0.15,
    timeOffset: 0.2,
    hasBackpack: true,
  },
  {
    id: 'uni-walk-2',
    modelIndex: 1,
    start: uniToWorld(1.1, 0.34, 2.4),
    end: uniToWorld(1.0, 0.34, 12.2),
    speed: 1.22,
    height: 1.76,
    phase: 0.45,
    timeOffset: 0.8,
    hasBackpack: true,
  },
  {
    id: 'uni-walk-3',
    modelIndex: 4,
    start: uniToWorld(-9.5, 0.34, 3.8),
    end: uniToWorld(9.5, 0.34, 3.8),
    speed: 1.18,
    height: 1.68,
    phase: 0.3,
    timeOffset: 1.1,
    hasBackpack: true,
  },
  {
    id: 'uni-walk-4',
    modelIndex: 5,
    start: uniToWorld(8.5, 0.34, 4.7),
    end: uniToWorld(-8.5, 0.34, 4.7),
    speed: 1.2,
    height: 1.77,
    phase: 0.62,
    timeOffset: 0.4,
    hasBackpack: true,
  },
  {
    id: 'uni-walk-5',
    modelIndex: 8,
    start: uniToWorld(-0.3, 0.34, 1.8),
    end: uniToWorld(-0.3, 0.34, -3.4),
    speed: 1.04,
    height: 1.65,
    phase: 0.4,
    timeOffset: 0.6,
    hasBackpack: true,
  },
  {
    id: 'uni-walk-6',
    modelIndex: 9,
    start: uniToWorld(-7.8, 0.34, 4.2),
    end: uniToWorld(0.6, 0.34, 10.4),
    speed: 1.12,
    height: 1.74,
    phase: 0.7,
    timeOffset: 1.4,
    hasBackpack: true,
  },
  {
    id: 'ave-walk-1',
    modelIndex: 10,
    start: [-8.2, 0.17, -29.0],
    end: [-8.2, 0.17, -14.2],
    speed: 1.18,
    height: 1.67,
    phase: 0.25,
    timeOffset: 0.5,
    hasBackpack: true,
  },
  {
    id: 'ave-walk-2',
    modelIndex: 11,
    start: [-14.2, 0.17, -8.2],
    end: [-31.0, 0.17, -8.2],
    speed: 1.22,
    height: 1.75,
    phase: 0.55,
    timeOffset: 0.9,
  },
];

interface StationarySpec {
  id: string;
  modelIndex: number;
  clip: 'idle' | 'look' | 'talk' | 'thoughtful';
  position: [number, number, number];
  rotationY: number;
  height: number;
  timeOffset: number;
  hasBackpack?: boolean;
}

const STATIONARY_STUDENTS: StationarySpec[] = [
  // Group of 3 students conversing near the left courtyard walkway
  {
    id: 'uni-talk-1',
    modelIndex: 2,
    clip: 'talk',
    position: uniToWorld(-3.6, 0.34, 5.4),
    rotationY: 1.4,
    height: 1.66,
    timeOffset: 0.3,
    hasBackpack: true,
  },
  {
    id: 'uni-talk-2',
    modelIndex: 3,
    clip: 'look',
    position: uniToWorld(-2.6, 0.34, 5.1),
    rotationY: -1.8,
    height: 1.76,
    timeOffset: 1.0,
    hasBackpack: true,
  },
  {
    id: 'uni-talk-3',
    modelIndex: 6,
    clip: 'idle',
    position: uniToWorld(-3.1, 0.34, 4.4),
    rotationY: 0.2,
    height: 1.67,
    timeOffset: 1.5,
    hasBackpack: true,
  },
  // Two students conversing near the entrance canopy & study tables
  {
    id: 'uni-talk-4',
    modelIndex: 7,
    clip: 'talk',
    position: uniToWorld(2.8, 0.34, 2.4),
    rotationY: -0.9,
    height: 1.75,
    timeOffset: 0.7,
    hasBackpack: true,
  },
  {
    id: 'uni-talk-5',
    modelIndex: 10,
    clip: 'thoughtful',
    position: uniToWorld(3.5, 0.34, 3.0),
    rotationY: 2.1,
    height: 1.66,
    timeOffset: 1.2,
    hasBackpack: true,
  },
  // Student reading the campus directory signpost
  {
    id: 'uni-dir-1',
    modelIndex: 9,
    clip: 'look',
    position: uniToWorld(2.1, 0.34, 10.6),
    rotationY: 1.1,
    height: 1.74,
    timeOffset: 0.9,
    hasBackpack: true,
  },
  // Student inside the ground lobby near the reception desk
  {
    id: 'uni-lobby-1',
    modelIndex: 11,
    clip: 'thoughtful',
    position: uniToWorld(-1.6, 0.36, -2.0),
    rotationY: 0.3,
    height: 1.74,
    timeOffset: 0.4,
    hasBackpack: true,
  },
];

interface MovingVehicleSpec {
  id: string;
  kind: 'tuk-tuk' | 'electric-car' | 'compact-car' | 'city-bus' | 'motorcycle';
  axis: 'ns' | 'ew';
  laneCoord: number;
  minPos: number;
  maxPos: number;
  speed: number;
  direction: 1 | -1;
  startPos: number;
}

const MOVING_VEHICLES: MovingVehicleSpec[] = [
  {
    id: 'mv-tuktuk-1',
    kind: 'tuk-tuk',
    axis: 'ns',
    laneCoord: -2.05,
    minPos: -42,
    maxPos: -15.5,
    speed: 5.0,
    direction: 1,
    startPos: -24,
  },
  {
    id: 'mv-bus-1',
    kind: 'city-bus',
    axis: 'ew',
    laneCoord: -2.15,
    minPos: -46,
    maxPos: -16.5,
    speed: 5.5,
    direction: -1,
    startPos: -26,
  },
  {
    id: 'mv-moto-1',
    kind: 'motorcycle',
    axis: 'ns',
    laneCoord: -4.2,
    minPos: -40,
    maxPos: -16,
    speed: 6.2,
    direction: -1,
    startPos: -19,
  },
  {
    id: 'mv-tuktuk-2',
    kind: 'tuk-tuk',
    axis: 'ew',
    laneCoord: 2.1,
    minPos: -42,
    maxPos: -15.5,
    speed: 5.2,
    direction: 1,
    startPos: -29,
  },
  {
    id: 'mv-ev-1',
    kind: 'electric-car',
    axis: 'ns',
    laneCoord: 2.05,
    minPos: 15.8,
    maxPos: 42,
    speed: 6.8,
    direction: -1,
    startPos: 28,
  },
  {
    id: 'mv-compact-1',
    kind: 'compact-car',
    axis: 'ew',
    laneCoord: -2.05,
    minPos: 15.8,
    maxPos: 42,
    speed: 6.5,
    direction: -1,
    startPos: 26,
  },
];

function WalkingStudent({ spec }: { spec: WalkerSpec }) {
  const isFemale = spec.modelIndex % 2 === 0;
  const { object } = useRiggedHumanWithAnimation(
    CHARACTER_MODELS[spec.modelIndex],
    isFemale ? FEMALE_WALK_CLIP : MALE_WALK_CLIP,
    {
      targetHeight: spec.height,
      timeOffset: spec.timeOffset,
      timeScale: spec.speed / 1.2,
      backpackUrl: spec.hasBackpack ? BACKPACK_MODEL : undefined,
    },
  );
  const groupRef = useRef<THREE.Group | null>(null);
  const progressRef = useRef(spec.phase);
  const dirRef = useRef<1 | -1>(1);

  useFrame((_, delta) => {
    const grp = groupRef.current;
    if (!grp) return;
    const dt = Math.min(delta, 0.05);
    const dx = spec.end[0] - spec.start[0];
    const dy = spec.end[1] - spec.start[1];
    const dz = spec.end[2] - spec.start[2];
    const dist = Math.hypot(dx, dz) || 1;

    let p = progressRef.current + (spec.speed / dist) * dirRef.current * dt;
    if (p >= 1) {
      p = 1;
      dirRef.current = -1;
    } else if (p <= 0) {
      p = 0;
      dirRef.current = 1;
    }
    progressRef.current = p;

    grp.position.set(
      spec.start[0] + dx * p,
      spec.start[1] + dy * p,
      spec.start[2] + dz * p,
    );
    grp.rotation.y = Math.atan2(dx * dirRef.current, dz * dirRef.current);
  });

  return (
    <group ref={groupRef} position={spec.start}>
      <primitive object={object} />
    </group>
  );
}

function StationaryStudent({ spec }: { spec: StationarySpec }) {
  const isFemale = spec.modelIndex % 2 === 0;
  const clipUrl =
    spec.clip === 'talk'
      ? isFemale
        ? FEMALE_TALK_CLIP
        : MALE_TALK_CLIP
      : spec.clip === 'look'
        ? LOOK_IDLE_CLIP
        : spec.clip === 'thoughtful'
          ? THOUGHTFUL_CLIP
          : IDLE_CLIP;

  const { object } = useRiggedHumanWithAnimation(
    CHARACTER_MODELS[spec.modelIndex],
    clipUrl,
    {
      targetHeight: spec.height,
      timeOffset: spec.timeOffset,
      timeScale: 0.9,
      backpackUrl: spec.hasBackpack ? BACKPACK_MODEL : undefined,
    },
  );

  return (
    <group position={spec.position} rotation={[0, spec.rotationY, 0]}>
      <primitive object={object} />
    </group>
  );
}

/**
 * Renders 12 distinct rigged student & civilian models with gender-matched walk/talk/idle
 * animations, CC0 backpacks, and realistic campus & street traffic.
 */
export function CityTrafficAndPeople() {
  const tukTuk = useNormalizedStaticGltf('/assets/models/vehicles/tuk-tuk.glb', {
    targetHeight: 1.72,
  });
  const cityBus = useNormalizedStaticGltf('/assets/models/vehicles/city-bus.glb', {
    targetHeight: 3.15,
  });
  const motorcycle = useNormalizedStaticGltf('/assets/models/vehicles/motorcycle-light.glb', {
    targetHeight: 1.15,
  });
  const electricCar = useNormalizedStaticGltf('/assets/models/vehicles/electric-car.glb', {
    targetHeight: 1.48,
  });
  const compactCar = useNormalizedStaticGltf('/assets/models/vehicles/compact-car.glb', {
    targetHeight: 1.45,
  });
  const eScooter = useNormalizedStaticGltf('/assets/models/vehicles/e-scooter.glb', {
    targetHeight: 1.05,
  });
  const coveredCar = useNormalizedStaticGltf('/assets/models/covered_car/covered_car_1k.gltf', {
    targetHeight: 1.48,
  });

  const vehicleRefs = useRef<Array<THREE.Group | null>>([]);
  const vehiclePositions = useRef<number[]>(MOVING_VEHICLES.map((v) => v.startPos));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    MOVING_VEHICLES.forEach((route, idx) => {
      const grp = vehicleRefs.current[idx];
      if (!grp) return;

      let pos = vehiclePositions.current[idx] + route.speed * route.direction * dt;
      if (route.direction === 1 && pos > route.maxPos) pos = route.minPos;
      if (route.direction === -1 && pos < route.minPos) pos = route.maxPos;
      vehiclePositions.current[idx] = pos;

      if (route.axis === 'ns') {
        grp.position.set(route.laneCoord, 0.03, pos);
        grp.rotation.y = route.direction === 1 ? 0 : Math.PI;
      } else {
        grp.position.set(pos, 0.03, route.laneCoord);
        grp.rotation.y = route.direction === 1 ? Math.PI / 2 : -Math.PI / 2;
      }
    });
  });

  return (
    <group name="city-traffic-and-people">
      {/* Parked Vehicles in Marked Roadside Parking Bays */}
      <Clone object={compactCar} position={[4.7, 0.03, 21.5]} rotation={[0, 0, 0]} />
      <Clone object={tukTuk} position={[4.7, 0.03, 27.5]} rotation={[0, 0.04, 0]} />
      <Clone object={motorcycle} position={[4.7, 0.03, 33.5]} rotation={[0, 0.14, 0]} />
      <Clone object={electricCar} position={[22.5, 0.03, -4.7]} rotation={[0, -Math.PI / 2, 0]} />
      <Clone object={coveredCar} position={[28.5, 0.03, -4.7]} rotation={[0, Math.PI / 2, 0]} />
      <Clone object={compactCar} position={[34.5, 0.03, -4.7]} rotation={[0, -Math.PI / 2, 0]} />
      <Clone object={eScooter} position={[-8.2, 0.178, -12.8]} rotation={[0, 0.65, 0]} />

      {MOVING_VEHICLES.map((route, idx) => {
        const model =
          route.kind === 'tuk-tuk'
            ? tukTuk
            : route.kind === 'city-bus'
              ? cityBus
              : route.kind === 'motorcycle'
                ? motorcycle
                : route.kind === 'electric-car'
                  ? electricCar
                  : compactCar;
        return (
          <group
            key={route.id}
            ref={(el) => {
              vehicleRefs.current[idx] = el;
            }}
          >
            <Clone object={model} />
          </group>
        );
      })}

      {WALKING_STUDENTS.map((walker) => (
        <WalkingStudent key={walker.id} spec={walker} />
      ))}
      {STATIONARY_STUDENTS.map((stat) => (
        <StationaryStudent key={stat.id} spec={stat} />
      ))}
    </group>
  );
}

CHARACTER_MODELS.forEach((url) => useGLTF.preload(url, true, true));
useGLTF.preload(MALE_WALK_CLIP, true, true);
useGLTF.preload(FEMALE_WALK_CLIP, true, true);
useGLTF.preload(MALE_TALK_CLIP, true, true);
useGLTF.preload(FEMALE_TALK_CLIP, true, true);
useGLTF.preload(IDLE_CLIP, true, true);
useGLTF.preload(LOOK_IDLE_CLIP, true, true);
useGLTF.preload(THOUGHTFUL_CLIP, true, true);
useGLTF.preload(BACKPACK_MODEL, true, true);
useGLTF.preload('/assets/models/vehicles/tuk-tuk.glb', true, true);
useGLTF.preload('/assets/models/vehicles/city-bus.glb', true, true);
useGLTF.preload('/assets/models/vehicles/motorcycle-light.glb', true, true);
useGLTF.preload('/assets/models/vehicles/electric-car.glb', true, true);
useGLTF.preload('/assets/models/vehicles/compact-car.glb', true, true);
useGLTF.preload('/assets/models/vehicles/e-scooter.glb', true, true);
useGLTF.preload('/assets/models/covered_car/covered_car_1k.gltf', true, true);
