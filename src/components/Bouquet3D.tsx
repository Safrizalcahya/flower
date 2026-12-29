import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildRomanticLilyBouquet } from '../lib/bouquetBuilder';

export type CameraPreset = 'front' | 'top' | 'side' | 'back';

interface Bouquet3DProps {
  autoRotate: boolean;
  fadePulse: boolean;
  cameraPreset: CameraPreset;
  presetVersion: number;
  recipientName: string;
  fallbackImageUrl: string;
}

const CAMERA_PRESETS: Record<CameraPreset, THREE.Vector3> = {
  front: new THREE.Vector3(0, 0.95, 5.1),
  top: new THREE.Vector3(0, 5.2, 1.35),
  side: new THREE.Vector3(5.0, 0.9, 0.6),
  back: new THREE.Vector3(0, 0.95, -5.1),
};

const _target = new THREE.Vector3(0, 0.15, 0);

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function Bouquet3D({
  autoRotate,
  fadePulse,
  cameraPreset,
  presetVersion,
  recipientName,
  fallbackImageUrl,
}: Bouquet3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const autoRotateRef = useRef(autoRotate);
  const fadePulseRef = useRef(fadePulse);
  const targetCamPosRef = useRef<THREE.Vector3 | null>(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    fadePulseRef.current = fadePulse;
  }, [fadePulse]);

  useEffect(() => {
    if (presetVersion > 0) {
      targetCamPosRef.current = CAMERA_PRESETS[cameraPreset].clone();
    }
  }, [cameraPreset, presetVersion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#140C14', 0.055);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.copy(CAMERA_PRESETS.front);

    // 3-point warm/cool romantic studio lighting
    const hemi = new THREE.HemisphereLight('#F9E4EE', '#261426', 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF1DE', 1.9);
    keyLight.position.set(4.5, 6.2, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -3.2;
      keyLight.shadow.camera.right = 3.2;
      keyLight.shadow.camera.top = 3.2;
      keyLight.shadow.camera.bottom = -3.2;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#D9B4D8', 0.72);
    fillLight.position.set(-4.5, 2.2, 2.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#FFB0C8', 1.35);
    rimLight.position.set(0.6, 3.8, -5.2);
    scene.add(rimLight);

    const bouquet = buildRomanticLilyBouquet(
      renderer.capabilities.getMaxAnisotropy(),
      recipientName
    );
    scene.add(bouquet.group);
    scene.add(bouquet.particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(_target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 8.4;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI - 0.22;
    controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
    controls.autoRotateSpeed = 1.15;

    const handleControlStart = () => {
      targetCamPosRef.current = null;
    };
    controls.addEventListener('start', handleControlStart);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Smoothly transition camera if a preset button was clicked
      if (targetCamPosRef.current) {
        const dest = targetCamPosRef.current;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, dest.x, 4.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, dest.y, 4.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, dest.z, 4.5, dt);
        if (camera.position.distanceTo(dest) < 0.03) {
          targetCamPosRef.current = null;
        }
      }

      controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
      controls.update();

      // Gentle romantic breathing motion + optional warm fade pulse
      bouquet.group.position.y = 0.08 + Math.sin(elapsed * 0.9) * 0.045;
      bouquet.particles.rotation.y = elapsed * 0.05;

      if (fadePulseRef.current) {
        const breath = 0.55 + 0.45 * Math.sin(elapsed * 1.15);
        keyLight.intensity = 0.95 + breath * 1.2;
        rimLight.intensity = 0.65 + breath * 0.95;
        hemi.intensity = 0.52 + breath * 0.45;
      } else {
        keyLight.intensity = 1.9;
        rimLight.intensity = 1.35;
        hemi.intensity = 0.85;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      bouquet.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [recipientName]);

  if (contextLost) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6">
        <img
          src={fallbackImageUrl}
          alt="Romantic Lily Bouquet"
          className="max-h-full max-w-full rounded-2xl object-contain"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="Interactive 3D Romantic Lily Bouquet. Drag to rotate 360 degrees and scroll or pinch to zoom."
      className="w-full h-full cursor-grab active:cursor-grabbing"
    />
  );
}
