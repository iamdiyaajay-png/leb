import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface EyeLevelExplorerProps {
  initialPosition: [number, number, number];
  initialTarget: [number, number, number];
  resetKey: string;
}

const SQRT1_2 = Math.SQRT1_2;

/**
 * Transforms world (wx, wz) into University local coordinates (lx, lz)
 * so we can apply accurate doorway & courtyard wall boundaries.
 */
function worldToUniLocal(wx: number, wz: number): [number, number] {
  const dx = wx + 24;
  const dz = wz + 24;
  const lx = dx * SQRT1_2 - dz * SQRT1_2;
  const lz = dx * SQRT1_2 + dz * SQRT1_2;
  return [lx, lz];
}

/**
 * Prevents walking through solid University walls while keeping the courtyard,
 * entrance canopy, and double glass atrium doors (|lx| < 1.35) completely walkable.
 */
function isBlockedByUniversity(wx: number, wz: number): boolean {
  const [lx, lz] = worldToUniLocal(wx, wz);

  // Rear mechanical & solid interior back wall
  if (lz < -4.7 && lz > -8.2 && Math.abs(lx) < 12.0) return true;

  // Front glass curtain wall left & right of open entrance doorway (z ~ +1.5)
  if (lz > 1.05 && lz < 1.95 && Math.abs(lx) >= 1.35 && Math.abs(lx) < 5.0) {
    return true;
  }

  // Solid side walls of central atrium
  if (lz >= -4.8 && lz <= 1.6 && Math.abs(lx) > 4.2 && Math.abs(lx) < 5.1) {
    return true;
  }

  // Left & right hyphen connectors + academic wings (non-enterable)
  if (lz >= -5.6 && lz <= 1.2 && Math.abs(lx) >= 5.1 && Math.abs(lx) <= 14.2) {
    return true;
  }

  return false;
}

/**
 * Ground-level human eye-height explorer allowing WASD/Arrow movement across the
 * University courtyard, through the open glass entrance doors into the lobby,
 * plus click-drag look rotation.
 */
export function EyeLevelExplorer({
  initialPosition,
  initialTarget,
  resetKey,
}: EyeLevelExplorerProps) {
  const { camera, gl } = useThree();
  const keysRef = useRef<Set<string>>(new Set());
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetPosRef = useRef(new THREE.Vector3(...initialPosition));
  const eulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));

  useEffect(() => {
    const start = new THREE.Vector3(...initialPosition);
    const lookAt = new THREE.Vector3(...initialTarget);
    const dir = lookAt.clone().sub(start).normalize();

    yawRef.current = Math.atan2(-dir.x, -dir.z);
    pitchRef.current = Math.asin(THREE.MathUtils.clamp(dir.y, -0.6, 0.6));
    targetPosRef.current.copy(start);

    camera.position.copy(start);
    eulerRef.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(eulerRef.current);
  }, [camera, initialPosition, initialTarget, resetKey]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      yawRef.current += dx * 0.0038;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current + dy * 0.0032,
        -0.55,
        0.65,
      );
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const keys = keysRef.current;

    const forwardInput =
      (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
      (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
    const strafeInput =
      (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
      (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);

    if (forwardInput !== 0 || strafeInput !== 0) {
      const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 6.8 : 4.2;
      const sinY = Math.sin(yawRef.current);
      const cosY = Math.cos(yawRef.current);

      const moveX = -sinY * forwardInput + cosY * strafeInput;
      const moveZ = -cosY * forwardInput - sinY * strafeInput;
      const len = Math.hypot(moveX, moveZ) || 1;

      const nextX = THREE.MathUtils.clamp(
        targetPosRef.current.x + (moveX / len) * speed * dt,
        -44,
        44,
      );
      const nextZ = THREE.MathUtils.clamp(
        targetPosRef.current.z + (moveZ / len) * speed * dt,
        -44,
        44,
      );

      if (!isBlockedByUniversity(nextX, targetPosRef.current.z)) {
        targetPosRef.current.x = nextX;
      }
      if (!isBlockedByUniversity(targetPosRef.current.x, nextZ)) {
        targetPosRef.current.z = nextZ;
      }
    }

    // Match subtle ground elevation on campus terrace/lobby vs. street level
    const [lx, lz] = worldToUniLocal(targetPosRef.current.x, targetPosRef.current.z);
    const onCampusQuad = Math.abs(lx) < 14.5 && lz > -7.5 && lz < 13.5;
    const desiredEyeY = onCampusQuad ? 1.98 : 1.72;
    targetPosRef.current.y = THREE.MathUtils.lerp(
      targetPosRef.current.y,
      desiredEyeY,
      1 - Math.exp(-8 * dt),
    );

    camera.position.lerp(targetPosRef.current, 1 - Math.exp(-12 * dt));
    eulerRef.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(eulerRef.current);
  });

  return null;
}
