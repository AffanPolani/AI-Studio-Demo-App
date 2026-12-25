import * as THREE from 'three';
import type { ProductFinish } from '../data/storefront';

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.04,
    size / 2,
    size / 2,
    size * 0.48
  );
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
  gradient.addColorStop(0.35, 'rgba(0, 0, 0, 0.28)');
  gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.08)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const shade = 112 + Math.floor(Math.sin(y * 0.9) * 10 + (Math.random() - 0.5) * 24);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, size, 1);
  }

  // Subtle horizontal streaks
  for (let i = 0; i < 650; i++) {
    const y = Math.random() * size;
    const x = Math.random() * size;
    const w = 40 + Math.random() * 140;
    const v = Math.random() > 0.5 ? 165 : 95;
    ctx.fillStyle = `rgba(${v},${v},${v},0.16)`;
    ctx.fillRect(x, y, w, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = maxAnisotropy;
  // Linear space for bump/roughness data map
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createAcousticMeshTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, size, size);

  const step = 18;
  for (let row = 0; row < size / (step * 0.866) + 2; row++) {
    for (let col = 0; col < size / step + 2; col++) {
      const cx = col * step + (row % 2 === 1 ? step / 2 : 0);
      const cy = row * step * 0.866;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = '#07080a';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.5, 2.5);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createWatchDialTexture(
  finish: ProductFinish,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.46;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const isLightDial = finish.id === 'silver';
  const baseDark =
    finish.id === 'forest'
      ? '#162924'
      : finish.id === 'brass'
      ? '#1D1915'
      : '#14171C';
  const dialBg = isLightDial ? '#E6E4DD' : baseDark;
  const ink = isLightDial ? '#191C21' : '#EFECE4';
  const mutedInk = isLightDial ? 'rgba(25,28,33,0.52)' : 'rgba(239,236,228,0.5)';
  const accent = finish.id === 'brass' ? '#D4A85F' : '#C89B54';

  // Radial sunburst base
  const radGrad = ctx.createRadialGradient(cx - 40, cy - 50, 20, cx, cy, r * 1.15);
  radGrad.addColorStop(0, isLightDial ? '#F4F2EC' : '#252B33');
  radGrad.addColorStop(0.55, dialBg);
  radGrad.addColorStop(1, isLightDial ? '#CAC6BC' : '#0E1014');

  ctx.fillStyle = radGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle guilloche radial lines
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 180; i++) {
    ctx.rotate((Math.PI * 2) / 180);
    ctx.beginPath();
    ctx.moveTo(40, 0);
    ctx.lineTo(r * 0.96, 0);
    ctx.strokeStyle = isLightDial
      ? 'rgba(20,22,26,0.035)'
      : 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  // Outer minute chapter ring
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.91, 0, Math.PI * 2);
  ctx.strokeStyle = mutedInk;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
  ctx.strokeStyle = isLightDial ? 'rgba(25,28,33,0.18)' : 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Minute ticks & baton indices
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const inner = isHour ? r * 0.72 : r * 0.855;
    const outer = isHour ? r * 0.84 : r * 0.905;

    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.strokeStyle = isHour ? (i === 0 ? accent : ink) : mutedInk;
    ctx.lineWidth = isHour ? (i === 0 || i === 15 || i === 30 || i === 45 ? 10 : 6) : 2.2;
    ctx.stroke();
  }

  // Twin recessed chronograph sub-dials at 9 and 3 o'clock
  const subCenters = [
    { x: cx - r * 0.42, y: cy + r * 0.02, label: '60', subLabel: 'SEC' },
    { x: cx + r * 0.42, y: cy + r * 0.02, label: '30', subLabel: 'MIN' },
  ];
  for (const sub of subCenters) {
    const sr = r * 0.24;
    const sg = ctx.createRadialGradient(sub.x, sub.y, sr * 0.05, sub.x, sub.y, sr);
    sg.addColorStop(0, isLightDial ? '#D5D2C9' : '#0E1115');
    sg.addColorStop(1, isLightDial ? '#E9E7E0' : '#1E232A');
    ctx.beginPath();
    ctx.arc(sub.x, sub.y, sr, 0, Math.PI * 2);
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = isLightDial ? 'rgba(25,28,33,0.28)' : 'rgba(255,255,255,0.22)';
    ctx.stroke();

    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(sub.x + Math.cos(a) * (sr * 0.72), sub.y + Math.sin(a) * (sr * 0.72));
      ctx.lineTo(sub.x + Math.cos(a) * (sr * 0.9), sub.y + Math.sin(a) * (sr * 0.9));
      ctx.strokeStyle = ink;
      ctx.lineWidth = t % 3 === 0 ? 3.5 : 2;
      ctx.stroke();
    }

    ctx.fillStyle = mutedInk;
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sub.label, sub.x, sub.y - sr * 0.44);
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sub.subLabel, sub.x, sub.y + sr * 0.45);
  }

  // Brand & model typography
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.font = '600 44px "Fraunces", Georgia, serif';
  ctx.fillText('FORMA', cx, cy - r * 0.36);

  ctx.fillStyle = mutedInk;
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('CHRONO K-04', cx, cy - r * 0.22);

  ctx.fillStyle = accent;
  ctx.font = '500 19px "JetBrains Mono", monospace';
  ctx.fillText('AUTOMATIC · 62H', cx, cy + r * 0.44);

  // Date window at 6 o'clock
  ctx.fillStyle = isLightDial ? '#191C21' : '#EFECE4';
  ctx.fillRect(cx - 28, cy + r * 0.56, 56, 38);
  ctx.fillStyle = isLightDial ? '#F4F2EC' : '#14171C';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('25', cx, cy + r * 0.56 + 20);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createFragranceLabelTexture(
  finish: ProductFinish,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const width = 512;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const isDarkLabel = finish.id === 'obsidian' || finish.id === 'forest';
  ctx.fillStyle = isDarkLabel ? '#17191D' : '#F2EFE8';
  ctx.fillRect(0, 0, width, height);

  // Subtle recessed inner border
  ctx.strokeStyle = isDarkLabel ? 'rgba(212,168,95,0.45)' : 'rgba(24,24,27,0.22)';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  ctx.textAlign = 'center';
  ctx.fillStyle = isDarkLabel ? '#C8A366' : '#6A655C';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText('FORMA STUDIO', width / 2, 118);

  ctx.fillStyle = isDarkLabel ? '#F4F2EC' : '#18181B';
  ctx.font = '500 64px "Fraunces", Georgia, serif';
  ctx.fillText('Nocturne', width / 2, 275);

  ctx.fillStyle = isDarkLabel ? 'rgba(244,242,236,0.68)' : 'rgba(24,24,27,0.68)';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Extrait de Parfum', width / 2, 336);

  // Minimal horizontal divider
  ctx.beginPath();
  ctx.moveTo(180, 396);
  ctx.lineTo(width - 180, 396);
  ctx.strokeStyle = isDarkLabel ? 'rgba(244,242,236,0.25)' : 'rgba(24,24,27,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '400 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Smoked Cedar · Bergamot', width / 2, 448);
  ctx.fillText('Mineral Iris · Green Vetiver', width / 2, 482);

  ctx.fillStyle = isDarkLabel ? '#C8A366' : '#57534E';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('100 ML · 3.4 FL OZ', width / 2, 558);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}
