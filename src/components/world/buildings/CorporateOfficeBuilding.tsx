import { useEffect, useMemo } from 'react';
import type { LandmarkId } from '../../../types/world';
import { useAmbientCgPbr } from '../../../utils/pbrTextures';
import { createSignageTexture } from '../../../utils/proceduralTextures';
import { GlassStoryVolume, RooftopGardenSolar } from './ArchitecturalParts';

interface CorporateOfficeBuildingProps {
  isSelected: boolean;
  onSelect: (id: LandmarkId) => void;
}

/**
 * Apex Corporate Tower (NE Quarter).
 * Reference-aligned modern Indian IT park & corporate complex with travertine ground colonnade,
 * angled structural shear fins, transparent reflective glass floors, rooftop garden, and solar canopy.
 */
export function CorporateOfficeBuilding({
  isSelected,
  onSelect,
}: CorporateOfficeBuildingProps) {
  const travertinePbr = useAmbientCgPbr('Travertine005', 3, 2);

  const signMap = useMemo(
    () =>
      createSignageTexture(
        'APEX CORP TOWER',
        'ENTERPRISE ZONE • NE QUARTER',
        '#f8fafc',
        '#0f172a',
        '#0284c7',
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
      name="corporate-office-building"
      position={[24, 0.2, -24]}
      rotation={[0, -Math.PI / 4, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect('corporate');
      }}
    >
      {/* Travertine & stone entry terrace */}
      <mesh position={[0, 0.12, 0.8]} receiveShadow>
        <boxGeometry args={[20.0, 0.24, 17.0]} />
        <meshStandardMaterial
          map={travertinePbr.map}
          normalMap={travertinePbr.normalMap}
          roughnessMap={travertinePbr.roughnessMap}
          roughness={0.82}
        />
      </mesh>

      {/* Ground-floor recessed glass lobby + travertine colonnade walkway */}
      <mesh position={[0, 2.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[14.2, 3.7, 11.4]} />
        <meshPhysicalMaterial
          color="#82b8d9"
          transparent
          opacity={0.5}
          roughness={0.08}
          metalness={0.22}
          clearcoat={1}
        />
      </mesh>
      <mesh position={[0, 2.0, 0]}>
        <boxGeometry args={[8.5, 3.6, 6.2]} />
        <meshStandardMaterial color="#e5ddd0" roughness={0.8} />
      </mesh>

      {/* Perimeter Travertine Colonnade Columns */}
      {[-7.4, -4.4, -1.5, 1.5, 4.4, 7.4].map((cx, idx) => (
        <group key={`corp-col-${idx}`}>
          <mesh position={[cx, 2.05, 6.35]} castShadow>
            <boxGeometry args={[0.52, 3.75, 0.52]} />
            <meshStandardMaterial
              map={travertinePbr.map}
              normalMap={travertinePbr.normalMap}
              roughness={0.75}
            />
          </mesh>
          <mesh position={[cx, 2.05, -6.35]} castShadow>
            <boxGeometry args={[0.52, 3.75, 0.52]} />
            <meshStandardMaterial
              map={travertinePbr.map}
              normalMap={travertinePbr.normalMap}
              roughness={0.75}
            />
          </mesh>
        </group>
      ))}

      {/* Second-floor podium deck overhang */}
      <mesh position={[0, 4.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[16.2, 0.36, 13.6]} />
        <meshStandardMaterial
          map={travertinePbr.map}
          normalMap={travertinePbr.normalMap}
          roughness={0.76}
        />
      </mesh>

      {/* Main 4-story transparent reflective glass tower volume */}
      <GlassStoryVolume
        width={15.0}
        depth={12.4}
        floors={4}
        floorHeight={3.25}
        baseY={4.23}
        mullionColor={isSelected ? '#334155' : '#475569'}
        glassTint="#bce1f5"
      />

      {/* Signature angled travertine structural shear fins (matching reference architecture) */}
      {[-1, 1].map((side, idx) => (
        <mesh
          key={`angled-fin-${idx}`}
          position={[side * 7.65, 10.6, 2.4]}
          rotation={[0.14, 0, 0]}
          castShadow
        >
          <boxGeometry args={[0.65, 13.4, 2.6]} />
          <meshStandardMaterial
            map={travertinePbr.map}
            normalMap={travertinePbr.normalMap}
            roughness={0.76}
          />
        </mesh>
      ))}

      {/* Mid-level setback executive floor + landscaped rooftop garden & solar canopy */}
      <RooftopGardenSolar
        width={15.2}
        depth={12.6}
        y={17.25}
        withPenthouse
        withSolarCanopy
      />

      {/* Corporate signage plaque on colonnade fascia */}
      <mesh position={[0, 4.12, 6.84]}>
        <planeGeometry args={[5.8, 1.1]} />
        <meshBasicMaterial map={signMap} />
      </mesh>
    </group>
  );
}
