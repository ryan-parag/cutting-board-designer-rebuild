import * as THREE from 'three';
import * as TSL from 'three/tsl';

// Helper functions for wood shader nodes
const mapRange = TSL.Fn(
  ([x, fromMin, fromMax, toMin, toMax, clmp]: any[]) => {
    const factor = x.sub(fromMin).div(fromMax.sub(fromMin));
    const result = toMin.add(factor.mul(toMax.sub(toMin)));
    return TSL.select(clmp, TSL.max(TSL.min(result, toMax), toMin), result);
  }
);

const softLightMix = TSL.Fn(([t, col1, col2]: any[]) => {
  const tm = TSL.float(1.0).sub(t);
  const one = TSL.vec3(1.0);
  const scr = one.sub(one.sub(col2).mul(one.sub(col1)));
  return tm.mul(col1).add(t.mul(one.sub(col1).mul(col2).mul(col1).add(col1.mul(scr))));
});

const noiseFbm = TSL.Fn(([p, detail, roughness, lacunarity, useNormalize]: any[]) => {
  const fscale = TSL.float(1.0).toVar();
  const amp = TSL.float(1.0).toVar();
  const maxamp = TSL.float(0.0).toVar();
  const sum = TSL.float(0.0).toVar();
  const iterations = detail.floor();

  TSL.Loop(iterations, () => {
    const t = TSL.mx_noise_float(p.mul(fscale));
    sum.addAssign(t.mul(amp));
    maxamp.addAssign(amp);
    amp.mulAssign(roughness);
    fscale.mulAssign(lacunarity);
  });

  const rmd = detail.sub(iterations);
  const hasRemainder = rmd.greaterThan(0.001);

  return TSL.select(
    hasRemainder,
    TSL.select(
      useNormalize.equal(1),
      () => {
        const t = TSL.mx_noise_float(p.mul(fscale));
        const sum2 = sum.add(t.mul(amp));
        const maxamp2 = maxamp.add(amp);
        const normalizedSum = sum.div(maxamp).mul(0.5).add(0.5);
        const normalizedSum2 = sum2.div(maxamp2).mul(0.5).add(0.5);
        return TSL.mix(normalizedSum, normalizedSum2, rmd);
      },
      () => {
        const t = TSL.mx_noise_float(p.mul(fscale));
        const sum2 = sum.add(t.mul(amp));
        return TSL.mix(sum, sum2, rmd);
      }
    ),
    TSL.select(useNormalize.equal(1), sum.div(maxamp).mul(0.5).add(0.5), sum)
  );
});

const noiseFbm3d = TSL.Fn(([p, detail, roughness, lacunarity, useNormalize]: any[]) => {
  const fscale = TSL.float(1.0).toVar();
  const amp = TSL.float(1.0).toVar();
  const maxamp = TSL.float(0.0).toVar();
  const sum = TSL.vec3(0.0).toVar();
  const iterations = detail.floor();

  TSL.Loop(iterations, () => {
    const t = TSL.mx_noise_vec3(p.mul(fscale));
    sum.addAssign(t.mul(amp));
    maxamp.addAssign(amp);
    amp.mulAssign(roughness);
    fscale.mulAssign(lacunarity);
  });

  const rmd = detail.sub(iterations);
  const hasRemainder = rmd.greaterThan(0.001);

  return TSL.select(
    hasRemainder,
    TSL.select(
      useNormalize.equal(1),
      () => {
        const t = TSL.mx_noise_vec3(p.mul(fscale));
        const sum2 = sum.add(t.mul(amp));
        const maxamp2 = maxamp.add(amp);
        const normalizedSum = sum.div(maxamp).mul(0.5).add(0.5);
        const normalizedSum2 = sum2.div(maxamp2).mul(0.5).add(0.5);
        return TSL.mix(normalizedSum, normalizedSum2, rmd);
      },
      () => {
        const t = TSL.mx_noise_vec3(p.mul(fscale));
        const sum2 = sum.add(t.mul(amp));
        return TSL.mix(sum, sum2, rmd);
      }
    ),
    TSL.select(useNormalize.equal(1), sum.div(maxamp).mul(0.5).add(0.5), sum)
  );
});

const woodCenter = TSL.Fn(([p, centerSize]: any[]) => {
  const pxyCenter = p.mul(TSL.vec3(1, 1, 0)).length();
  const center = mapRange(pxyCenter, 0, 1, 0, centerSize, TSL.bool(true));
  return center;
});

const spaceWarp = TSL.Fn(([p, warpStrength, xyScale, zScale]: any[]) => {
  const combinedXyz = TSL.vec3(xyScale, xyScale, zScale).mul(p);
  const noise = noiseFbm3d(combinedXyz.mul(1.6 * 1.5), TSL.float(1), TSL.float(0.5), TSL.float(2), TSL.int(1))
    .sub(0.5)
    .mul(warpStrength);
  const pXy = p.mul(TSL.vec3(1, 1, 0));
  const normalizedXy = pXy.normalize();
  const warp = noise.mul(normalizedXy).add(pXy);
  return warp;
});

const woodRings = TSL.Fn(([w, ringThickness, ringBias, ringSizeVariance, ringVarianceScale, barkThickness]: any[]) => {
  const rings = noiseFbm(w.mul(ringVarianceScale), TSL.float(1), TSL.float(0.5), TSL.float(1), TSL.int(1))
    .mul(ringSizeVariance)
    .add(w)
    .mul(ringThickness)
    .fract()
    .mul(barkThickness);

  const sharpRings = TSL.min(
    mapRange(rings, 0, ringBias, 0, 1, TSL.bool(true)),
    mapRange(rings, ringBias, 1, 1, 0, TSL.bool(true))
  );

  const blurAmount = TSL.max(TSL.positionView.length().div(10), 1);
  const blurredRings = TSL.smoothstep(blurAmount.negate(), blurAmount, sharpRings.sub(0.5)).mul(0.5).add(0.5);

  return blurredRings;
});

const woodDetail = TSL.Fn(([warp, p, y, splotchScale]: any[]) => {
  const radialCoords = TSL.clamp(TSL.atan(warp.y, warp.x).div(TSL.PI2).add(0.5), 0, 1).mul(TSL.PI2.mul(3));
  const combinedXyz = TSL.vec3(radialCoords.sin(), y, radialCoords.cos().mul(p.z));
  const scaled = TSL.vec3(0.1, 1.19, 0.05).mul(combinedXyz);

  return noiseFbm(scaled.mul(splotchScale), TSL.float(1), TSL.float(0.5), TSL.float(2), TSL.bool(true));
});

const cellStructure = TSL.Fn(([p, cellScale, cellSize]: any[]) => {
  const warp = spaceWarp(p.mul(cellScale.div(50)), cellScale.div(1000), 0.1, 1.77);
  const cells = TSL.mx_voronoi_float(warp.xy.mul(75));

  return mapRange(cells, cellSize, cellSize.add(0.21), 0, 1, TSL.bool(true));
});

const wood = TSL.Fn(
  ([
    p,
    centerSize,
    largeWarpScale,
    largeGrainStretch,
    smallWarpStrength,
    smallWarpScale,
    fineWarpStrength,
    fineWarpScale,
    ringThickness,
    ringBias,
    ringSizeVariance,
    ringVarianceScale,
    barkThickness,
    splotchScale,
    splotchIntensity,
    cellScale,
    cellSize,
    darkGrainColor,
    lightGrainColor,
  ]: any[]) => {
    const center = woodCenter(p, centerSize);
    const mainWarp = spaceWarp(spaceWarp(p, center, largeWarpScale, largeGrainStretch), smallWarpStrength, smallWarpScale, 0.17);
    const detailWarp = spaceWarp(mainWarp, fineWarpStrength, fineWarpScale, 0.17);
    const rings = woodRings(
      detailWarp.length(),
      TSL.float(1).div(ringThickness),
      ringBias,
      ringSizeVariance,
      ringVarianceScale,
      barkThickness
    );
    const detail = woodDetail(detailWarp, p, detailWarp.length(), splotchScale);
    const cells = cellStructure(mainWarp, cellScale, cellSize.div(TSL.max(TSL.positionView.length().mul(10), 1)));
    const baseColor = TSL.mix(darkGrainColor, lightGrainColor, rings);

    return softLightMix(splotchIntensity, softLightMix(0.407, baseColor, cells), detail);
  }
);

// Wood type presets
const woodPresets: { [key: string]: any } = {
  walnut: {
    centerSize: 1.07,
    largeWarpScale: 0.42,
    largeGrainStretch: 0.34,
    smallWarpStrength: 0.016,
    smallWarpScale: 10.3,
    fineWarpStrength: 0.028,
    fineWarpScale: 12.7,
    ringThickness: 1 / 32,
    ringBias: 0.08,
    ringSizeVariance: 0.03,
    ringVarianceScale: 5.5,
    barkThickness: 0.98,
    splotchScale: 1.84,
    splotchIntensity: 0.97,
    cellScale: 710,
    cellSize: 0.31,
    darkGrainColor: '#311e13',
    lightGrainColor: '#523424',
  },
  oak: {
    centerSize: 1.21,
    largeWarpScale: 0.24,
    largeGrainStretch: 0.25,
    smallWarpStrength: 0.044,
    smallWarpScale: 2.54,
    fineWarpStrength: 0.01,
    fineWarpScale: 14.5,
    ringThickness: 1 / 34,
    ringBias: 0.92,
    ringSizeVariance: 0.03,
    ringVarianceScale: 5.6,
    barkThickness: 1.01,
    splotchScale: 0.28,
    splotchIntensity: 3.48,
    cellScale: 800,
    cellSize: 0.25,
    darkGrainColor: '#af613b',
    lightGrainColor: '#e0a27a',
  },
  maple: {
    centerSize: 1.4,
    largeWarpScale: 0.38,
    largeGrainStretch: 0.25,
    smallWarpStrength: 0.067,
    smallWarpScale: 2.5,
    fineWarpStrength: 0.005,
    fineWarpScale: 33.6,
    ringThickness: 1 / 35,
    ringBias: 0.1,
    ringSizeVariance: 0.07,
    ringVarianceScale: 4.6,
    barkThickness: 0.61,
    splotchScale: 0.46,
    splotchIntensity: 1.49,
    cellScale: 800,
    cellSize: 0.03,
    darkGrainColor: '#b08969',
    lightGrainColor: '#bc9d7d',
  },
  cherry: {
    centerSize: 1.33,
    largeWarpScale: 0.11,
    largeGrainStretch: 0.33,
    smallWarpStrength: 0.024,
    smallWarpScale: 2.48,
    fineWarpStrength: 0.01,
    fineWarpScale: 15.3,
    ringThickness: 1 / 36,
    ringBias: 0.02,
    ringSizeVariance: 0.04,
    ringVarianceScale: 6.5,
    barkThickness: 0.09,
    splotchScale: 1.27,
    splotchIntensity: 1.24,
    cellScale: 1530,
    cellSize: 0.15,
    darkGrainColor: '#913f27',
    lightGrainColor: '#b45837',
  },
  teak: {
    centerSize: 1.11,
    largeWarpScale: 0.32,
    largeGrainStretch: 0.24,
    smallWarpStrength: 0.059,
    smallWarpScale: 2,
    fineWarpStrength: 0.006,
    fineWarpScale: 32.8,
    ringThickness: 1 / 34,
    ringBias: 0.03,
    ringSizeVariance: 0.03,
    ringVarianceScale: 4.4,
    barkThickness: 0.3,
    splotchScale: 0.2,
    splotchIntensity: 0.541,
    cellScale: 910,
    cellSize: 0.1,
    darkGrainColor: '#0c0504',
    lightGrainColor: '#926c50',
  },
};

function getWoodPreset(woodType: string, grainType: 'edge' | 'end'): any {
  let preset = woodPresets[woodType.toLowerCase()] || woodPresets.oak;

  // Adjust parameters based on grain type
  if (grainType === 'edge') {
    // For edge grain: emphasize linear grain patterns
    preset = { ...preset, largeGrainStretch: preset.largeGrainStretch * 1.5 };
  } else {
    // For end grain: emphasize rings more
    preset = { ...preset, ringThickness: preset.ringThickness * 0.7, cellSize: preset.cellSize * 1.2 };
  }

  return preset;
}

export function createWoodMaterial(woodColor: string, grainType: 'edge' | 'end' = 'edge'): THREE.MeshPhysicalMaterial {
  // Extract wood type from hex color or use oak as default
  let woodType = 'oak';
  const colorHex = new THREE.Color(woodColor).getHexString();

  // Match color to wood type based on common wood colors
  if (colorHex.match(/^52|^5a|^62|^6b|^74|^7d/)) woodType = 'walnut';
  else if (colorHex.match(/^a|^b|^c/)) woodType = 'maple';
  else if (colorHex.match(/^9|^a1|^a9/)) woodType = 'cherry';

  const preset = getWoodPreset(woodType, grainType);

  const uniforms: { [key: string]: any } = {};
  for (const key in preset) {
    if (typeof preset[key] === 'string') {
      uniforms[key] = TSL.uniform(new THREE.Color(preset[key]));
    } else {
      uniforms[key] = TSL.uniform(preset[key]);
    }
  }

  const colorNode = wood(
    TSL.positionLocal,
    uniforms.centerSize,
    uniforms.largeWarpScale,
    uniforms.largeGrainStretch,
    uniforms.smallWarpStrength,
    uniforms.smallWarpScale,
    uniforms.fineWarpStrength,
    uniforms.fineWarpScale,
    uniforms.ringThickness,
    uniforms.ringBias,
    uniforms.ringSizeVariance,
    uniforms.ringVarianceScale,
    uniforms.barkThickness,
    uniforms.splotchScale,
    uniforms.splotchIntensity,
    uniforms.cellScale,
    uniforms.cellSize,
    uniforms.darkGrainColor,
    uniforms.lightGrainColor
  );

  const material = new THREE.MeshPhysicalMaterial({
    colorNode,
    roughness: 0.65,
    metalness: 0.05,
    clearcoat: 0.3,
    clearcoatRoughness: 0.5,
  });

  return material;
}
