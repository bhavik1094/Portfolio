import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import fontData from '../assets/fonts/helvetiker_bold.typeface.json';

function studioReflections(renderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x52555a);
  const cards = [
    { size: [9, 1.7], position: [-2, 2.5, 6], color: 0xfbf1de, intensity: 3.4 },
    { size: [1.2, 10], position: [-5, 0, 3], color: 0xbecde1, intensity: 3 },
    { size: [7, 1.6], position: [3, -2.5, 6], color: 0xb39276, intensity: 2 },
    { size: [3, 7], position: [5, 1, -2], color: 0xffffff, intensity: 3 },
  ];
  const generator = new THREE.PMREMGenerator(renderer);
  try {
    for (const card of cards) {
      const material = new THREE.MeshBasicMaterial({ color: card.color, side: THREE.DoubleSide });
      material.color.multiplyScalar(card.intensity);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(...card.size), material);
      mesh.position.set(...card.position);
      mesh.lookAt(0, 0, 0);
      studio.add(mesh);
    }
    return generator.fromScene(studio, .035);
  } finally {
    studio.children.forEach(({ geometry, material }) => { geometry.dispose(); material.dispose(); });
    generator.dispose();
  }
}

// This entire module, including the local font and Three, is a deferred chunk.
const HeroScene = ({ onReady, onError }) => {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let renderer;
    let scene;
    let environment;
    let frame = 0;
    let disposed = false;
    let failed = false;
    let visible = false;
    let lastTime = 0;
    let elapsed = 0;
    let resizeObserver;
    let visibilityObserver;
    let themeObserver;
    const resources = [];
    const pointerTarget = host.closest('.cinematic-hero') || host;
    const pointer = new THREE.Vector2();
    const smoothedPointer = new THREE.Vector2();
    const fail = () => {
      if (failed || disposed) return;
      failed = true;
      cancelAnimationFrame(frame);
      onError();
    };
    let resize = () => {};
    let syncPlayback = () => {};
    let requestRender = () => {};
    const contextLost = (event) => { event.preventDefault(); fail(); };
    const pointerMove = (event) => {
      const bounds = host.getBoundingClientRect();
      pointer.set(THREE.MathUtils.clamp((event.clientX - bounds.left) / Math.max(bounds.width, 1) * 2 - 1, -1, 1),
        THREE.MathUtils.clamp((event.clientY - bounds.top) / Math.max(bounds.height, 1) * 2 - 1, -1, 1));
      requestRender();
    };
    const pointerLeave = () => { pointer.set(0, 0); requestRender(); };

    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.setAttribute('aria-hidden', 'true');
      renderer.domElement.addEventListener('webglcontextlost', contextLost);
      host.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 70);
      const cameraRest = new THREE.Vector3();
      environment = studioReflections(renderer);
      scene.environment = environment.texture;

      const sculpture = new THREE.Group();
      const font = new FontLoader().parse(fontData);
      const metal = new THREE.MeshStandardMaterial({ metalness: 0.94, roughness: 0.26 });
      const edge = new THREE.MeshStandardMaterial({ color: 0x6c737d, metalness: 0.94, roughness: 0.33, envMapIntensity: 1.2 });
      resources.push(metal, edge);
      const updateMaterial = () => {
        const light = document.documentElement.dataset.theme === 'light';
        metal.color.setHex(light ? 0x41464e : 0xc4c9cf);
        metal.envMapIntensity = light ? 0.7 : 1.3;
        edge.color.setHex(light ? 0x242830 : 0x6c737d);
        requestRender();
      };
      updateMaterial();
      themeObserver = new MutationObserver(updateMaterial);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      let firstWordWidth;
      ['BHAVIK', 'PATEL'].forEach((word, index) => {
        const geometry = new TextGeometry(word, { font, size: 1, depth: 0.23, curveSegments: 10, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.018, bevelSegments: 4 });
        geometry.computeBoundingBox();
        const wordWidth = geometry.boundingBox.max.x - geometry.boundingBox.min.x;
        if (index === 0) firstWordWidth = wordWidth;
        geometry.center();
        const mesh = new THREE.Mesh(geometry, [metal, edge]);
        mesh.position.set((wordWidth - firstWordWidth) / 2, index === 0 ? 0.69 : -0.69, 0);
        mesh.castShadow = true;
        sculpture.add(mesh);
        resources.push(geometry);
      });
      const restingYaw = -0.24;
      sculpture.rotation.set(-0.075, restingYaw, 0);
      scene.add(sculpture);
      const bounds = new THREE.Box3().setFromObject(sculpture);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());

      const groundGeometry = new THREE.PlaneGeometry(30, 24);
      const groundMaterial = new THREE.ShadowMaterial({ color: 0x080a0c, opacity: 0.2 });
      const ground = new THREE.Mesh(groundGeometry, groundMaterial);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -1.42;
      ground.receiveShadow = true;
      scene.add(ground);
      resources.push(groundGeometry, groundMaterial);

      scene.add(new THREE.HemisphereLight(0xdce5f0, 0x11131a, 0.85));
      const key = new THREE.DirectionalLight(0xf4eee3, 1.85);
      key.position.set(-3, 5, 5);
      key.castShadow = true;
      key.shadow.mapSize.set(512, 512);
      key.shadow.camera.left = -6;
      key.shadow.camera.right = 6;
      key.shadow.camera.top = 5;
      key.shadow.camera.bottom = -5;
      key.shadow.normalBias = 0.035;
      scene.add(key);
      const rim = new THREE.PointLight(0xc9a77d, 26, 18, 2);
      rim.position.set(5, 1, -2);
      scene.add(rim);
      const fill = new THREE.PointLight(0xbacde7, 18, 16, 2);
      fill.position.set(-5, -0.3, 3);
      scene.add(fill);

      const render = () => {
        if (disposed || failed) return;
        renderer.render(scene, camera);
      };
      resize = () => {
        const width = Math.max(host.clientWidth, 1);
        const height = Math.max(host.clientHeight, 1);
        // Also cap the backing buffer area on very large/high-density monitors.
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1300000 / (width * height)));
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(width, height);
        camera.aspect = width / height;
        const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
        const distance = Math.max(size.y, size.x / camera.aspect) / (2 * Math.tan(halfFov));
        cameraRest.set(center.x, center.y, bounds.max.z + distance);
        camera.position.copy(cameraRest);
        camera.lookAt(center);
        camera.updateProjectionMatrix();
        try { render(); } catch { fail(); }
      };
      const animate = (time) => {
        frame = 0;
        if (disposed || failed || !visible || document.hidden) return;
        const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
        lastTime = time;
        elapsed += delta;
        smoothedPointer.lerp(pointer, 1 - Math.exp(-delta * 4));
        const approach = 1 - THREE.MathUtils.smootherstep(elapsed, 0, 1.65);
        const secondWord = 1 - THREE.MathUtils.smootherstep(elapsed, .12, 1.45);
        camera.position.set(cameraRest.x - approach * .76 + smoothedPointer.x * .13,
          cameraRest.y + approach * .19 + smoothedPointer.y * .055, cameraRest.z + approach * .7);
        camera.lookAt(center);
        sculpture.rotation.y = restingYaw - approach * .18;
        sculpture.children[1].rotation.x = -.12 * secondWord;
        sculpture.children[1].position.z = -.25 * secondWord;
        scene.environmentRotation.y = -.08 + .23 * approach + smoothedPointer.x * .035;
        rim.position.x = 4 - approach * 7;
        try { render(); } catch { fail(); return; }
        if (approach > 0 || smoothedPointer.distanceToSquared(pointer) > .00001) requestRender();
        else lastTime = 0;
      };
      requestRender = () => {
        if (!frame && visible && !document.hidden && !failed && !disposed) frame = requestAnimationFrame(animate);
      };
      syncPlayback = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
        requestRender();
      };
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncPlayback(); });
      visibilityObserver.observe(host);
      document.addEventListener('visibilitychange', syncPlayback);
      pointerTarget.addEventListener('pointermove', pointerMove, { passive: true });
      pointerTarget.addEventListener('pointerleave', pointerLeave);
      resize();
      if (!failed) onReady();
    } catch {
      fail();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      themeObserver?.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      pointerTarget.removeEventListener('pointermove', pointerMove);
      pointerTarget.removeEventListener('pointerleave', pointerLeave);
      renderer?.domElement.removeEventListener('webglcontextlost', contextLost);
      scene?.traverse((object) => { if (object.isLight) object.shadow?.map?.dispose(); });
      resources.forEach((resource) => resource.dispose());
      environment?.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
      renderer?.domElement.remove();
    };
  }, [onReady, onError]);

  return <div ref={hostRef} className="hero-webgl" aria-hidden="true" />;
};

export default HeroScene;
