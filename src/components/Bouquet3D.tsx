import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildRomanticLilyBouquet, type FlowerInfo } from '../lib/bouquetBuilder';

export type CameraPreset = 'front' | 'top' | 'side' | 'back';
export type LightingMood = 'midnight' | 'candle' | 'golden' | 'moonlight';

export interface Bouquet3DHandle {
  captureSnapshot: () => void;
}

interface Bouquet3DProps {
  autoRotate: boolean;
  fadePulse: boolean;
  petalRain: boolean;
  mood: LightingMood;
  cameraPreset: CameraPreset;
  presetVersion: number;
  recipientName: string;
  fallbackImageUrl: string;
  onSelectFlower: (info: FlowerInfo) => void;
  onCardClick: () => void;
}

interface MoodPalette {
  keyColor: string;
  keyInt: number;
  fillColor: string;
  fillInt: number;
  rimColor: string;
  rimInt: number;
  hemiSky: string;
  hemiGround: string;
  hemiInt: number;
  fogColor: string;
}

const MOOD_PRESETS: Record<LightingMood, MoodPalette> = {
  midnight: {
    keyColor: '#FFF1DE',
    keyInt: 1.9,
    fillColor: '#D9B4D8',
    fillInt: 0.72,
    rimColor: '#FFB0C8',
    rimInt: 1.35,
    hemiSky: '#F9E4EE',
    hemiGround: '#261426',
    hemiInt: 0.85,
    fogColor: '#140C14',
  },
  candle: {
    keyColor: '#FFBA66',
    keyInt: 2.15,
    fillColor: '#D98E73',
    fillInt: 0.55,
    rimColor: '#FF9466',
    rimInt: 1.45,
    hemiSky: '#FFE0BD',
    hemiGround: '#24110B',
    hemiInt: 0.62,
    fogColor: '#160B07',
  },
  golden: {
    keyColor: '#FFD6A5',
    keyInt: 2.1,
    fillColor: '#F5B8C8',
    fillInt: 0.78,
    rimColor: '#FFA07A',
    rimInt: 1.55,
    hemiSky: '#FFE8D6',
    hemiGround: '#3B1E22',
    hemiInt: 0.92,
    fogColor: '#261318',
  },
  moonlight: {
    keyColor: '#DCEBFF',
    keyInt: 1.65,
    fillColor: '#9BB4E0',
    fillInt: 0.7,
    rimColor: '#C9D8FF',
    rimInt: 1.45,
    hemiSky: '#D5E4FA',
    hemiGround: '#101829',
    hemiInt: 0.82,
    fogColor: '#0D1320',
  },
};

const CAMERA_PRESETS: Record<CameraPreset, THREE.Vector3> = {
  front: new THREE.Vector3(0, 0.95, 5.15),
  top: new THREE.Vector3(0, 5.2, 1.35),
  side: new THREE.Vector3(5.05, 0.9, 0.6),
  back: new THREE.Vector3(0, 0.95, -5.15),
};

// Pre-allocated math helpers (zero GC in animation loop)
const _target = new THREE.Vector3(0, 0.15, 0);
const _dummy = new THREE.Object3D();
const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();
const _tmpColor = new THREE.Color();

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

export const Bouquet3D = forwardRef<Bouquet3DHandle, Bouquet3DProps>(function Bouquet3D(
  {
    autoRotate,
    fadePulse,
    petalRain,
    mood,
    cameraPreset,
    presetVersion,
    recipientName,
    fallbackImageUrl,
    onSelectFlower,
    onCardClick,
  },
  ref
) {
  const mountRef = useRef<HTMLDivElement>(null);
  const autoRotateRef = useRef(autoRotate);
  const fadePulseRef = useRef(fadePulse);
  const petalRainRef = useRef(petalRain);
  const moodRef = useRef<LightingMood>(mood);
  const onSelectFlowerRef = useRef(onSelectFlower);
  const onCardClickRef = useRef(onCardClick);
  const targetCamPosRef = useRef<THREE.Vector3 | null>(null);
  const captureFnRef = useRef<(() => void) | null>(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    fadePulseRef.current = fadePulse;
  }, [fadePulse]);

  useEffect(() => {
    petalRainRef.current = petalRain;
  }, [petalRain]);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    onSelectFlowerRef.current = onSelectFlower;
    onCardClickRef.current = onCardClick;
  }, [onSelectFlower, onCardClick]);

  useEffect(() => {
    if (presetVersion > 0) {
      targetCamPosRef.current = CAMERA_PRESETS[cameraPreset].clone();
    }
  }, [cameraPreset, presetVersion]);

  useImperativeHandle(ref, () => ({
    captureSnapshot: () => {
      captureFnRef.current?.();
    },
  }));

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

    const initMood = MOOD_PRESETS[moodRef.current];
    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(initMood.fogColor, 0.05);
    scene.fog = fog;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // Opening cinematic glide: start gently slightly pulled back & higher
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(1.6, 2.2, 6.8);
    targetCamPosRef.current = CAMERA_PRESETS.front.clone();

    const hemi = new THREE.HemisphereLight(initMood.hemiSky, initMood.hemiGround, initMood.hemiInt);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(initMood.keyColor, initMood.keyInt);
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

    const fillLight = new THREE.DirectionalLight(initMood.fillColor, initMood.fillInt);
    fillLight.position.set(-4.5, 2.2, 2.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(initMood.rimColor, initMood.rimInt);
    rimLight.position.set(0.6, 3.8, -5.2);
    scene.add(rimLight);

    const bouquet = buildRomanticLilyBouquet(
      renderer.capabilities.getMaxAnisotropy(),
      recipientName
    );
    bouquet.group.scale.setScalar(0.18);
    scene.add(bouquet.group);
    scene.add(bouquet.particles);
    scene.add(bouquet.fallingPetals);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(_target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.5;
    controls.maxDistance = 8.4;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI - 0.2;
    controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
    controls.autoRotateSpeed = 1.05;

    const handleControlStart = () => {
      targetCamPosRef.current = null;
    };
    controls.addEventListener('start', handleControlStart);

    // Snapshot exporter (renders fresh frame right before toDataURL)
    captureFnRef.current = () => {
      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `romantic-lily-bouquet-${moodRef.current}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    };

    // Raycasting for clicking/tapping individual blooms & the 3D greeting card
    let downX = 0;
    let downY = 0;
    let lastHoverCheck = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickInteractive = (ev: PointerEvent) => {
      updatePointer(ev);
      _raycaster.setFromCamera(_pointer, camera);
      return _raycaster.intersectObjects(bouquet.interactiveTargets, true);
    };

    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 60) return;
      lastHoverCheck = now;
      const hits = pickInteractive(ev);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    const onPointerUp = (ev: PointerEvent) => {
      const moved = Math.hypot(ev.clientX - downX, ev.clientY - downY);
      if (moved > 7) return; // Ignore orbit drags
      const hits = pickInteractive(ev);
      if (hits.length === 0) return;

      const hitObj = hits[0].object;
      if (hitObj.userData.isGreetingCard) {
        onCardClickRef.current();
        return;
      }

      const flowerGroup = hitObj.userData.ownerFlower as THREE.Group | undefined;
      if (flowerGroup?.userData.flowerInfo) {
        flowerGroup.userData.pulse = 1.0;
        onSelectFlowerRef.current(flowerGroup.userData.flowerInfo as FlowerInfo);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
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
    let bloomScale = 0.18;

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

      // Cinematic bloom entrance
      if (bloomScale < 0.999) {
        bloomScale = THREE.MathUtils.damp(bloomScale, 1.0, 2.8, dt);
        bouquet.group.scale.setScalar(bloomScale);
      }

      // Smooth damped camera preset transitions
      if (targetCamPosRef.current) {
        const dest = targetCamPosRef.current;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, dest.x, 3.6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, dest.y, 3.6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, dest.z, 3.6, dt);
        if (camera.position.distanceTo(dest) < 0.03) {
          targetCamPosRef.current = null;
        }
      }

      // Smoothly crossfade lighting moods
      const targetMood = MOOD_PRESETS[moodRef.current];
      const lerpAmt = Math.min(1, dt * 2.8);
      keyLight.color.lerp(_tmpColor.set(targetMood.keyColor), lerpAmt);
      fillLight.color.lerp(_tmpColor.set(targetMood.fillColor), lerpAmt);
      rimLight.color.lerp(_tmpColor.set(targetMood.rimColor), lerpAmt);
      hemi.color.lerp(_tmpColor.set(targetMood.hemiSky), lerpAmt);
      hemi.groundColor.lerp(_tmpColor.set(targetMood.hemiGround), lerpAmt);
      fog.color.lerp(_tmpColor.set(targetMood.fogColor), lerpAmt);

      // Gentle candle flicker or fade breathing pulse
      const candleFlicker =
        moodRef.current === 'candle'
          ? 1 + Math.sin(elapsed * 6.3) * 0.05 + Math.sin(elapsed * 11.7) * 0.03
          : 1;
      const breathMult = fadePulseRef.current ? 0.65 + 0.35 * Math.sin(elapsed * 1.15) : 1.0;

      keyLight.intensity = THREE.MathUtils.damp(
        keyLight.intensity,
        targetMood.keyInt * breathMult * candleFlicker,
        6,
        dt
      );
      rimLight.intensity = THREE.MathUtils.damp(
        rimLight.intensity,
        targetMood.rimInt * breathMult,
        6,
        dt
      );
      hemi.intensity = THREE.MathUtils.damp(
        hemi.intensity,
        targetMood.hemiInt * (fadePulseRef.current ? 0.72 + 0.28 * Math.sin(elapsed * 1.15) : 1.0),
        6,
        dt
      );
      fillLight.intensity = THREE.MathUtils.damp(fillLight.intensity, targetMood.fillInt, 4, dt);

      // Animate clicked flower spring pulse
      for (const target of bouquet.interactiveTargets) {
        if (target.userData.pulse && target.userData.pulse > 0.001) {
          target.userData.pulse = Math.max(0, target.userData.pulse - dt * 2.2);
          const p = target.userData.pulse as number;
          const bump = 1 + Math.sin(p * Math.PI) * 0.2;
          target.scale.setScalar((target.userData.baseScale as number) * bump);
        }
      }

      // Animate tumbling 3D falling petals
      bouquet.fallingPetals.visible = petalRainRef.current;
      if (petalRainRef.current) {
        const states = bouquet.petalStates;
        for (let i = 0; i < states.length; i++) {
          const s = states[i];
          s.y -= s.speedY * dt;
          s.rotX += s.rotSpeedX * dt;
          s.rotY += s.rotSpeedY * dt;
          s.rotZ += s.rotSpeedZ * dt;
          if (s.y < -2.6) {
            s.y = 3.4;
          }
          const swayX = s.x + Math.sin(elapsed * 0.7 + s.driftPhase) * s.driftAmp;
          const swayZ = s.z + Math.cos(elapsed * 0.55 + s.driftPhase) * (s.driftAmp * 0.7);
          _dummy.position.set(swayX, s.y, swayZ);
          _dummy.rotation.set(s.rotX, s.rotY, s.rotZ);
          _dummy.scale.setScalar(s.scale);
          _dummy.updateMatrix();
          bouquet.fallingPetals.setMatrixAt(i, _dummy.matrix);
        }
        bouquet.fallingPetals.instanceMatrix.needsUpdate = true;
      }

      controls.autoRotate = !isSoftwareGl && autoRotateRef.current;
      controls.update();

      // Gentle floating sway
      bouquet.group.position.y = 0.08 + Math.sin(elapsed * 0.85) * 0.045;
      bouquet.particles.rotation.y = elapsed * 0.048;

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      captureFnRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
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
      aria-label="Interactive 3D Romantic Lily Bouquet. Drag to rotate 360 degrees, tap any flower to read its meaning, or scroll to zoom."
      className="w-full h-full cursor-grab active:cursor-grabbing"
    />
  );
});
