import { useEffect, useMemo } from 'react';
import type { LandmarkId } from '../../../types/world';
import { useAmbientCgPbr, usePolyHavenPbr } from '../../../utils/pbrTextures';
import { createSignageTexture } from '../../../utils/proceduralTextures';
import { GlassStoryVolume, RooftopGardenSolar } from './ArchitecturalParts';

interface TrainingCentreBuildingProps {
  isSelected: boolean;
  onSelect: (id: LandmarkId) => void;
}

/**
 * SkillWorks Training Centre (SW Quarter).
 * Contemporary Indian vocational campus with warm travertine & weathered-plaster colonnade,
 * full-height transparent glass studios, cedar timber sun-louvres, rooftop garden, and solar canopy.
 */
export function TrainingCentreBuilding({
  isSelected,
  onSelect,
}: TrainingCentreBuildingProps) {
  const plasterPbr = usePolyHavenPbr('plaster_grey_04', 3, 1.5);
  const travertinePbr = useAmbientCgPbr('Travertine005', 3, 2);

  const signMap = useMemo(
    () =>
      createSignageTexture(
        'SKILLWORKS CENTRE',
        'APPLIED TRAINING LABS • SW QUARTER',
        '#faf7f2',
        '#1e293b',
        '#c2593b',
      ),
    [],
  );

  useEffect(() => {
    return () => {
      signMap.dispose();
    };
  }, [signMap]);

  return (
    <group
      name="training-centre-building"
      position={[-24, 0.2, 24]}
      rotation={[0, Math.PI * 0.75, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('training');
      }}
    >
      {/* Travertine arrival terrace */}
      <mesh position={[0, 0.12, 1.2]} receiveShadow>
        <boxGeometry args={[20.4, 0.24, 15.8]} />
        <meshStandardMaterial
          map={travertinePbr.map}
          normalMap={travertinePbr.normalMap}
          roughness={0.84}
        />
      </mesh>

      {/* Ground-level terracotta/plaster workshop core + glazed front */}
      <mesh position={[-1.0, 2.0, -0.6]} castShadow receiveShadow>
        <boxGeometry args={[12.8, 3.6, 8.6]} />
        <meshStandardMaterial
          map={plasterPbr.map}
          normalMap={plasterPbr.normalMap}
          roughnessMap={plasterPbr.roughnessMap}
          color="#dfcab4"
          roughness={0.86}
        />
      </mesh>
      <mesh position={[0, 1.95, 4.05]}>
        <boxGeometry args={[11.2, 3.3, 0.7]} />
        <meshPhysicalMaterial
          color="#7ab3d4"
          transparent
          opacity={0.48}
          roughness={0.08}
          clearcoat={1}
        />
      </mesh>

      {/* Travertine ground colonnade columns */}
      {[-6.5, -3.9, -1.3, 1.3, 3.9, 6.5].map((cx, idx) => (
        <mesh key={`tr-col-${idx}`} position={[cx, 2.0, 5.15]} castShadow>
          <boxGeometry args={[0.45, 3.6, 0.45]} />
          <meshStandardMaterial
            map={travertinePbr.map}
            normalMap={travertinePbr.normalMap}
            roughness={0.74}
          />
        </mesh>
      ))}

      {/* Podium transfer slab */}
      <mesh position={[0, 3.95, 0.2]} castShadow>
        <boxGeometry args={[15.4, 0.34, 11.2]} />
        <meshStandardMaterial
          map={travertinePbr.map}
          normalMap={travertinePbr.normalMap}
          roughness={0.76}
        />
      </mesh>

      {/* Upper transparent glass workshop & design studio floors */}
      <GlassStoryVolume
        width={14.4}
        depth={10.0}
        floors={2}
        floorHeight={3.2}
        baseY={4.12}
        mullionColor={isSelected ? '#78350f' : '#57534e'}
        glassTint="#c6e3f2"
      />

      {/* Natural cedar timber solar louvres framing the upper studio */}
      {[-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4].map((louvreX, idx) => (
        <mesh key={`train-louvre-${idx}`} position={[louvreX, 7.3, 5.18]} castShadow>
          <boxGeometry args={[0.22, 6.2, 0.42]} />
          <meshStandardMaterial color="#b77548" roughness={0.68} />
        </mesh>
      ))}

      {/* Rooftop Terrace Garden & Solar Canopy */}
      <RooftopGardenSolar
        width={14.6}
        depth={10.2}
        y={10.52}
        withPenthouse
        withSolarCanopy
      />

      {/* Signage plaque */}
      <mesh position={[0, 4.02, 5.84]}>
        <planeGeometry args={[5.5, 1.1]} />
        <meshBasicMaterial map={signMap} />
      </mesh>
    </group>
  );
}
