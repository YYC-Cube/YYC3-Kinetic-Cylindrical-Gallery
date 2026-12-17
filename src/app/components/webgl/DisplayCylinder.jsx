import * as THREE from 'three';

function setupCylinderTextureMapping(texture, dimensions, radius, height) {
  const cylinderCircumference = 2 * Math.PI * radius;
  const cylinderHeight = height;
  const cylinderAspectRatio = cylinderCircumference / cylinderHeight;

  if (dimensions.aspectRatio > cylinderAspectRatio) {
    texture.repeat.x = cylinderAspectRatio / dimensions.aspectRatio;
    texture.repeat.y = 1;
    texture.offset.x = (1 - texture.repeat.x) / 2;
  } else {
    texture.repeat.x = 1;
    texture.repeat.y = dimensions.aspectRatio / cylinderAspectRatio;
  }
  texture.offset.y = (1 - texture.repeat.y) / 2;
}

function applyBlur(ctx, canvas, radius = 3) {
  const tempCanvas = document.createElement('canvas');
  const tempCtx = tempCanvas.getContext('2d');
  tempCanvas.width = canvas.width;
  tempCanvas.height = canvas.height;
  tempCtx.drawImage(canvas, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const passes = 3;
  for (let pass = 0; pass < passes; pass++) {
    const imageData = tempCtx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const width = canvas.width;
    const height = canvas.height;
    const blurredData = new Uint8ClampedArray(data);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let r = 0, g = 0, b = 0, a = 0, count = 0;
        for (let i = -radius; i <= radius; i++) {
          const pixelX = Math.max(0, Math.min(width - 1, x + i));
          const index = (y * width + pixelX) * 4;
          r += data[index]; g += data[index + 1];
          b += data[index + 2]; a += data[index + 3];
          count++;
        }
        const ci = (y * width + x) * 4;
        blurredData[ci] = r / count; blurredData[ci + 1] = g / count;
        blurredData[ci + 2] = b / count; blurredData[ci + 3] = a / count;
      }
    }

    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        let r = 0, g = 0, b = 0, a = 0, count = 0;
        for (let i = -radius; i <= radius; i++) {
          const pixelY = Math.max(0, Math.min(height - 1, y + i));
          const index = (pixelY * width + x) * 4;
          r += blurredData[index]; g += blurredData[index + 1];
          b += blurredData[index + 2]; a += blurredData[index + 3];
          count++;
        }
        const ci = (y * width + x) * 4;
        data[ci] = r / count; data[ci + 1] = g / count;
        data[ci + 2] = b / count; data[ci + 3] = a / count;
      }
    }
    tempCtx.putImageData(new ImageData(data, width, height), 0, 0);
  }
  ctx.drawImage(tempCanvas, 0, 0);
}

/**
 * Factory function — creates a Three.js group for a display cylinder.
 * Returns { group, update(delta), dispose() }
 */
export function createDisplayCylinder({
  position,
  texture,
  dimensions,
  radius = 5,
  height = 2,
  animationSpeed = 0.001,
  index = 0,
}) {
  if (!texture) return null;

  // Clone texture for this cylinder instance
  const uniqueTexture = texture.clone();
  uniqueTexture.needsUpdate = true;
  uniqueTexture.wrapS = THREE.RepeatWrapping;
  uniqueTexture.wrapT = THREE.ClampToEdgeWrapping;

  if (dimensions) {
    setupCylinderTextureMapping(uniqueTexture, dimensions, radius, height);
    uniqueTexture.offset.x += index * 0.3;
  }

  // Build darkened + blurred backface texture from a canvas
  const bfCanvas = document.createElement('canvas');
  const bfCtx = bfCanvas.getContext('2d');
  const imgW = uniqueTexture.image?.naturalWidth || uniqueTexture.image?.width || 512;
  const imgH = uniqueTexture.image?.naturalHeight || uniqueTexture.image?.height || 512;
  bfCanvas.width = imgW;
  bfCanvas.height = imgH;

  if (uniqueTexture.image) {
    bfCtx.clearRect(0, 0, bfCanvas.width, bfCanvas.height);
    bfCtx.drawImage(uniqueTexture.image, 0, 0, bfCanvas.width, bfCanvas.height);
    applyBlur(bfCtx, bfCanvas, 2);
    const imageData = bfCtx.getImageData(0, 0, bfCanvas.width, bfCanvas.height);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      data[i] *= 0.05; data[i + 1] *= 0.05; data[i + 2] *= 0.05;
    }
    bfCtx.putImageData(imageData, 0, 0);
  }

  const darkenedTexture = new THREE.CanvasTexture(bfCanvas);
  darkenedTexture.wrapS = uniqueTexture.wrapS;
  darkenedTexture.wrapT = uniqueTexture.wrapT;
  darkenedTexture.repeat.copy(uniqueTexture.repeat);
  darkenedTexture.offset.copy(uniqueTexture.offset);

  // Meshes
  const frontGeo = new THREE.CylinderGeometry(radius, radius, height, 100, 1, true);
  const frontMat = new THREE.MeshBasicMaterial({
    map: uniqueTexture,
    side: THREE.FrontSide,
    transparent: true,
    alphaTest: 0.1,
    toneMapped: false,
  });

  const backGeo = new THREE.CylinderGeometry(radius, radius, height, 100, 1, true);
  const backMat = new THREE.MeshBasicMaterial({
    map: darkenedTexture,
    side: THREE.BackSide,
    transparent: true,
    alphaTest: 0.1,
    toneMapped: false,
  });

  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);
  group.add(new THREE.Mesh(frontGeo, frontMat));
  group.add(new THREE.Mesh(backGeo, backMat));

  function update(delta) {
    uniqueTexture.offset.x += delta * animationSpeed;
    uniqueTexture.needsUpdate = true;
    darkenedTexture.offset.x += delta * animationSpeed;
    darkenedTexture.needsUpdate = true;
  }

  function dispose() {
    frontGeo.dispose(); frontMat.dispose();
    backGeo.dispose(); backMat.dispose();
    uniqueTexture.dispose(); darkenedTexture.dispose();
  }

  return { group, update, dispose };
}