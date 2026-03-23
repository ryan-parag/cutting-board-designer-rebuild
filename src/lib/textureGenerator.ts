import * as THREE from 'three';

// Simple Perlin-like noise using sine waves for more natural patterns
function noise(x: number, y: number, scale: number = 1): number {
  return Math.sin(x * 0.3 * scale) * Math.sin(y * 0.7 * scale) * Math.sin((x + y) * 0.5 * scale);
}

/**
 * Generate a procedural edge grain texture (linear striations)
 * Shows the grain pattern as seen from the edge of a wood board
 */
export function generateEdgeGrainTexture(woodColor: string, width = 512, height = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Parse the wood color and derive darker/lighter shades
  const baseThreeColor = new THREE.Color(woodColor);
  const baseR = Math.round(baseThreeColor.r * 255);
  const baseG = Math.round(baseThreeColor.g * 255);
  const baseB = Math.round(baseThreeColor.b * 255);

  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      // Create subtle linear grain striation pattern
      const striation =
        Math.sin((y * 0.015) + Math.sin(x * 0.03)) * 0.15 +
        Math.sin((y * 0.008) - Math.cos(x * 0.02) * 0.5) * 0.1 +
        Math.sin(y * 0.004) * 0.08;

      // Add subtle turbulence for natural variation
      const turbulence =
        noise(x, y, 0.5) * 0.08 +
        noise(x * 2, y * 2, 0.3) * 0.06 +
        noise(x * 4, y * 4, 0.2) * 0.04;

      // Vertical grain lines with varying spacing
      const grainLine = Math.sin(y * 0.02 + x * 0.001) * 0.1;

      // Combine all patterns
      const combined = striation + turbulence + grainLine;
      const normalizedValue = (combined + 0.5) / 1.5; // Normalize to 0-1

      // Subtle darkness variation based on the combined patterns
      const darkness = 0.85 + normalizedValue * 0.25;
      const r = Math.floor(baseR * darkness);
      const g = Math.floor(baseG * darkness);
      const b = Math.floor(baseB * darkness);

      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Add subtle grain lines with reduced opacity
  ctx.lineWidth = 0.5;
  for (let i = 0; i < height; i += 12) {
    const offset = Math.sin(i * 0.02) * 10;
    const opacity = 0.01 + Math.sin(i * 0.01) * 0.008;
    ctx.strokeStyle = `rgba(0, 0, 0, ${opacity})`;
    ctx.beginPath();
    ctx.moveTo(offset, i);
    ctx.quadraticCurveTo(width * 0.25 + offset, i + 4, width, i);
    ctx.stroke();
  }

  // Add subtle highlights for dimension
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 0.5;
  for (let i = 10; i < height; i += 20) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(width, i + 5);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipMapLinearFilter;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 1);
  return texture;
}

/**
 * Generate a procedural end grain texture (concentric rings/tree rings)
 * Shows the grain pattern as seen from the end/cross-section of a wood board
 */
export function generateEndGrainTexture(woodColor: string, width = 512, height = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const centerX = width / 2;
  const centerY = height / 2;
  const maxRadius = Math.sqrt(centerX * centerX + centerY * centerY);

  // Parse the wood color and derive darker/lighter shades
  const baseThreeColor = new THREE.Color(woodColor);
  const baseR = Math.round(baseThreeColor.r * 255);
  const baseG = Math.round(baseThreeColor.g * 255);
  const baseB = Math.round(baseThreeColor.b * 255);

  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  // Generate concentric ring pattern with subtle variations
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      // Calculate distance from center
      const dx = x - centerX;
      const dy = y - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);

      // Create subtle ring pattern
      const ringPattern = Math.sin(dist * 0.08) * 0.25 + 0.5;

      // Add subtle radial grain lines
      const radialGrain =
        Math.sin(angle * 8 + dist * 0.01) * 0.08 +
        Math.sin(angle * 15 + dist * 0.02) * 0.06;

      // Add organic variation using noise
      const organicJitter =
        noise(x, y, 0.3) * 0.1 +
        noise(x * 0.5, y * 0.5, 0.2) * 0.07;

      // Combine patterns
      let combined = ringPattern + radialGrain * 0.5 + organicJitter;
      combined = Math.max(0, Math.min(1, combined));

      // Create subtle grain rings with early/late wood variation
      const ringVariation = Math.sin(dist * 0.15) > 0 ? 1.0 : 0.95;
      const darkness = (0.85 + combined * 0.25) * ringVariation;

      const r = Math.floor(baseR * darkness);
      const g = Math.floor(baseG * darkness);
      const b = Math.floor(baseB * darkness);

      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Add subtle radial lines
  ctx.lineWidth = 0.8;
  const radialLineCount = 180;
  for (let i = 0; i < radialLineCount; i++) {
    const angle = (i / radialLineCount) * Math.PI * 2;
    const variation = Math.sin(i * 0.05) * 0.3 + 0.7;
    ctx.strokeStyle = `rgba(0, 0, 0, ${0.01 * variation})`;

    ctx.beginPath();
    ctx.moveTo(centerX + Math.cos(angle) * 5, centerY + Math.sin(angle) * 5);
    ctx.lineTo(centerX + Math.cos(angle) * maxRadius * 1.1, centerY + Math.sin(angle) * maxRadius * 1.1);
    ctx.stroke();
  }

  // Add subtle ring enhancement lines
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.02)';
  ctx.lineWidth = 1;
  for (let r = 20; r < maxRadius * 1.2; r += 25) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Add subtle highlights for dimension
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
  ctx.lineWidth = 1;
  for (let r = 30; r < maxRadius * 1.2; r += 40) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipMapLinearFilter;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
