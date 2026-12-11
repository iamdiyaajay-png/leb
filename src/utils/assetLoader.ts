import { useAnimations, useGLTF } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

export interface NormalizedAssetOptions {
  /** Desired world-space height in meters. When omitted, preserves original GLTF height. */
  targetHeight?: number;
  /** Whether meshes inside the model cast and receive shadows. */
  shadows?: boolean;
}

/**
 * Prepares a cloned GLTF scene: hides exporter collider helper meshes,
 * enables shadow flags, normalizes scale to targetHeight, and grounds min.y to y = 0.
 */
function prepareNormalizedObject(
  source: THREE.Object3D,
  { targetHeight, shadows = true }: NormalizedAssetOptions = {},
): THREE.Object3D {
  const cloned = cloneSkeleton(source);

  cloned.traverse((obj) => {
    if (obj.name && /collider/i.test(obj.name)) {
      obj.visible = false;
    }
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = shadows;
      obj.receiveShadow = shadows;
    }
  });

  cloned.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(cloned);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scaleFactor =
    targetHeight && size.y > 0.0001 ? targetHeight / size.y : 1;

  const wrapper = new THREE.Group();
  cloned.scale.multiplyScalar(scaleFactor);
  cloned.position.set(
    -center.x * scaleFactor,
    -box.min.y * scaleFactor,
    -center.z * scaleFactor,
  );
  wrapper.add(cloned);
  return wrapper;
}

/**
 * Loads a static GLB/GLTF asset (with Draco & Meshopt support),
 * hides any embedded collider meshes, and normalizes scale & ground alignment.
 */
export function useNormalizedStaticGltf(
  url: string,
  options: NormalizedAssetOptions = {},
): THREE.Object3D {
  const gltf = useGLTF(url, true, true);
  const { targetHeight, shadows } = options;

  return useMemo(
    () => prepareNormalizedObject(gltf.scene, { targetHeight, shadows }),
    [gltf.scene, targetHeight, shadows],
  );
}

export interface ExternalAnimOptions extends NormalizedAssetOptions {
  /** Random start phase in seconds so walkers do not step in lockstep. */
  timeOffset?: number;
  /** Playback speed multiplier. */
  timeScale?: number;
  /** Optional CC0 backpack GLB URL mounted onto Bip01 Spine2. */
  backpackUrl?: string;
}

/**
 * Loads a rigged humanoid character GLB (Bip01 skeleton), optionally attaches a 3D backpack
 * onto Bip01 Spine2, and plays an external skeletal animation GLB clip.
 */
export function useRiggedHumanWithAnimation(
  characterUrl: string,
  animationUrl: string,
  options: ExternalAnimOptions = {},
) {
  const charGltf = useGLTF(characterUrl, true, true);
  const animGltf = useGLTF(animationUrl, true, true);
  const backpackGltf = useGLTF('/assets/models/props/backpack.glb', true, true);

  const {
    targetHeight = 1.72,
    shadows = true,
    timeOffset = 0,
    timeScale = 1,
    backpackUrl,
  } = options;

  const object = useMemo(() => {
    const root = prepareNormalizedObject(charGltf.scene, { targetHeight, shadows });

    if (backpackUrl) {
      root.updateMatrixWorld(true);
      const spineBone = root.getObjectByName('Bip01 Spine2');
      if (spineBone) {
        const pack = prepareNormalizedObject(backpackGltf.scene, {
          targetHeight: 0.44,
          shadows,
        });
        // Cancel spine bone's world orientation so backpack hangs upright behind shoulders
        const boneWorldQuat = new THREE.Quaternion();
        const boneWorldScale = new THREE.Vector3();
        spineBone.getWorldQuaternion(boneWorldQuat);
        spineBone.getWorldScale(boneWorldScale);

        const invBoneQuat = boneWorldQuat.clone().invert();
        pack.quaternion.copy(invBoneQuat);
        // Compensate wrapper scale applied to root
        const s = boneWorldScale.x > 0.0001 ? 1 / boneWorldScale.x : 1;
        pack.scale.setScalar(s);

        // Position slightly behind upper back & centered vertically on shoulders
        const worldOffset = new THREE.Vector3(0, -0.24, -0.15);
        worldOffset.applyQuaternion(invBoneQuat).multiplyScalar(s);
        pack.position.copy(worldOffset);

        spineBone.add(pack);
      }
    }

    return root;
  }, [charGltf.scene, backpackGltf.scene, backpackUrl, targetHeight, shadows]);

  const clips = useMemo(() => {
    return animGltf.animations.map((clip) => {
      const clonedClip = clip.clone();
      clonedClip.tracks = clonedClip.tracks.filter(
        (track) =>
          !/^(RootNode|Bip01|Bip01 Footsteps)\.position$/i.test(track.name) &&
          !/^Bip01 Pelvis\.position$/i.test(track.name),
      );
      return clonedClip;
    });
  }, [animGltf.animations]);

  const { actions, names, mixer } = useAnimations(clips, object);

  useEffect(() => {
    const firstClip = names[0];
    const action = firstClip ? actions[firstClip] : undefined;
    if (action) {
      action.reset().setEffectiveTimeScale(timeScale).fadeIn(0.2).play();
      if (timeOffset > 0) {
        mixer.update(timeOffset);
      }
    }
    return () => {
      action?.fadeOut(0.2);
    };
  }, [actions, names, mixer, timeOffset, timeScale]);

  return { object };
}
