import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import fontData from '../assets/fonts/helvetiker_bold.typeface.json';

function studioReflections(pixels) {
  const bytes = new Uint8Array(pixels.buffer, pixels.byteOffset, pixels.byteLength);
  let offset = 0;
  const faces = Array.from({ length: 6 }, () => {
    const mipmaps = [];
    for (let size = 64; size >= 2; size /= 2) {
      const end = offset + size * size * 4;
      mipmaps.push({ width: size, height: size, data: bytes.subarray(offset, end) });
      offset = end;
    }
    return { width: 64, height: 64, mipmaps };
  });
  // Three's mip-chain container accepts uncompressed RGBA as well as compressed formats.
  const texture = new THREE.CompressedCubeTexture(faces, THREE.RGBAFormat, THREE.UnsignedByteType);
  texture.isPMREMTexture = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.colorSpace = THREE.LinearSRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

// TextGeometry emits a cap/edge pair per glyph. The two shared materials only need two draws per word.
function batchWord(geometry) {
  const indices = new Uint16Array(geometry.attributes.position.count);
  const groups = geometry.groups.slice();
  geometry.clearGroups();
  let cursor = 0;
  for (const material of [0, 1]) {
    const start = cursor;
    for (const group of groups) {
      if (group.materialIndex !== material) continue;
      for (let i = 0; i < group.count; i++) indices[cursor++] = group.start + i;
    }
    geometry.addGroup(start, cursor - start, material);
  }
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.deleteAttribute('uv');
}

const HeroScene = ({ onReady, onError, studioPixels }) => {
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
    let balanced = (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4;
    let slowFrames = 0;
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
      if (event.pointerType !== 'mouse' || !visible) return;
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
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.domElement.setAttribute('aria-hidden', 'true');
      renderer.domElement.addEventListener('webglcontextlost', contextLost);
      host.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 70);
      const cameraRest = new THREE.Vector3();
      environment = studioReflections(studioPixels);
      scene.environment = environment;
      scene.environmentIntensity = 4;

      const sculpture = new THREE.Group();
      const font = new FontLoader().parse(fontData);
      const metal = new THREE.MeshStandardMaterial({ metalness: 0.94, roughness: 0.34 });
      const edge = new THREE.MeshStandardMaterial({ color: 0x6c737d, metalness: 0.94, roughness: 0.33, envMapIntensity: 1.2 });
      resources.push(metal, edge);
      const updateMaterial = () => {
        const light = document.documentElement.dataset.theme === 'light';
        metal.color.setHex(light ? 0x505158 : 0xcfc9c0);
        metal.envMapIntensity = light ? 0.78 : 1.18;
        edge.color.setHex(light ? 0x36343a : 0x858188);
        requestRender();
      };
      updateMaterial();
      themeObserver = new MutationObserver(updateMaterial);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      let firstWordWidth;
      ['BHAVIK', 'PATEL'].forEach((word, index) => {
        const geometry = new TextGeometry(word, { font, size: 1, depth: 0.32, curveSegments: balanced ? 5 : 7, bevelEnabled: true, bevelThickness: 0.037, bevelSize: 0.024, bevelSegments: 3 });
        batchWord(geometry);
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
      const restingYaw = -0.27;
      sculpture.rotation.set(-0.085, restingYaw, 0);
      scene.add(sculpture);
      const bounds = new THREE.Box3().setFromObject(sculpture);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());

      const groundGeometry = new THREE.PlaneGeometry(30, 24);
      const groundMaterial = new THREE.ShadowMaterial({ color: 0x080a0c, opacity: 0.16 });
      const ground = new THREE.Mesh(groundGeometry, groundMaterial);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -1.42;
      ground.receiveShadow = true;
      scene.add(ground);
      resources.push(groundGeometry, groundMaterial);

      scene.add(new THREE.HemisphereLight(0xdce5f0, 0x11131a, 0.85));
      const key = new THREE.DirectionalLight(0xf4eee3, 1.85);
      key.position.set(-1.3, 8, 3.5);
      key.castShadow = true;
      const shadowSize = balanced ? 256 : 512;
      key.shadow.mapSize.set(shadowSize, shadowSize);
      key.shadow.radius = 4;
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

      let lastShadowUpdate = -1;
      const render = () => {
        if (disposed || failed) return;
        const approach = 1 - THREE.MathUtils.smootherstep(elapsed, 0, 1.55);
        const lower = 1 - THREE.MathUtils.smootherstep(elapsed, .13, 1.55);
        camera.position.set(cameraRest.x - approach * .98 + smoothedPointer.x * .16,
          cameraRest.y + approach * .28 - smoothedPointer.y * .07, cameraRest.z + approach * .92);
        camera.lookAt(center);
        sculpture.rotation.y = restingYaw - approach * .20;
        sculpture.children[1].rotation.x = -.15 * lower;
        sculpture.children[1].position.z = -.38 * lower;
        scene.environmentRotation.y = -.13 + .34 * approach + smoothedPointer.x * .055;
        rim.position.set(4.5 - 7 * lower, 2 - lower, -1.5);
        // Only the entrance changes the shadow casters. Pointer and theme changes reuse the map.
        if (lastShadowUpdate < 1.55 && (elapsed - lastShadowUpdate > (balanced ? .080 : .033) || elapsed >= 1.55)) {
          renderer.shadowMap.needsUpdate = true;
          lastShadowUpdate = elapsed;
        }
        renderer.render(scene, camera);
      };
      resize = () => {
        const width = Math.max(host.clientWidth, 1);
        const height = Math.max(host.clientHeight, 1);
        // Also cap the backing buffer area on very large/high-density monitors.
        const pixelRatio = Math.min(window.devicePixelRatio || 1, balanced ? 1 : 1.5, Math.sqrt((balanced ? 410000 : 1050000) / (width * height)));
        renderer.setDrawingBufferSize(width, height, pixelRatio);
        host.dataset.quality = balanced ? 'balanced' : 'high';
        camera.aspect = width / height;
        const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
        const distance = Math.max(size.y, size.x / camera.aspect) / (2 * Math.tan(halfFov));
        cameraRest.set(center.x, center.y, bounds.max.z + distance);
        camera.updateProjectionMatrix();
        requestRender();
      };
      const animate = (time) => {
        frame = 0;
        if (disposed || failed || !visible || document.hidden) return;
        const delta = lastTime ? (time - lastTime) / 1000 : 0;
        lastTime = time;
        if (!balanced && delta > 0) {
          slowFrames = delta > .029 ? slowFrames + 1 : 0;
          if (slowFrames >= 8) { balanced = true; resize(); }
        }
        elapsed += delta;
        smoothedPointer.lerp(pointer, 1 - Math.exp(-delta * 4));
        try { render(); } catch { fail(); return; }
        if (elapsed < 1.55 || smoothedPointer.distanceToSquared(pointer) > .00001) requestRender();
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
      render();
      onReady();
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
  }, [onReady, onError, studioPixels]);

  return <div ref={hostRef} className="hero-webgl" aria-hidden="true" />;
};

export default HeroScene;
