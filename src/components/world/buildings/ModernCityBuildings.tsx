import { MODERN_CITY_BUILDINGS } from '../../../data/cityLayout';
import type { ModernBuildingSpec } from '../../../types/world';
import { useAmbientCgPbr, usePolyHavenPbr } from '../../../utils/pbrTextures';
import { GlassStoryVolume, RooftopGardenSolar } from './ArchitecturalParts';

interface BuildingItemProps {
  spec: ModernBuildingSpec;
  travertine: ReturnType<typeof useAmbientCgPbr>;
  sandstone: ReturnType<typeof usePolyHavenPbr>;
  plaster: ReturnType<typeof usePolyHavenPbr>;
  concrete: ReturnType<typeof usePolyHavenPbr>;
}

function ModernDistrictPavilion({
  spec,
  travertine,
  sandstone,
  plaster,
  concrete,
}: BuildingItemProps) {
  const { width, depth, position, style, height } = spec;
  const floors = Math.max(2, Math.min(5, Math.round(height / 4.2)));
  const floorHeight = 3.1;
  const podiumHeight = 3.2;

  const pierPbr =
    style === 'sandstone-commercial'
      ? sandstone
      : style === 'stepped-residential'
        ? plaster
        : style === 'tech-block'
          ? travertine
          : concrete;

  return (
    <group position={[position[0], 0.14, position[2]]}>
      {/* Ground-floor recessed glass retail/lobby + stone colonnade podium */}
      <mesh position={[0, podiumHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.8, podiumHeight, depth - 0.8]} />
        <meshPhysicalMaterial
          color="#7ab2d4"
          transparent
          opacity={0.5}
          roughness={0.09}
          clearcoat={1}
        />
      </mesh>
      {/* Structural corner piers */}
      {[
        [-width / 2 + 0.35, depth / 2 - 0.35],
        [width / 2 - 0.35, depth / 2 - 0.35],
        [-width / 2 + 0.35, -depth / 2 + 0.35],
        [width / 2 - 0.35, -depth / 2 + 0.35],
      ].map(([px, pz], idx) => (
        <mesh
          key={`pier-${idx}`}
          position={[px, (podiumHeight + floors * floorHeight) / 2, pz]}
          castShadow
        >
          <boxGeometry args={[0.95, podiumHeight + floors * floorHeight, 0.95]} />
          <meshStandardMaterial
            map={pierPbr.map}
            normalMap={pierPbr.normalMap}
            color={style === 'sandstone-commercial' ? '#deb892' : '#ece5d8'}
            roughness={0.8}
          />
        </mesh>
      ))}

      {/* Podium transfer slab */}
      <mesh position={[0, podiumHeight + 0.16, 0]} castShadow>
        <boxGeometry args={[width + 0.6, 0.32, depth + 0.6]} />
        <meshStandardMaterial
          map={travertine.map}
          normalMap={travertine.normalMap}
          roughness={0.78}
        />
      </mesh>

      {/* Transparent reflective glass upper stories with interior slabs */}
      <GlassStoryVolume
        width={width}
        depth={depth}
        floors={floors}
        floorHeight={floorHeight}
        baseY={podiumHeight + 0.32}
        mullionColor={style === 'sandstone-commercial' ? '#6f543e' : '#475569'}
      />

      {/* Protruding residential balconies for residential style */}
      {style === 'stepped-residential' &&
        Array.from({ length: floors }).map((_, idx) => (
          <mesh
            key={`res-balc-${idx}`}
            position={[0, podiumHeight + 0.45 + idx * floorHeight, depth / 2 + 0.42]}
            castShadow
          >
            <boxGeometry args={[width * 0.68, 0.24, 0.85]} />
            <meshStandardMaterial color="#ece5d8" roughness={0.72} />
          </mesh>
        ))}

      {/* Rooftop Garden & Solar Canopy on key towers/tech blocks */}
      <RooftopGardenSolar
        width={width}
        depth={depth}
        y={podiumHeight + 0.32 + floors * floorHeight}
        withPenthouse={style === 'glass-tower' || style === 'tech-block'}
        withSolarCanopy={style === 'glass-tower' || style === 'tech-block'}
      />
    </group>
  );
}

/**
 * Distant Indian sandstone cultural horizon monuments (inspired by the reference image's
 * background arch and tower silhouettes) framing the modern career district.
 */
function HeritageHorizonLandmarks({
  sandstone,
}: {
  sandstone: ReturnType<typeof usePolyHavenPbr>;
}) {
  return (
    <group name="heritage-horizon-landmarks">
      {/* Sandstone Memorial Arch in far West-Northwest horizon */}
      <group position={[-86, 0, -52]} rotation={[0, Math.PI * 0.2, 0]}>
        <mesh position={[-4.5, 9, 0]} castShadow>
          <boxGeometry args={[4.2, 18, 4.5]} />
          <meshStandardMaterial
            map={sandstone.map}
            normalMap={sandstone.normalMap}
            color="#d8b08a"
            roughness={0.84}
          />
        </mesh>
        <mesh position={[4.5, 9, 0]} castShadow>
          <boxGeometry args={[4.2, 18, 4.5]} />
          <meshStandardMaterial
            map={sandstone.map}
            normalMap={sandstone.normalMap}
            color="#d8b08a"
            roughness={0.84}
          />
        </mesh>
        <mesh position={[0, 17.5, 0]} castShadow>
          <boxGeometry args={[13.6, 5.2, 4.8]} />
          <meshStandardMaterial
            map={sandstone.map}
            normalMap={sandstone.normalMap}
            color="#cfa37b"
            roughness={0.84}
          />
        </mesh>
        <mesh position={[0, 20.6, 0]} castShadow>
          <boxGeometry args={[14.4, 1.1, 5.3]} />
          <meshStandardMaterial color="#e3c8ab" roughness={0.78} />
        </mesh>
      </group>

      {/* Sandstone Heritage Minar & Pavilion in far Northeast horizon */}
      <group position={[86, 0, -68]}>
        <mesh position={[0, 11, 0]} castShadow>
          <cylinderGeometry args={[2.2, 3.6, 22, 16]} />
          <meshStandardMaterial
            map={sandstone.map}
            normalMap={sandstone.normalMap}
            color="#c87b59"
            roughness={0.84}
          />
        </mesh>
        {[8, 15, 21].map((by, idx) => (
          <mesh key={`balc-${idx}`} position={[0, by, 0]} castShadow>
            <cylinderGeometry args={[3.4 - idx * 0.45, 3.0 - idx * 0.4, 0.7, 16]} />
            <meshStandardMaterial color="#e5cdb3" roughness={0.75} />
          </mesh>
        ))}
        <mesh position={[0, 26, 0]} castShadow>
          <cylinderGeometry args={[1.4, 2.1, 9, 16]} />
          <meshStandardMaterial color="#d49570" roughness={0.8} />
        </mesh>
        <mesh position={[0, 31.2, 0]} castShadow>
          <sphereGeometry args={[1.4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#efe6d8" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Surrounding modern Indian-international IT complexes, residential buildings with balconies,
 * rooftop gardens, solar canopies, and heritage horizon accents.
 */
export function ModernCityBuildings() {
  const travertine = useAmbientCgPbr('Travertine005', 2, 2);
  const sandstone = usePolyHavenPbr('sandstone_blocks_05', 2, 2);
  const plaster = usePolyHavenPbr('plaster_grey_04', 2, 2);
  const concrete = usePolyHavenPbr('brushed_concrete', 2, 2);

  return (
    <group name="modern-city-buildings">
      {MODERN_CITY_BUILDINGS.map((building) => (
        <ModernDistrictPavilion
          key={building.id}
          spec={building}
          travertine={travertine}
          sandstone={sandstone}
          plaster={plaster}
          concrete={concrete}
        />
      ))}
      <HeritageHorizonLandmarks sandstone={sandstone} />
    </group>
  );
}
