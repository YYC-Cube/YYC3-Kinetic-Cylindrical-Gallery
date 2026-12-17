import * as THREE from 'three';

// Check if image is animated (GIF or APNG)
function isAnimatedImage(file) {
  if (!file || !file.type) return false;
  return file.type === 'image/gif' || 
         file.type === 'image/apng' || 
         (file.type === 'image/png' && file.name && file.name.toLowerCase().includes('.apng'));
}

// Create a fallback canvas texture when URL loading fails
function createFallbackTexture(color1 = '#3a3a4a', color2 = '#4a4a5a') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Draw a subtle checker/gradient pattern as placeholder
  const gradient = ctx.createLinearGradient(0, 0, 512, 512);
  gradient.addColorStop(0, color1);
  gradient.addColorStop(1, color2);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);

  // Draw a subtle grid pattern
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;

  const dimensions = { width: 512, height: 512, aspectRatio: 1 };
  return { texture, dimensions, isAnimated: false };
}

// Create animated texture from GIF or APNG
async function createAnimatedTexture(imageUrl, file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      canvas.width = img.width || img.naturalWidth;
      canvas.height = img.height || img.naturalHeight;
      
      // Create texture from canvas
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.flipY = true;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.LinearFilter;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.generateMipmaps = true;
      
      const dimensions = {
        width: canvas.width,
        height: canvas.height,
        aspectRatio: canvas.width / canvas.height
      };
      
      // Start animation loop
      let animationId;
      const animate = () => {
        // Clear and redraw the image (this triggers the next frame for GIFs)
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        texture.needsUpdate = true;
        
        animationId = requestAnimationFrame(animate);
      };
      
      // Store animation ID for cleanup
      texture.userData = { animationId, canvas, ctx, img };
      
      animate();
      resolve({ texture, dimensions, isAnimated: true });
    };
    
    img.onerror = (error) => {
      console.warn('Error loading animated image, using fallback:', error);
      resolve(createFallbackTexture());
    };
    
    img.src = imageUrl;
  });
}

// Try loading an image via canvas to work around CORS restrictions
function loadImageViaCanvas(imageUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.flipY = true;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.magFilter = THREE.LinearFilter;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.generateMipmaps = true;
      texture.needsUpdate = true;

      const dimensions = {
        width: canvas.width,
        height: canvas.height,
        aspectRatio: canvas.width / canvas.height
      };

      resolve({ texture, dimensions, isAnimated: false });
    };

    img.onerror = reject;
    img.src = imageUrl;
  });
}

export async function loadImageTexture({ image }) {
  const imageUrl = image.url || URL.createObjectURL(image.file);
  
  // Check if this is an animated image
  if (image.file && isAnimatedImage(image.file)) {
    return createAnimatedTexture(imageUrl, image.file);
  }
  
  // If it's an object URL (user upload), use TextureLoader directly — no CORS issue
  const isObjectUrl = imageUrl.startsWith('blob:');

  if (isObjectUrl) {
    return new Promise((resolve, reject) => {
      const loader = new THREE.TextureLoader();
      loader.load(
        imageUrl,
        (texture) => {
          const img = texture.image;
          const dimensions = {
            width: img.width,
            height: img.height,
            aspectRatio: img.width / img.height
          };
          texture.wrapS = THREE.RepeatWrapping;
          texture.wrapT = THREE.RepeatWrapping;
          texture.flipY = true;
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.magFilter = THREE.LinearFilter;
          texture.minFilter = THREE.LinearMipmapLinearFilter;
          texture.generateMipmaps = true;
          texture.needsUpdate = true;
          resolve({ texture, dimensions, isAnimated: false });
        },
        undefined,
        (error) => {
          console.warn('Error loading texture from blob URL, using fallback:', error);
          resolve(createFallbackTexture());
        }
      );
    });
  }

  // For remote URLs: try canvas-based loading (handles CORS gracefully)
  try {
    const result = await loadImageViaCanvas(imageUrl);
    return result;
  } catch (err) {
    console.warn('Canvas load failed, trying TextureLoader with crossOrigin:', err);
  }

  // Fallback: try Three.js TextureLoader with crossOrigin
  return new Promise((resolve) => {
    const loader = new THREE.TextureLoader();
    loader.crossOrigin = 'anonymous';

    loader.load(
      imageUrl,
      (texture) => {
        const img = texture.image;
        const dimensions = {
          width: img.width,
          height: img.height,
          aspectRatio: img.width / img.height
        };
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.flipY = true;
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.magFilter = THREE.LinearFilter;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.generateMipmaps = true;
        texture.needsUpdate = true;
        resolve({ texture, dimensions, isAnimated: false });
      },
      undefined,
      (error) => {
        console.warn('Error loading texture, using fallback:', error);
        resolve(createFallbackTexture());
      }
    );
  });
}

export function setupCylinderTextureMapping(texture, dimensions, radius, height) {
  const circumference = 2 * Math.PI * radius;
  const cylinderAspectRatio = circumference / height;
  
  // Improved texture mapping to prevent cutoff and maintain aspect ratio
  const imageAspect = dimensions.aspectRatio;
  const cylinderAspect = cylinderAspectRatio;
  
  if (imageAspect > cylinderAspect) {
    // Image is wider than cylinder - fit height and allow horizontal repetition
    texture.repeat.y = 1.0;
    texture.repeat.x = cylinderAspect / imageAspect;
    texture.offset.x = 0; // Start from left edge
    texture.offset.y = 0;
  } else {
    // Image is taller than cylinder - fit width and center vertically
    texture.repeat.x = 1.0;
    texture.repeat.y = imageAspect / cylinderAspect;
    texture.offset.x = 0;
    texture.offset.y = (1 - texture.repeat.y) / 2; // Center vertically
  }
  
  return texture;
}

export function disposeTexture(texture) {
  if (texture && texture.dispose) {
    // Stop animation if it's an animated texture
    if (texture.userData && texture.userData.animationId) {
      cancelAnimationFrame(texture.userData.animationId);
    }
    texture.dispose();
  }
}
