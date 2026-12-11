import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { INITIAL_CAMERA_TARGET, LANDMARKS } from '../../data/cityLayout';
import type { CameraMode, LandmarkId } from '../../types/world';
import { CityTrafficAndPeople } from './CityTrafficAndPeople';
import { EyeLevelExplorer } from './EyeLevelExplorer';
import { GroundAndRoads } from './GroundAndRoads';
import { LightingAndSky } from './LightingAndSky';
import { StreetDetails } from './StreetDetails';
import { CorporateOfficeBuilding } from './buildings/CorporateOfficeBuilding';
import { ModernCityBuildings } from './buildings/ModernCityBuildings';
import { TrainingCentreBuilding } from './buildings/TrainingCentreBuilding';
import { UniversityBuilding } from './buildings/UniversityBuilding';

interface CityWorldProps {
  selectedLandmark: LandmarkId;
  cameraMode: CameraMode;
  focusRequestTick: number;
  onSelectLandmark: (id: LandmarkId) => void;
}

function AerialCameraController({
  selectedLandmark,
  focusRequestTick,
}: {
  selectedLandmark: LandmarkId;
  focusRequestTick: number;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const isTransitioningRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3());
  const desiredTargetRef = useRef(new THREE.Vector3());
  const { camera } = useThree();

  useEffect(() => {
    const landmark = LANDMARKS[selectedLandmark];
    desiredPosRef.current.set(...landmark.aerialPosition);
    desiredTargetRef.current.set(...landmark.aerialTarget);
    isTransitioningRef.current = true;
  }, [selectedLandmark, focusRequestTick]);

  useFrame((_, delta) => {
    if (!isTransitioningRef.current || !controlsRef.current) return;

    const step = 1 - Math.exp(-4.5 * delta);
    camera.position.lerp(desiredPosRef.current, step);
    controlsRef.current.target.lerp(desiredTargetRef.current, step);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPosRef.current) < 0.12 &&
      controlsRef.current.target.distanceTo(desiredTargetRef.current) < 0.12
    ) {
      isTransitioningRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={8}
      maxDistance={125}
      maxPolarAngle={Math.PI / 2 - 0.02}
      minPolarAngle={0.14}
      target={INITIAL_CAMERA_TARGET}
      onStart={() => {
        isTransitioningRef.current = false;
      }}
    />
  );
}

/**
 * Root 3D world scene supporting walkable human-eye-level campus exploration
 * as the main gameplay camera, plus an optional aerial inspection orbit mode.
 */
export function CityWorld({
  selectedLandmark,
  cameraMode,
  focusRequestTick,
  onSelectLandmark,
}: CityWorldProps) {
  const activeLandmark = LANDMARKS[selectedLandmark];

  return (
    <>
      <LightingAndSky />

      <GroundAndRoads />

      <UniversityBuilding
        isSelected={selectedLandmark === 'university'}
        onSelect={onSelectLandmark}
      />
      <CorporateOfficeBuilding
        isSelected={selectedLandmark === 'corporate'}
        onSelect={onSelectLandmark}
      />
      <TrainingCentreBuilding
        isSelected={selectedLandmark === 'training'}
        onSelect={onSelectLandmark}
      />

      <ModernCityBuildings />
      <StreetDetails />
      <CityTrafficAndPeople />

      {cameraMode === 'eye-level' ? (
        <EyeLevelExplorer
          initialPosition={activeLandmark.eyeLevelPosition}
          initialTarget={activeLandmark.eyeLevelTarget}
          resetKey={`${selectedLandmark}-${focusRequestTick}`}
        />
      ) : (
        <AerialCameraController
          selectedLandmark={selectedLandmark}
          focusRequestTick={focusRequestTick}
        />
      )}
    </>
  );
}
