import * as THREE from 'three';

// Deterministic pseudo-random for consistent textures
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function valueNoise2D(x: number, y: number, perm: number[]): number {
  const xi = Math.floor(x) & 255;
  const yi = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const aa = perm[(perm[xi] + yi) & 255] / 255;
  const ab = perm[(perm[xi] + ((yi + 1) & 255)) & 255] / 255;
  const ba = perm[(perm[(xi + 1) & 255] + yi) & 255] / 255;
  const bb = perm[(perm[(xi + 1) & 255] + ((yi + 1) & 255)) & 255] / 255;
  const x1 = aa + u * (ba - aa);
  const x2 = ab + u * (bb - ab);
  return x1 + v * (x2 - x1);
}

function createPerm(seed: number): number[] {
  const rng = mulberry32(seed);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  return p;
}

function fbm(x: number, y: number, perm: number[], octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise2D(x * freq, y * freq, perm);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

/**
 * Generates warm blush-ivory veined marble texture (Calacatta Rose).
 */
export function createMarbleTexture(
  width = 512,
  height = 512,
  seed = 42,
  tint: 'warm' | 'blush' = 'warm'
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  const img = ctx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);
  const perm = createPerm(seed);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * 5.0;
      const ny = (y / height) * 5.0;
      const n = fbm(nx, ny, perm, 5);
      const veinRaw = Math.sin((nx * 1.4 + ny * 0.9 + n * 4.2) * Math.PI);
      const vein = Math.pow(1 - Math.abs(veinRaw), 5.5);
      const fineVein = Math.pow(
        1 - Math.abs(Math.sin((nx * 3.1 - ny * 2.1 + n * 6.5) * Math.PI)),
        9
      );

      // Base pearl/ivory or blush-white marble
      const baseR = tint === 'blush' ? 252 : 253;
      const baseG = tint === 'blush' ? 243 : 249;
      const baseB = tint === 'blush' ? 246 : 246;

      // Subtle rose-taupe/champagne veins
      const vR = tint === 'blush' ? 210 : 196;
      const vG = tint === 'blush' ? 170 : 173;
      const vB = tint === 'blush' ? 182 : 175;

      const mix = Math.min(1, vein * 0.62 + fineVein * 0.35 + (n - 0.5) * 0.08);
      const idx = (y * width + x) * 4;
      img.data[idx] = Math.round(baseR + (vR - baseR) * mix);
      img.data[idx + 1] = Math.round(baseG + (vG - baseG) * mix);
      img.data[idx + 2] = Math.round(baseB + (vB - baseB) * mix);
      img.data[idx + 3] = 255;

      const bVal = Math.round(230 - mix * 70);
      bImg.data[idx] = bVal;
      bImg.data[idx + 1] = bVal;
      bImg.data[idx + 2] = bVal;
      bImg.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * Generates a delicate fluted vertical normal/bump map for classical marble columns.
 */
export function createFlutedBumpTexture(flutes = 20): THREE.CanvasTexture {
  const width = 512;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);

  for (let x = 0; x < width; x++) {
    const u = (x / width) * flutes;
    const f = u - Math.floor(u);
    // Concave flute profile with thin flat fillet between flutes
    let h = 255;
    if (f > 0.12 && f < 0.88) {
      const t = (f - 0.12) / 0.76;
      const curve = Math.sin(t * Math.PI);
      h = Math.round(255 - curve * 175);
    }
    for (let y = 0; y < height; y++) {
      const idx = (y * width + x) * 4;
      img.data[idx] = h;
      img.data[idx + 1] = h;
      img.data[idx + 2] = h;
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Generates soft translucent pink rose petal texture with subtle veins.
 */
export function createPetalTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0.0, '#ffeef3');
  grad.addColorStop(0.28, '#f9c2d4');
  grad.addColorStop(0.7, '#ec84a8');
  grad.addColorStop(1.0, '#df5c89');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle radiating organic veins
  ctx.strokeStyle = 'rgba(255, 240, 245, 0.25)';
  ctx.lineWidth = 1.4;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size);
    ctx.quadraticCurveTo(
      size * 0.5 + i * 10,
      size * 0.5,
      size * 0.5 + i * 24,
      0
    );
    ctx.stroke();
  }

  // Soft edge shimmer
  const edgeGrad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.45,
    size * 0.1,
    size * 0.5,
    size * 0.45,
    size * 0.65
  );
  edgeGrad.addColorStop(0, 'rgba(255,255,255,0.22)');
  edgeGrad.addColorStop(1, 'rgba(220,90,135,0.18)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a soft billowing radial cloud alpha sprite texture.
 */
export function createCloudSpriteTexture(seed = 11): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(seed);

  ctx.clearRect(0, 0, size, size);
  for (let i = 0; i < 18; i++) {
    const cx = size * (0.28 + rng() * 0.44);
    const cy = size * (0.35 + rng() * 0.34);
    const r = size * (0.16 + rng() * 0.2);
    const grad = ctx.createRadialGradient(cx, cy - r * 0.15, 0, cx, cy, r);
    const warm = i % 3 === 0;
    grad.addColorStop(0, warm ? 'rgba(255, 250, 246, 0.38)' : 'rgba(255, 232, 240, 0.34)');
    grad.addColorStop(0.55, 'rgba(252, 218, 230, 0.16)');
    grad.addColorStop(1, 'rgba(252, 218, 230, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates soft sparkle star texture for crystal heart glints.
 */
export function createSparkleTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  ctx.clearRect(0, 0, size, size);
  const radial = ctx.createRadialGradient(half, half, 0, half, half, half);
  radial.addColorStop(0, 'rgba(255,255,255,1)');
  radial.addColorStop(0.18, 'rgba(255,235,244,0.85)');
  radial.addColorStop(0.5, 'rgba(255,180,210,0.22)');
  radial.addColorStop(1, 'rgba(255,180,210,0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, size, size);

  // Subtle 4-point star flare
  ctx.save();
  ctx.translate(half, half);
  for (let i = 0; i < 2; i++) {
    ctx.rotate((i * Math.PI) / 2);
    const flare = ctx.createLinearGradient(-half, 0, half, 0);
    flare.addColorStop(0, 'rgba(255,255,255,0)');
    flare.addColorStop(0.5, 'rgba(255,255,255,0.92)');
    flare.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = flare;
    ctx.fillRect(-half, -1.8, size, 3.6);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates subtle radial water ripple normal map for realistic animated water.
 */
export function createWaterNormalTexture(size = 512, seed = 77): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const perm = createPerm(seed);

  const hAt = (x: number, y: number) => {
    const nx = ((x % size) + size) % size / size;
    const ny = ((y % size) + size) % size / size;
    // Periodic multi-wave + noise blend
    const w1 = Math.sin(nx * Math.PI * 6 + ny * Math.PI * 4) * 0.25;
    const w2 = Math.cos(nx * Math.PI * 10 - ny * Math.PI * 8) * 0.16;
    const w3 = Math.sin(ny * Math.PI * 14 + nx * Math.PI * 2) * 0.18;
    const n = fbm(nx * 6, ny * 6, perm, 3) * 0.4;
    return w1 + w2 + w3 + n;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (hAt(x + 1, y) - hAt(x - 1, y)) * 1.4;
      const dy = (hAt(x, y + 1) - hAt(x, y - 1)) * 1.4;
      const len = Math.sqrt(dx * dx + dy * dy + 1);
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}
