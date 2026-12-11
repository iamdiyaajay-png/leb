import { useTexture } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface PbrMaterialMaps {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
  metalnessMap?: THREE.Texture;
}

function configureRepeat(
  tex: THREE.Texture,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
): THREE.Texture {
  const cloned = tex.clone();
  cloned.wrapS = THREE.RepeatWrapping;
  cloned.wrapT = THREE.RepeatWrapping;
  cloned.repeat.set(repeatX, repeatY);
  cloned.anisotropy = 8;
  cloned.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  cloned.needsUpdate = true;
  return cloned;
}

/**
 * Loads a local CC0 Poly Haven PBR texture set (Diffuse, Normal GL, Roughness)
 * with independent UV tiling for realistic world-scale surfaces.
 */
export function usePolyHavenPbr(
  assetId:
    | 'clean_asphalt'
    | 'brushed_concrete'
    | 'brick_pavement_02'
    | 'sandstone_blocks_05'
    | 'plaster_grey_04',
  repeatX = 1,
  repeatY = 1,
): PbrMaterialMaps {
  const [diff, nor, rough] = useTexture([
    `/assets/textures/${assetId}/${assetId}_diff_1k.jpg`,
    `/assets/textures/${assetId}/${assetId}_nor_1k.jpg`,
    `/assets/textures/${assetId}/${assetId}_rough_1k.jpg`,
  ]);

  const maps = useMemo(
    () => ({
      map: configureRepeat(diff, repeatX, repeatY, true),
      normalMap: configureRepeat(nor, repeatX, repeatY, false),
      roughnessMap: configureRepeat(rough, repeatX, repeatY, false),
    }),
    [diff, nor, rough, repeatX, repeatY],
  );

  useEffect(() => {
    return () => {
      maps.map.dispose();
      maps.normalMap.dispose();
      maps.roughnessMap.dispose();
    };
  }, [maps]);

  return maps;
}

export type AmbientCgAssetId =
  | 'Travertine005'
  | 'SolarPanel003'
  | 'Facade021A'
  | 'Concrete049'
  | 'Wood099'
  | 'PavingStones153'
  | 'Grass004'
  | 'Ground048'
  | 'Asphalt031';

/**
 * Loads a local CC0 ambientCG 1K-JPG PBR texture set (Color, NormalGL, Roughness, optional Metalness).
 */
export function useAmbientCgPbr(
  assetId: AmbientCgAssetId,
  repeatX = 1,
  repeatY = 1,
): PbrMaterialMaps {
  const hasMetalness = assetId === 'SolarPanel003' || assetId === 'Facade021A';
  const urls = hasMetalness
    ? [
        `/assets/textures/${assetId}/${assetId}_1K-JPG_Color.jpg`,
        `/assets/textures/${assetId}/${assetId}_1K-JPG_NormalGL.jpg`,
        `/assets/textures/${assetId}/${assetId}_1K-JPG_Roughness.jpg`,
        `/assets/textures/${assetId}/${assetId}_1K-JPG_Metalness.jpg`,
      ]
    : [
        `/assets/textures/${assetId}/${assetId}_1K-JPG_Color.jpg`,
        `/assets/textures/${assetId}/${assetId}_1K-JPG_NormalGL.jpg`,
        `/assets/textures/${assetId}/${assetId}_1K-JPG_Roughness.jpg`,
      ];

  const loaded = useTexture(urls);

  const maps = useMemo<PbrMaterialMaps>(() => {
    const [col, nor, rough, metal] = loaded;
    const result: PbrMaterialMaps = {
      map: configureRepeat(col, repeatX, repeatY, true),
      normalMap: configureRepeat(nor, repeatX, repeatY, false),
      roughnessMap: configureRepeat(rough, repeatX, repeatY, false),
    };
    if (hasMetalness && metal) {
      result.metalnessMap = configureRepeat(metal, repeatX, repeatY, false);
    }
    return result;
  }, [loaded, hasMetalness, repeatX, repeatY]);

  useEffect(() => {
    return () => {
      maps.map.dispose();
      maps.normalMap.dispose();
      maps.roughnessMap.dispose();
      maps.metalnessMap?.dispose();
    };
  }, [maps]);

  return maps;
}
