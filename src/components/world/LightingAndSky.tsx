import { Environment, Lightformer } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunDirection;
  uniform vec3 uSunGlowColor;
  varying vec3 vWorldPosition;

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y, 0.0, 1.0);

    vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
    sky = mix(sky, uTopColor, smoothstep(0.22, 0.85, h));

    float sunDot = max(dot(dir, normalize(uSunDirection)), 0.0);
    float halo = pow(sunDot, 8.0) * 0.34 + pow(sunDot, 64.0) * 0.52;
    sky += uSunGlowColor * halo;

    gl_FragColor = vec4(sky, 1.0);
  }
`;

function createCloudPuffTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const drawPuff = (cx: number, cy: number, r: number, alpha: number) => {
      const grad = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
      grad.addColorStop(0, `rgba(255, 252, 246, ${alpha})`);
      grad.addColorStop(0.5, `rgba(246, 248, 252, ${alpha * 0.5})`);
      grad.addColorStop(1, 'rgba(246, 248, 252, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    };

    drawPuff(128, 134, 90, 0.58);
    drawPuff(82, 142, 66, 0.45);
    drawPuff(174, 140, 68, 0.45);
    drawPuff(112, 108, 60, 0.42);
    drawPuff(152, 110, 56, 0.38);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const CLOUD_CLUSTERS = [
  { id: 'c1', position: [-95, 68, -110] as [number, number, number], scale: [56, 22] as [number, number], speed: 0.4 },
  { id: 'c2', position: [-25, 76, -130] as [number, number, number], scale: [64, 24] as [number, number], speed: 0.32 },
  { id: 'c3', position: [65, 70, -118] as [number, number, number], scale: [52, 20] as [number, number], speed: 0.38 },
  { id: 'c4', position: [125, 66, -55] as [number, number, number], scale: [48, 18] as [number, number], speed: 0.46 },
  { id: 'c5', position: [-122, 72, -35] as [number, number, number], scale: [58, 22] as [number, number], speed: 0.36 },
  { id: 'c6', position: [15, 80, -68] as [number, number, number], scale: [46, 18] as [number, number], speed: 0.4 },
  { id: 'c7', position: [-75, 69, 45] as [number, number, number], scale: [50, 20] as [number, number], speed: 0.34 },
  { id: 'c8', position: [95, 72, 65] as [number, number, number], scale: [54, 22] as [number, number], speed: 0.42 },
  { id: 'c9', position: [-10, 67, 120] as [number, number, number], scale: [56, 22] as [number, number], speed: 0.3 },
];

/**
 * Warm golden-daylight atmosphere matching the contemporary Indian urban reference:
 * rich azure sky, sunlit clouds, warm directional sunlight, and an architectural reflection probe.
 */
export function LightingAndSky() {
  const cloudTex = useMemo(() => createCloudPuffTexture(), []);
  const cloudGroupRef = useRef<THREE.Group | null>(null);

  const skyUniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color('#2763b5') },
      uMidColor: { value: new THREE.Color('#64aee6') },
      uHorizonColor: { value: new THREE.Color('#e8e4da') },
      uSunDirection: { value: new THREE.Vector3(-76, 48, 42) },
      uSunGlowColor: { value: new THREE.Color('#ffe8bf') },
    }),
    [],
  );

  useEffect(() => {
    return () => {
      cloudTex.dispose();
    };
  }, [cloudTex]);

  useFrame((_, delta) => {
    if (!cloudGroupRef.current) return;
    cloudGroupRef.current.children.forEach((child, idx) => {
      const spec = CLOUD_CLUSTERS[idx];
      if (!spec) return;
      child.position.x += spec.speed * delta;
      if (child.position.x > 165) child.position.x = -165;
    });
  });

  return (
    <>
      <color attach="background" args={['#b8d8f0']} />
      <fog attach="fog" args={['#dde3e9', 135, 305]} />

      {/* Procedural Blue Sky Gradient Dome */}
      <mesh name="sky-dome" scale={[-1, 1, 1]}>
        <sphereGeometry args={[340, 32, 24]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
          uniforms={skyUniforms}
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
        />
      </mesh>

      {/* Soft Drifting Daylight Clouds */}
      <group ref={cloudGroupRef} name="sky-clouds">
        {CLOUD_CLUSTERS.map((cloud) => (
          <sprite
            key={cloud.id}
            position={cloud.position}
            scale={[cloud.scale[0], cloud.scale[1], 1]}
          >
            <spriteMaterial
              map={cloudTex}
              transparent
              opacity={0.72}
              depthWrite={false}
              fog={false}
            />
          </sprite>
        ))}
      </group>

      {/* Procedural Architectural Reflection Probe (sky, clouds, trees & campus lawns) */}
      <Environment resolution={256} frames={1} environmentIntensity={1.25}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#5ca4e6"
          position={[0, 16, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[60, 60, 1]}
        />
        <Lightformer
          form="circle"
          intensity={3.8}
          color="#fff4d8"
          position={[-16, 11, 9]}
          scale={11}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#f4f8fc"
          position={[8, 12, -16]}
          rotation={[Math.PI / 3, 0, 0]}
          scale={[28, 7, 1]}
        />
        {/* Sunlit green tree/lawn & architectural reflection bands for curtain-wall glass */}
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#679b47"
          position={[0, 0.5, 20]}
          rotation={[0, Math.PI, 0]}
          scale={[46, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.05}
          color="#c9b49a"
          position={[20, 2.2, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[42, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.85}
          color="#6c9a49"
          position={[0, -8, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[55, 55, 1]}
        />
      </Environment>

      {/* Balanced Natural Daylight Illumination (avoiding washed-out highlights) */}
      <ambientLight intensity={0.28} color="#f5f7fa" />
      <hemisphereLight args={['#b8daf8', '#8c806a', 0.82]} />

      {/* Warm Late-Afternoon Sunlight with Crisp Architectural, Tree & Streetlight Shadows */}
      <directionalLight
        position={[-70, 50, 42]}
        intensity={2.4}
        color="#ffe6c2"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={220}
        shadow-camera-left={-64}
        shadow-camera-right={64}
        shadow-camera-top={64}
        shadow-camera-bottom={-64}
        shadow-bias={-0.00025}
        shadow-normalBias={0.025}
        shadow-radius={2.6}
      />

      {/* Cool Sky Fill from Opposite Horizon */}
      <directionalLight
        position={[62, 44, -52]}
        intensity={0.62}
        color="#b8d8f8"
      />
    </>
  );
}
