import * as THREE from 'three';

export interface FacadeTextureOptions {
  wallColor: string;
  spandrelColor: string;
  frameColor: string;
  glassColor: string;
  glassReflectColor: string;
  blindColor?: string;
  columns?: number;
  rows?: number;
  seedOffset?: number;
  hasWearGradient?: boolean;
}

export interface FacadeTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates paired albedo and roughness maps for multi-story architectural facades
 * with varied window mullions, interior curtains/blinds, subtle weathering near the base,
 * and glossy sky-reflecting glass panes.
 */
export function createFacadeTextureSet({
  wallColor,
  spandrelColor,
  frameColor,
  glassColor,
  glassReflectColor,
  blindColor = '#ede6d8',
  columns = 7,
  rows = 12,
  seedOffset = 1,
  hasWearGradient = true,
}: FacadeTextureOptions): FacadeTextureSet {
  const width = 512;
  const height = 1024;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const ctx = albedoCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d');

  if (ctx && rCtx) {
    ctx.fillStyle = wallColor;
    ctx.fillRect(0, 0, width, height);

    rCtx.fillStyle = 'rgb(218, 218, 218)';
    rCtx.fillRect(0, 0, width, height);

    let seed = 137 + seedOffset * 97;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    // Subtle stone/plaster surface mottling for realistic wear
    for (let i = 0; i < 900; i++) {
      const px = nextRand() * width;
      const py = nextRand() * height;
      const sz = 4 + nextRand() * 16;
      ctx.fillStyle = nextRand() > 0.5 ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.03)';
      ctx.fillRect(px, py, sz, sz * 0.6);
    }

    const padX = 22;
    const padY = 26;
    const cellW = (width - padX * 2) / columns;
    const cellH = (height - padY * 2) / rows;

    for (let r = 0; r < rows; r++) {
      const rowY = padY + r * cellH;

      // Floor slab spandrel band + overhang shadow
      ctx.fillStyle = spandrelColor;
      ctx.fillRect(0, rowY, width, 7);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      ctx.fillRect(0, rowY + 7, width, 4);

      for (let c = 0; c < columns; c++) {
        // Architectural variation: occasional wider twin bay or solid masonry pier
        if (seedOffset % 3 === 0 && r % 4 === 2 && c === Math.floor(columns / 2)) {
          continue;
        }

        const wx = padX + c * cellW + 5;
        const wy = rowY + 13;
        const ww = Math.max(10, cellW - 10);
        const wh = Math.max(14, cellH - 22);

        // Outer recess shadow + window frame
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
        ctx.fillStyle = frameColor;
        ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);

        // Sky-reflecting glass gradient
        const grad = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        grad.addColorStop(0, glassReflectColor);
        grad.addColorStop(0.5, glassColor);
        grad.addColorStop(1, glassColor);
        ctx.fillStyle = grad;
        ctx.fillRect(wx, wy, ww, wh);

        // Glossy glass roughness
        rCtx.fillStyle = 'rgb(34, 34, 34)';
        rCtx.fillRect(wx, wy, ww, wh);

        // Random interior blinds / warm office depth
        const roll = nextRand();
        if (roll > 0.68) {
          ctx.fillStyle = blindColor;
          ctx.fillRect(wx + 2, wy + 2, ww - 4, wh * (0.28 + nextRand() * 0.35));
        } else if (roll < 0.18) {
          ctx.fillStyle = 'rgba(253, 230, 138, 0.25)';
          ctx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
        }

        // Window sill highlight
        ctx.fillStyle = spandrelColor;
        ctx.fillRect(wx - 4, wy + wh + 2, ww + 8, 3);

        // Mullion bars
        if (ww > 22) {
          ctx.fillStyle = frameColor;
          ctx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
        }
        if (wh > 36) {
          ctx.fillStyle = frameColor;
          ctx.fillRect(wx, wy + wh * 0.34, ww, 2);
        }
      }
    }

    // Subtle rain/ground-splash weathering near lower stories & parapet
    if (hasWearGradient) {
      const bottomWear = ctx.createLinearGradient(0, height * 0.82, 0, height);
      bottomWear.addColorStop(0, 'rgba(40, 35, 28, 0)');
      bottomWear.addColorStop(1, 'rgba(40, 35, 28, 0.16)');
      ctx.fillStyle = bottomWear;
      ctx.fillRect(0, height * 0.82, width, height * 0.18);

      const topWear = ctx.createLinearGradient(0, 0, 0, 52);
      topWear.addColorStop(0, 'rgba(30, 30, 30, 0.12)');
      topWear.addColorStop(1, 'rgba(30, 30, 30, 0)');
      ctx.fillStyle = topWear;
      ctx.fillRect(0, 0, width, 52);
    }
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 8;

  return {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Generates an alpha-cutout botanical leaf cluster texture for realistic branching trees.
 */
export function createLeafClusterTexture(
  primaryColor = '#4d7c3f',
  highlightColor = '#6ea052',
  blossomColor?: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    let seed = 91;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    // Draw organic cluster of pointed leaves around center
    for (let i = 0; i < 68; i++) {
      const angle = nextRand() * Math.PI * 2;
      const dist = Math.pow(nextRand(), 0.65) * 92;
      const cx = 128 + Math.cos(angle) * dist;
      const cy = 128 + Math.sin(angle) * dist;
      const rx = 14 + nextRand() * 14;
      const ry = 7 + nextRand() * 7;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle + (nextRand() - 0.5) * 0.9);
      ctx.fillStyle = nextRand() > 0.42 ? primaryColor : highlightColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (blossomColor) {
      for (let i = 0; i < 18; i++) {
        const angle = nextRand() * Math.PI * 2;
        const dist = nextRand() * 82;
        const cx = 128 + Math.cos(angle) * dist;
        const cy = 128 + Math.sin(angle) * dist;
        ctx.fillStyle = blossomColor;
        ctx.beginPath();
        ctx.arc(cx, cy, 4 + nextRand() * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates a furrowed natural bark texture for tree trunks and branches.
 */
export function createBarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#5f4634';
    ctx.fillRect(0, 0, 128, 256);

    let seed = 313;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < 180; i++) {
      const x = nextRand() * 128;
      const y = nextRand() * 256;
      const h = 18 + nextRand() * 48;
      ctx.fillStyle = nextRand() > 0.5 ? 'rgba(35, 22, 14, 0.35)' : 'rgba(130, 102, 78, 0.28)';
      ctx.fillRect(x, y, 2 + nextRand() * 3, h);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an architectural signage plaque texture styled for daylight visibility.
 */
export function createSignageTexture(
  title: string,
  subtitle: string,
  bgColor = '#f4efe6',
  textColor = '#1e293b',
  accentColor = '#b45309',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = 'rgba(30, 41, 59, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 120);

    ctx.fillStyle = accentColor;
    ctx.fillRect(18, 22, 9, 84);

    ctx.fillStyle = textColor;
    ctx.font = 'bold 34px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 44, 50);

    ctx.fillStyle = accentColor;
    ctx.font = '600 18px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(subtitle, 44, 88);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
