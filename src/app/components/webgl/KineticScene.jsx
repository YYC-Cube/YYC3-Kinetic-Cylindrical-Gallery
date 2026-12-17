import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { sceneConfig } from '../../data/defaultImages';
import { createDisplayCylinder } from './DisplayCylinder';
import { createMarqueeStrip } from './MarqueeStrip';

function buildGrid() {
  const size = 100;
  const step = 0.5;
  const divisions = size / step;
  const points = [];

  for (let i = 0; i <= divisions; i++) {
    const y = i * step - size / 2;
    points.push(-size / 2, y, 0, size / 2, y, 0);
  }
  for (let i = 0; i <= divisions; i++) {
    const x = i * step - size / 2;
    points.push(x, -size / 2, 0, x, size / 2, 0);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const material = new THREE.LineBasicMaterial({
    color: '#555555',
    opacity: 0.5,
    transparent: true,
  });
  const grid = new THREE.LineSegments(geometry, material);
  grid.position.set(0, 0, -80);

  return {
    grid,
    disposeGrid: () => { geometry.dispose(); material.dispose(); },
  };
}

export function KineticScene({
  displayTexture,
  displayDimensions,
  marqueeTexture,
  isDisplayLoading = false,
  isMarqueeLoading = false,
  animationSpeed = { display: 0.001, marquee: 1 / 30 },
  onCameraUpdate,
}) {
  const canvasRef = useRef(null);

  // All mutable scene state lives here — never triggers re-renders
  const S = useRef({
    renderer: null,
    scene: null,
    camera: null,
    controls: null,
    displayGroup: null,
    marqueeGroup: null,
    displayObjects: [],   // { group, update, dispose }
    marqueeObjects: [],   // { mesh,  update, dispose }
    animId: null,
  });

  // Keep callback ref fresh without recreating effects
  const onCameraUpdateRef = useRef(onCameraUpdate);
  useEffect(() => { onCameraUpdateRef.current = onCameraUpdate; });

  // ── One-time scene initialisation ───────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const s = S.current;

    const {
      cameraFOV, cameraPosition, cameraTarget,
      groupRotation, cameraControls,
    } = sceneConfig;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    s.renderer = renderer;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#2B2B2B');
    s.scene = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      cameraFOV,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    camera.position.set(...cameraPosition);
    s.camera = camera;

    // Grid
    const { grid, disposeGrid } = buildGrid();
    scene.add(grid);

    // Main group (tilted)
    const mainGroup = new THREE.Group();
    mainGroup.rotation.set(...groupRotation);
    scene.add(mainGroup);

    // Sub-groups so we can swap cylinders / strips independently
    const displayGroup = new THREE.Group();
    const marqueeGroup = new THREE.Group();
    mainGroup.add(displayGroup);
    mainGroup.add(marqueeGroup);
    s.displayGroup = displayGroup;
    s.marqueeGroup = marqueeGroup;

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...cameraTarget);
    controls.enablePan    = cameraControls.enablePan;
    controls.enableZoom   = cameraControls.enableZoom;
    controls.enableRotate = cameraControls.enableRotate;
    controls.maxDistance  = cameraControls.maxDistance;
    controls.minDistance  = cameraControls.minDistance;
    controls.panSpeed     = cameraControls.panSpeed;
    controls.rotateSpeed  = cameraControls.rotateSpeed;
    controls.zoomSpeed    = cameraControls.zoomSpeed;
    controls.update();
    s.controls = controls;

    // Resize handler
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Render loop
    const timer = new THREE.Timer();
    timer.connect(document);
    const loop = () => {
      s.animId = requestAnimationFrame(loop);
      timer.update();
      const delta = timer.getDelta();
      s.displayObjects.forEach((o) => o.update(delta));
      s.marqueeObjects.forEach((o) => o.update(delta));
      controls.update();
      renderer.render(scene, camera);

      if (onCameraUpdateRef.current) {
        onCameraUpdateRef.current({
          position: camera.position,
          rotation: camera.rotation,
          fov: camera.fov,
          zoom: camera.zoom,
          target: controls.target,
        });
      }
    };
    loop();

    return () => {
      cancelAnimationFrame(s.animId);
      timer.dispose();
      window.removeEventListener('resize', onResize);
      s.displayObjects.forEach((o) => o.dispose());
      s.marqueeObjects.forEach((o) => o.dispose());
      controls.dispose();
      disposeGrid();
      renderer.dispose();
    };
  }, []); // run once

  // ── Rebuild display cylinders whenever texture / loading state changes ───────
  useEffect(() => {
    const s = S.current;
    if (!s.displayGroup) return;

    // Dispose previous cylinders
    s.displayObjects.forEach(({ group, dispose }) => {
      s.displayGroup.remove(group);
      dispose();
    });
    s.displayObjects = [];

    if (isDisplayLoading || !displayTexture || !displayDimensions) return;

    const { itemCount, verticalGap, cylinderRadius } = sceneConfig;

    for (let i = 0; i < itemCount; i++) {
      const y = (i - itemCount / 2) * verticalGap;
      const obj = createDisplayCylinder({
        position: [0, y, 0],
        texture: displayTexture,
        dimensions: displayDimensions,
        radius: cylinderRadius,
        height: 2.2,
        animationSpeed: animationSpeed.display,
        index: i,
      });
      if (obj) {
        s.displayGroup.add(obj.group);
        s.displayObjects.push(obj);
      }
    }
  }, [displayTexture, displayDimensions, isDisplayLoading, animationSpeed.display]);

  // ── Rebuild marquee strips whenever texture / loading state changes ──────────
  useEffect(() => {
    const s = S.current;
    if (!s.marqueeGroup) return;

    // Dispose previous strips
    s.marqueeObjects.forEach(({ mesh, dispose }) => {
      s.marqueeGroup.remove(mesh);
      dispose();
    });
    s.marqueeObjects = [];

    if (isMarqueeLoading || !marqueeTexture) return;

    const { itemCount, verticalGap, cylinderRadius } = sceneConfig;

    for (let i = 0; i < itemCount - 1; i++) {
      const y = (i - itemCount / 2) * verticalGap + verticalGap / 2;
      const obj = createMarqueeStrip({
        position: [0, y, 0],
        texture: marqueeTexture,
        rotation: [0, 0, 0.300],
        radius: cylinderRadius + 0.7,
        animationSpeed: animationSpeed.marquee,
        textureRepeat: [8, 1],
        backfaceRepeatX: 5,
      });
      if (obj) {
        s.marqueeGroup.add(obj.mesh);
        s.marqueeObjects.push(obj);
      }
    }
  }, [marqueeTexture, isMarqueeLoading, animationSpeed.marquee]);

  return (
    <canvas
      ref={canvasRef}
      style={{ display: 'block', width: '100vw', height: '100vh' }}
    />
  );
}
