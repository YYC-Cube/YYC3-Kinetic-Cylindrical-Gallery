import * as THREE from 'three';

// Preserved exactly from the original component
class MeshMarqueeMaterial extends THREE.MeshBasicMaterial {
  constructor(parameters = {}) {
    super(parameters);
    this.setValues(parameters);
    this.backfaceRepeatX = 1.0;
    if (parameters.backfaceRepeatX !== undefined)
      this.backfaceRepeatX = parameters.backfaceRepeatX;
  }

  onBeforeCompile = (shader) => {
    shader.uniforms.repeatX = { value: this.backfaceRepeatX * 0.1 };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        uniform float repeatX;
        vec3 pal( in float t, in vec3 a, in vec3 b, in vec3 c, in vec3 d ) {
          return a + b*cos( 6.28318*(c*t+d) );
        }
        `
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
        if (!gl_FrontFacing) {
          diffuseColor.rgb = pal(vMapUv.x * repeatX, vec3(0.5,0.5,0.5),vec3(0.5,0.5,0.5),vec3(1.0,1.0,1.0),vec3(0.0,0.10,0.20) );
        }
        `
      );
  };
}

/**
 * Factory function — creates a Three.js mesh for a marquee strip.
 * Returns { mesh, update(delta), dispose() }
 */
export function createMarqueeStrip({
  position,
  texture,
  radius = 1.6,
  animationSpeed = 0.001,
  textureRepeat = [15, 1],
  backfaceRepeatX = 3,
  rotation = [0, 0, 0],
}) {
  if (texture) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(textureRepeat[0], textureRepeat[1]);
  }

  const material = new MeshMarqueeMaterial({
    map: texture,
    side: THREE.DoubleSide,
    toneMapped: false,
    backfaceRepeatX,
  });

  const radialSeg = Math.round(radius * 80);
  const heightSeg = Math.round(radius * 10);
  const geometry = new THREE.CylinderGeometry(
    radius, radius, radius * 0.07, radialSeg, heightSeg, true
  );

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.rotation.set(rotation[0], rotation[1], rotation[2]);

  function update(delta) {
    if (material.map) {
      material.map.offset.x += delta * animationSpeed;
    }
  }

  function dispose() {
    geometry.dispose();
    material.dispose();
  }

  return { mesh, update, dispose };
}
