/**
 * ============================================================================
 * PROCEDURAL 2D CANVAS TEXTURE GENERATOR (`src/three/textures.js`)
 * ============================================================================
 * Instead of loading external PNG/JPG image files, this module draws crisp
 * Roblox-style textures directly onto offscreen HTML5 `<canvas>` elements and
 * wraps them in `THREE.CanvasTexture`. Zero external image assets required!
 * ============================================================================
 */
import * as THREE from 'three';

/**
 * Generates a classic Roblox-style studded plastic texture using a 2D canvas.
 * Supports tiling via repeatX / repeatY so floors, walls, and furniture look authentically blocky.
 */
export function createStudTexture(baseColor, { repeatX = 4, repeatY = 4, studContrast = 0.14 } = {}) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Base plastic fill
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  // Subtle tile border groove
  ctx.strokeStyle = `rgba(0, 0, 0, ${studContrast * 0.65})`;
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, size - 3, size - 3);

  // 2x2 Roblox circular studs per tile
  const positions = [
    [size * 0.25, size * 0.25],
    [size * 0.75, size * 0.25],
    [size * 0.25, size * 0.75],
    [size * 0.75, size * 0.75]
  ];

  for (const [cx, cy] of positions) {
    const r = size * 0.16;

    // Drop shadow under stud
    ctx.beginPath();
    ctx.arc(cx + 2, cy + 3, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0, 0, 0, ${studContrast * 1.15})`;
    ctx.fill();

    // Stud body
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = baseColor;
    ctx.fill();

    // Top highlight ring
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${studContrast * 1.4})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Inner subtle bevel
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(0, 0, 0, ${studContrast * 0.45})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Generates warm blocky wood plank texture for the bedroom floor and cupboard trim.
 */
export function createWoodTexture(baseHex = '#a1623b', plankHex = '#854d2b', repeatX = 6, repeatY = 6) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const planks = 4;
  const h = size / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * h;
    ctx.fillStyle = i % 2 === 0 ? baseHex : plankHex;
    ctx.fillRect(0, y, size, h - 3);

    // Subtle wood grain lines
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y + h * 0.25, size, 2);
    ctx.fillRect(0, y + h * 0.65, size, 2);

    // Plank seam
    ctx.fillStyle = 'rgba(35, 18, 8, 0.35)';
    ctx.fillRect(0, y + h - 3, size, 3);

    // Vertical joint staggered
    const jointX = ((i * 97 + 40) % (size - 40)) + 20;
    ctx.fillRect(jointX, y, 3, h);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a vibrant studio checkerboard bedroom rug texture.
 */
export function createRugTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const cells = 8;
  const step = size / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const even = (x + y) % 2 === 0;
      ctx.fillStyle = even ? '#f8fafc' : '#dbeafe';
      ctx.fillRect(x * step, y * step, step, step);
    }
  }

  // Cheerful pastel macOS accent border
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, size - 14, size - 14);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates crisp Roblox-style friendly face texture for the blocky avatar head.
 */
export function createAvatarFaceTexture(skinHex = '#facc15') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, size, size);

  // Cute rosy cheeks
  ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
  ctx.beginPath();
  ctx.arc(64, 152, 20, 0, Math.PI * 2);
  ctx.arc(192, 152, 20, 0, Math.PI * 2);
  ctx.fill();

  // Classic Roblox oval eyes with shine
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(86, 108, 15, 22, 0, 0, Math.PI * 2);
  ctx.ellipse(170, 108, 15, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(91, 98, 5, 0, Math.PI * 2);
  ctx.arc(175, 98, 5, 0, Math.PI * 2);
  ctx.fill();

  // Happy Roblox smile
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 140, 42, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates crisp 2D canvas labels for Cupboard file spines, Shelf signs, Posters, and Monitor screens.
 */
export function createLabelTexture({
  title,
  subtitle = '',
  bg = '#1e293b',
  fg = '#f8fafc',
  accent = '#38bdf8',
  width = 512,
  height = 256,
  compact = false
}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  if (compact) {
    // Crisp thin accent bar for slim shelf label strips (avoids clipping text)
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, width, 6);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 8, width - 8, height - 12);

    ctx.fillStyle = fg;
    ctx.font = 'bold 30px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, width / 2, height * 0.56);
  } else {
    // Accent header strip
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, width, 24);

    // Inner border
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 34, width - 20, height - 44);

    // Title
    ctx.fillStyle = fg;
    ctx.font = 'bold 44px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, width / 2, subtitle ? height * 0.46 : height * 0.56);

    if (subtitle) {
      ctx.fillStyle = accent;
      ctx.font = 'bold 26px ui-monospace, monospace';
      ctx.fillText(subtitle, width / 2, height * 0.72);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a stylized glowing developer monitor screen texture.
 */
export function createMonitorTexture(mode = 'code') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, 512, 320);

  // Top bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 34);
  const dots = ['#ef4444', '#f59e0b', '#22c55e'];
  dots.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(22 + i * 20, 17, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  if (mode === 'code') {
    const lines = [
      { w: 180, c: '#38bdf8' },
      { w: 280, c: '#c084fc' },
      { w: 220, c: '#34d399' },
      { w: 340, c: '#f472b6' },
      { w: 150, c: '#fbbf24' },
      { w: 300, c: '#60a5fa' },
      { w: 240, c: '#34d399' },
      { w: 200, c: '#e2e8f0' }
    ];
    lines.forEach((line, idx) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(16, 56 + idx * 30, 20, 14);
      ctx.fillStyle = line.c;
      ctx.fillRect(52, 56 + idx * 30, line.w, 14);
    });
  } else {
    // 3D viewport preview screen
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 56, 456, 236);

    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(190, 118, 132, 112);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(224, 82, 64, 52);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px ui-monospace, monospace';
    ctx.fillText('SHUBHAM_3D.exe • 60 FPS', 42, 84);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a mini printed resume page texture for the 3D Golden Clipboard inside the cupboard.
 */
export function createResumePageTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(0, 0, 256, 340);

  // Header block
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(18, 22, 220, 44);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('SHUBHAM CV', 30, 50);

  // Lines
  const sections = [90, 108, 126, 158, 176, 194, 212, 244, 262, 280, 298];
  sections.forEach((y, i) => {
    ctx.fillStyle = i % 3 === 0 ? '#0284c7' : '#94a3b8';
    ctx.fillRect(20, y, i % 3 === 0 ? 130 : 200 - (i % 2) * 35, 8);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
