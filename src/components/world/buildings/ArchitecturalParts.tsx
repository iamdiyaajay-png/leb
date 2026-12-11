import { Clone } from '@react-three/drei';
import { useMemo } from 'react';
import { useNormalizedStaticGltf } from '../../../utils/assetLoader';
import { useAmbientCgPbr } from '../../../utils/pbrTextures';

interface GlassStoryVolumeProps {
  width: number;
  depth: number;
  floors: number;
  floorHeight?: number;
  baseY: number;
  mullionColor?: string;
  glassTint?: string;
  includeInteriorWarmth?: boolean;
  includeInteriorFurniture?: boolean;
}

/**
 * Reusable multi-storey curtain-wall glass volume with visible interior floor slabs,
 * structural columns, desks/furniture, warm linear ceiling lights, and 3D exterior mullions.
 */
export function GlassStoryVolume({
  width,
  depth,
  floors,
  floorHeight = 3.2,
  baseY,
  mullionColor = '#334155',
  glassTint = '#6aa7cc',
  includeInteriorWarmth = true,
  includeInteriorFurniture = false,
}: GlassStoryVolumeProps) {
  const totalHeight = floors * floorHeight;

  const mullionXs = useMemo(() => {
    const count = Math.max(2, Math.floor(width / 1.9));
    const list: number[] = [];
    for (let i = 1; i < count; i++) {
      list.push(-width / 2 + (i / count) * width);
    }
    return list;
  }, [width]);

  const mullionZs = useMemo(() => {
    const count = Math.max(2, Math.floor(depth / 2.2));
    const list: number[] = [];
    for (let i = 1; i < count; i++) {
      list.push(-depth / 2 + (i / count) * depth);
    }
    return list;
  }, [depth]);

  return (
    <group position={[0, baseY, 0]}>
      {/* Interior floor plates, linear lighting & occupied desks */}
      {Array.from({ length: floors }).map((_, fIdx) => {
        const y = fIdx * floorHeight;
        return (
          <group key={`floor-${fIdx}`} position={[0, y, 0]}>
            <mesh position={[0, 0.1, 0]} receiveShadow>
              <boxGeometry args={[width - 0.3, 0.2, depth - 0.3]} />
              <meshStandardMaterial color="#b8c0ca" roughness={0.85} />
            </mesh>
            {includeInteriorWarmth && (
              <>
                <mesh position={[0, floorHeight - 0.26, depth * 0.18]}>
                  <boxGeometry args={[width - 1.8, 0.06, 0.28]} />
                  <meshStandardMaterial
                    color="#fffbeb"
                    emissive="#fde68a"
                    emissiveIntensity={0.65}
                  />
                </mesh>
                <mesh position={[0, floorHeight - 0.26, -depth * 0.18]}>
                  <boxGeometry args={[width - 1.8, 0.06, 0.28]} />
                  <meshStandardMaterial
                    color="#fffbeb"
                    emissive="#fde68a"
                    emissiveIntensity={0.55}
                  />
                </mesh>
              </>
            )}
            {includeInteriorFurniture && width >= 6 && (
              <group position={[0, 0.2, 0]}>
                {[-width * 0.26, 0, width * 0.26].map((dx, dIdx) => (
                  <group key={`desk-${dIdx}`} position={[dx, 0, depth * 0.22]}>
                    <mesh position={[0, 0.38, 0]}>
                      <boxGeometry args={[1.35, 0.06, 0.72]} />
                      <meshStandardMaterial color="#a67c52" roughness={0.68} />
                    </mesh>
                    <mesh position={[0, 0.56, -0.14]}>
                      <boxGeometry args={[0.42, 0.28, 0.04]} />
                      <meshStandardMaterial
                        color="#1e293b"
                        emissive="#93c5fd"
                        emissiveIntensity={0.35}
                      />
                    </mesh>
                    <mesh position={[0, 0.26, 0.45]}>
                      <boxGeometry args={[0.44, 0.46, 0.44]} />
                      <meshStandardMaterial color="#334155" roughness={0.75} />
                    </mesh>
                  </group>
                ))}
              </group>
            )}
            {/* Exterior horizontal spandrel frame band */}
            <mesh position={[0, 0.14, 0]}>
              <boxGeometry args={[width + 0.08, 0.26, depth + 0.08]} />
              <meshStandardMaterial
                color={mullionColor}
                metalness={0.7}
                roughness={0.32}
              />
            </mesh>
          </group>
        );
      })}

      {/* Interior central service core */}
      <mesh position={[0, totalHeight / 2, 0]}>
        <boxGeometry args={[width * 0.34, totalHeight - 0.1, depth * 0.34]} />
        <meshStandardMaterial color="#c6bfb2" roughness={0.85} />
      </mesh>

      {/* Reflective Blue-Tinted Curtain-Wall Glass */}
      <mesh position={[0, totalHeight / 2, 0]}>
        <boxGeometry args={[width, totalHeight, depth]} />
        <meshPhysicalMaterial
          color={glassTint}
          transparent
          opacity={0.34}
          roughness={0.04}
          metalness={0.28}
          ior={1.52}
          clearcoat={1}
          clearcoatRoughness={0.04}
          reflectivity={0.98}
          envMapIntensity={1.9}
          depthWrite={false}
        />
      </mesh>

      {/* Vertical 3D mullions on front & back */}
      {mullionXs.map((mx, idx) => (
        <group key={`mx-${idx}`}>
          <mesh position={[mx, totalHeight / 2, depth / 2 + 0.02]}>
            <boxGeometry args={[0.08, totalHeight, 0.09]} />
            <meshStandardMaterial color={mullionColor} metalness={0.75} roughness={0.32} />
          </mesh>
          <mesh position={[mx, totalHeight / 2, -depth / 2 - 0.02]}>
            <boxGeometry args={[0.08, totalHeight, 0.09]} />
            <meshStandardMaterial color={mullionColor} metalness={0.75} roughness={0.32} />
          </mesh>
        </group>
      ))}

      {/* Vertical 3D mullions on left & right */}
      {mullionZs.map((mz, idx) => (
        <group key={`mz-${idx}`}>
          <mesh position={[width / 2 + 0.02, totalHeight / 2, mz]}>
            <boxGeometry args={[0.09, totalHeight, 0.08]} />
            <meshStandardMaterial color={mullionColor} metalness={0.75} roughness={0.32} />
          </mesh>
          <mesh position={[-width / 2 - 0.02, totalHeight / 2, mz]}>
            <boxGeometry args={[0.09, totalHeight, 0.08]} />
            <meshStandardMaterial color={mullionColor} metalness={0.75} roughness={0.32} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

interface RooftopGardenSolarProps {
  width: number;
  depth: number;
  y: number;
  withSolarCanopy?: boolean;
  withPenthouse?: boolean;
}

/**
 * Landscaped rooftop terrace garden featuring real CC0 shrubs & trees
 * topped by a cantilevered travertine-and-solar-panel roof canopy.
 */
export function RooftopGardenSolar({
  width,
  depth,
  y,
  withSolarCanopy = true,
  withPenthouse = true,
}: RooftopGardenSolarProps) {
  const travertinePbr = useAmbientCgPbr('Travertine005', 2, 2);
  const solarPbr = useAmbientCgPbr('SolarPanel003', 4, 2);
  const shrubScene = useNormalizedStaticGltf('/assets/models/shrub_04/shrub_04_1k.gltf', {
    targetHeight: 0.95,
  });
  const roofTreeScene = useNormalizedStaticGltf('/assets/models/nature/birch-grove-light.glb', {
    targetHeight: 2.9,
  });

  const shrubPositions: Array<[number, number, number]> = [
    [-width * 0.36, 0.28, depth * 0.38],
    [0, 0.28, depth * 0.39],
    [width * 0.36, 0.28, depth * 0.38],
    [-width * 0.38, 0.28, -depth * 0.35],
    [width * 0.38, 0.28, -depth * 0.35],
  ];

  return (
    <group position={[0, y, 0]}>
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.35, 0.28, depth + 0.35]} />
        <meshStandardMaterial
          map={travertinePbr.map}
          normalMap={travertinePbr.normalMap}
          roughness={0.78}
        />
      </mesh>
      <mesh position={[0, 0.29, 0]} receiveShadow>
        <boxGeometry args={[width - 0.7, 0.05, depth - 0.7]} />
        <meshStandardMaterial color="#4e8042" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.72, depth / 2 + 0.08]}>
        <boxGeometry args={[width + 0.1, 0.85, 0.07]} />
        <meshPhysicalMaterial
          color="#bae6fd"
          transparent
          opacity={0.42}
          roughness={0.08}
          clearcoat={1}
        />
      </mesh>

      {shrubPositions.map((pos, idx) => (
        <Clone key={`r-shrub-${idx}`} object={shrubScene} position={pos} rotation={[0, idx * 1.1, 0]} />
      ))}
      <Clone object={roofTreeScene} position={[-width * 0.28, 0.28, depth * 0.18]} />
      <Clone object={roofTreeScene} position={[width * 0.28, 0.28, -depth * 0.16]} rotation={[0, 1.4, 0]} />

      {withPenthouse && (
        <group position={[0, 0.3, 0]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <boxGeometry args={[width * 0.56, 2.2, depth * 0.52]} />
            <meshPhysicalMaterial
              color="#b6ddf0"
              transparent
              opacity={0.5}
              roughness={0.08}
              metalness={0.2}
              clearcoat={1}
            />
          </mesh>
          <mesh position={[0, 2.38, 0]} castShadow>
            <boxGeometry args={[width * 0.72, 0.22, depth * 0.68]} />
            <meshStandardMaterial color="#b38862" roughness={0.68} />
          </mesh>
          {withSolarCanopy && (
            <mesh position={[0, 2.66, 0]} rotation={[0.14, 0, 0]} castShadow>
              <boxGeometry args={[width * 0.66, 0.09, depth * 0.58]} />
              <meshStandardMaterial
                map={solarPbr.map}
                normalMap={solarPbr.normalMap}
                roughnessMap={solarPbr.roughnessMap}
                metalnessMap={solarPbr.metalnessMap}
                roughness={0.42}
                metalness={0.8}
              />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
}
