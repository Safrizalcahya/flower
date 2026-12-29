import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, maxAniso: number, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function createLilyPetalTexture(pink: boolean, maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 512);
  const grad = ctx.createLinearGradient(0, 512, 0, 0);
  if (pink) {
    grad.addColorStop(0.0, '#D9E5A3');
    grad.addColorStop(0.14, '#CE366B');
    grad.addColorStop(0.55, '#EC6D98');
    grad.addColorStop(0.84, '#FAD6E2');
    grad.addColorStop(1.0, '#FFF6F8');
  } else {
    grad.addColorStop(0.0, '#E3ECC0');
    grad.addColorStop(0.22, '#F7F5EE');
    grad.addColorStop(0.85, '#FFFEFB');
    grad.addColorStop(1.0, '#FFFFFF');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Soft white ruffled margins for stargazer lily
  if (pink) {
    const sideL = ctx.createLinearGradient(0, 0, 72, 0);
    sideL.addColorStop(0, 'rgba(255,248,250,0.92)');
    sideL.addColorStop(1, 'rgba(255,248,250,0)');
    ctx.fillStyle = sideL;
    ctx.fillRect(0, 0, 72, 512);

    const sideR = ctx.createLinearGradient(256, 0, 184, 0);
    sideR.addColorStop(0, 'rgba(255,248,250,0.92)');
    sideR.addColorStop(1, 'rgba(255,248,250,0)');
    ctx.fillStyle = sideR;
    ctx.fillRect(184, 0, 72, 512);
  }

  // Subtle central vein
  ctx.strokeStyle = pink ? 'rgba(145, 22, 68, 0.35)' : 'rgba(195, 206, 152, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 512);
  ctx.lineTo(128, 40);
  ctx.stroke();

  // Signature stargazer freckles
  if (pink) {
    for (let i = 0; i < 110; i++) {
      const rx = 128 + (Math.random() - 0.5) * 140;
      const ry = 160 + Math.random() * 290;
      const rad = 1.5 + Math.random() * 3.2;
      const alpha = 0.25 + Math.random() * 0.55;
      ctx.fillStyle = `rgba(110, 12, 48, ${alpha})`;
      ctx.beginPath();
      ctx.arc(rx, ry, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(c, maxAniso, true);
}

function createGerberaPetalTexture(
  baseHex: string,
  midHex: string,
  tipHex: string,
  maxAniso: number
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 256);
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, baseHex);
  g.addColorStop(0.45, midHex);
  g.addColorStop(1, tipHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 256);
  ctx.lineTo(64, 16);
  ctx.stroke();

  return finalizeTexture(c, maxAniso, true);
}

function createSeedDiscTexture(innerHex: string, outerHex: string, maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rg = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  rg.addColorStop(0, innerHex);
  rg.addColorStop(0.7, outerHex);
  rg.addColorStop(1, '#3D220A');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 260; i++) {
    const a = i * 2.39996;
    const rad = Math.sqrt(i / 260) * 118;
    const x = 128 + Math.cos(a) * rad;
    const y = 128 + Math.sin(a) * rad;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 204, 92, 0.35)' : 'rgba(24, 10, 4, 0.55)';
    ctx.beginPath();
    ctx.arc(x, y, 2.2 + (rad / 128) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(c, maxAniso, true);
}

function createPleatedOrganzaTexture(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#FBF6EE';
  ctx.fillRect(0, 0, 512, 256);

  // Fine vertical silk pleating
  for (let x = 0; x < 512; x += 8) {
    const g = ctx.createLinearGradient(x, 0, x + 8, 0);
    g.addColorStop(0, 'rgba(210, 198, 184, 0.45)');
    g.addColorStop(0.5, 'rgba(255, 253, 249, 0.65)');
    g.addColorStop(1, 'rgba(210, 198, 184, 0.45)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 8, 256);
  }
  return finalizeTexture(c, maxAniso, true);
}

function createCardTexture(recipient: string, maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 320);
  ctx.fillStyle = '#FAF5F0';
  ctx.fillRect(0, 0, 256, 320);

  ctx.strokeStyle = 'rgba(180, 146, 152, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, 228, 292);

  ctx.fillStyle = '#52343D';
  ctx.font = 'italic 600 22px Georgia, serif';
  ctx.textAlign = 'center';
  const greeting = recipient ? `For ${recipient}` : 'For You';
  ctx.fillText(greeting.slice(0, 16), 128, 92);

  ctx.strokeStyle = 'rgba(202, 142, 158, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(76, 114);
  ctx.lineTo(180, 114);
  ctx.stroke();

  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#6D4B55';
  ctx.fillText('My favorite person', 128, 158);
  ctx.fillText('every single day.', 128, 186);

  ctx.fillStyle = '#D47B98';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('♥', 128, 240);

  return finalizeTexture(c, maxAniso, true);
}

/** Parametric curved petal geometry (pivoted at base origin, growing along +Y, bowing toward +Z) */
function createCurvedPetalGeometry(
  length: number,
  maxWidth: number,
  archBack: number,
  cupDepth: number,
  taperPower = 0.72,
  segU = 8,
  segV = 12
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = base, 1 = tip
    const profile = Math.sin(Math.pow(v, taperPower) * Math.PI);
    const halfW = (maxWidth * 0.5) * Math.max(0.06, profile);
    const y = v * length;
    const archZ = -archBack * Math.pow(v, 1.85) + Math.sin(v * Math.PI) * (archBack * 0.25);

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU; // 0..1 across width
      const s = (u - 0.5) * 2; // -1..1
      const x = s * halfW;
      const cupZ = cupDepth * (1 - s * s) * Math.sin(v * Math.PI);
      const ruffleZ = Math.sin(v * Math.PI * 5) * 0.015 * Math.abs(s) * v;
      positions.push(x, y, archZ - cupZ + ruffleZ);
      uvs.push(u, 1 - v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Sculpted pleated circular collar with sinusoidal outer ruffle */
function createPleatedSkirtGeometry(
  innerR: number,
  outerR: number,
  innerY: number,
  outerY: number,
  pleatCount: number,
  pleatAmp: number,
  arcAngle: number,
  radialSegs = 128,
  ringSegs = 16
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let ir = 0; ir <= ringSegs; ir++) {
    const t = ir / ringSegs;
    const baseR = THREE.MathUtils.lerp(innerR, outerR, t);
    const baseY = THREE.MathUtils.lerp(innerY, outerY, t);

    for (let ia = 0; ia <= radialSegs; ia++) {
      const u = ia / radialSegs;
      const angle = (u - 0.5) * arcAngle;
      const pleat = Math.sin(u * pleatCount * Math.PI * 2) * pleatAmp * (0.18 + 0.82 * t);
      const wave = Math.sin(u * 9 * Math.PI * 2) * 0.08 * t;
      const r = baseR + pleat * 0.65;
      const y = baseY + pleat * 0.45 + wave;

      positions.push(Math.sin(angle) * r, y, Math.cos(angle) * r);
      uvs.push(u * 4, t);
    }
  }

  for (let ir = 0; ir < ringSegs; ir++) {
    for (let ia = 0; ia < radialSegs; ia++) {
      const a = ir * (radialSegs + 1) + ia;
      const b = a + 1;
      const c = a + (radialSegs + 1);
      const d = c + 1;
      indices.push(a, c, d, a, d, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface FlowerInfo {
  id: string;
  name: string;
  meaning: string;
}

export interface FallingPetalState {
  x: number;
  y: number;
  z: number;
  speedY: number;
  driftPhase: number;
  driftAmp: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  rotSpeedX: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  scale: number;
}

export interface BouquetBuildResult {
  group: THREE.Group;
  particles: THREE.Points;
  fallingPetals: THREE.InstancedMesh;
  petalStates: FallingPetalState[];
  interactiveTargets: THREE.Object3D[];
  dispose: () => void;
}

export function buildRomanticLilyBouquet(
  maxAniso: number,
  recipientName: string
): BouquetBuildResult {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // Textures
  const pinkLilyTex = trackTex(createLilyPetalTexture(true, maxAniso));
  const whiteLilyTex = trackTex(createLilyPetalTexture(false, maxAniso));
  const sunflowerPetalTex = trackTex(createGerberaPetalTexture('#CC6B00', '#F5A610', '#FFD54F', maxAniso));
  const blushGerberaTex = trackTex(createGerberaPetalTexture('#D97E99', '#F6AFC2', '#FFE1EA', maxAniso));
  const whiteGerberaTex = trackTex(createGerberaPetalTexture('#E8DFD2', '#F9F6F0', '#FFFFFF', maxAniso));
  const darkDiscTex = trackTex(createSeedDiscTexture('#2B1406', '#59300E', maxAniso));
  const organzaTex = trackTex(createPleatedOrganzaTexture(maxAniso));
  organzaTex.wrapS = THREE.RepeatWrapping;
  organzaTex.wrapT = THREE.ClampToEdgeWrapping;
  const cardTex = trackTex(createCardTexture(recipientName, maxAniso));

  // Shared Materials
  const pinkLilyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: pinkLilyTex,
      roughness: 0.42,
      metalness: 0.0,
      sheen: 0.55,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color('#FFDCE6'),
      side: THREE.DoubleSide,
    })
  );

  const whiteLilyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: whiteLilyTex,
      roughness: 0.38,
      metalness: 0.0,
      sheen: 0.65,
      sheenRoughness: 0.48,
      sheenColor: new THREE.Color('#FFFFFF'),
      side: THREE.DoubleSide,
    })
  );

  const sunflowerPetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: sunflowerPetalTex,
      roughness: 0.52,
      metalness: 0.0,
      side: THREE.DoubleSide,
    })
  );

  const blushGerberaMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: blushGerberaTex,
      roughness: 0.48,
      metalness: 0.0,
      side: THREE.DoubleSide,
    })
  );

  const whiteGerberaMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: whiteGerberaTex,
      roughness: 0.46,
      metalness: 0.0,
      side: THREE.DoubleSide,
    })
  );

  const discMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: darkDiscTex,
      roughness: 0.92,
      metalness: 0.0,
    })
  );

  const stamenFilamentMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#F2E7D8', roughness: 0.5 })
  );
  const antherMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#8F311E', roughness: 0.85 })
  );
  const greenMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#396E3B', roughness: 0.62, side: THREE.DoubleSide })
  );
  const whiteRoseMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#FAF5F0',
      roughness: 0.45,
      sheen: 0.5,
      sheenColor: new THREE.Color('#FFFFFF'),
      side: THREE.DoubleSide,
    })
  );
  const pinkRoseMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#F7C1CF',
      roughness: 0.46,
      sheen: 0.5,
      sheenColor: new THREE.Color('#FFEBF0'),
      side: THREE.DoubleSide,
    })
  );
  const redTulipMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#D6415E',
      roughness: 0.36,
      sheen: 0.55,
      sheenColor: new THREE.Color('#FFA5B7'),
      side: THREE.DoubleSide,
    })
  );
  const coralAccentMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#E83B57', roughness: 0.48, side: THREE.DoubleSide })
  );
  const goldCenterMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#F6C138', roughness: 0.72 })
  );
  const organzaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: organzaTex,
      color: '#FFF9F2',
      roughness: 0.34,
      metalness: 0.0,
      transparent: true,
      opacity: 0.86,
      sheen: 0.85,
      sheenRoughness: 0.4,
      sheenColor: new THREE.Color('#FFFFFF'),
      side: THREE.DoubleSide,
      depthWrite: true,
    })
  );
  const ribbonMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#FFFDFB',
      roughness: 0.22,
      metalness: 0.05,
      transparent: true,
      opacity: 0.88,
      sheen: 1.0,
      sheenRoughness: 0.25,
      sheenColor: new THREE.Color('#FFFFFF'),
      side: THREE.DoubleSide,
    })
  );
  const pearlMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#FFF9F5',
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );

  // Reusable Geometries
  const lilyPetalGeo = trackGeo(createCurvedPetalGeometry(0.95, 0.46, 0.38, 0.11, 0.65));
  const lilyPetalInnerGeo = trackGeo(createCurvedPetalGeometry(0.86, 0.42, 0.32, 0.1, 0.65));
  const gerberaPetalGeo = trackGeo(createCurvedPetalGeometry(0.46, 0.115, 0.09, 0.025, 0.75, 4, 7));
  const rosePetalGeo = trackGeo(createCurvedPetalGeometry(0.36, 0.34, -0.05, 0.14, 0.62, 6, 8));
  const tulipPetalGeo = trackGeo(createCurvedPetalGeometry(0.5, 0.28, -0.14, 0.14, 0.65, 6, 8));
  const leafGeo = trackGeo(createCurvedPetalGeometry(0.85, 0.34, 0.22, 0.06, 0.7, 5, 8));
  const discGeo = trackGeo(new THREE.SphereGeometry(0.24, 18, 12));
  discGeo.scale(1, 1, 0.45);
  const smallDiscGeo = trackGeo(new THREE.SphereGeometry(0.11, 14, 10));
  smallDiscGeo.scale(1, 1, 0.55);
  const antherGeo = trackGeo(new THREE.CapsuleGeometry(0.024, 0.08, 4, 8));
  const pearlGeo = trackGeo(new THREE.SphereGeometry(0.032, 10, 8));
  const miniPetalGeo = trackGeo(createCurvedPetalGeometry(0.16, 0.07, 0.03, 0.012, 0.7, 3, 5));

  const lilyCupGeo = trackGeo(new THREE.CylinderGeometry(0.07, 0.03, 0.18, 10));
  lilyCupGeo.rotateX(Math.PI / 2);

  // Builders
  const makeLily = (pink: boolean, scale = 1): THREE.Group => {
    const g = new THREE.Group();
    const mat = pink ? pinkLilyMat : whiteLilyMat;

    const cup = new THREE.Mesh(lilyCupGeo, greenMat);
    cup.position.z = -0.06;
    g.add(cup);

    for (let i = 0; i < 6; i++) {
      const outer = i % 2 === 0;
      const pivot = new THREE.Group();
      pivot.rotation.z = (i / 6) * Math.PI * 2 + (outer ? 0 : 0.06);
      const petal = new THREE.Mesh(outer ? lilyPetalGeo : lilyPetalInnerGeo, mat);
      petal.rotation.x = outer ? 0.92 : 0.76;
      petal.position.y = 0.05;
      petal.castShadow = true;
      pivot.add(petal);
      g.add(pivot);
    }

    // 6 stamens arching outward from throat
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.25;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, -0.04),
        new THREE.Vector3(Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0.24),
        new THREE.Vector3(Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0.44),
      ]);
      const fil = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 8, 0.011, 5, false)), stamenFilamentMat);
      g.add(fil);

      const anther = new THREE.Mesh(antherGeo, antherMat);
      anther.position.set(Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0.45);
      anther.rotation.set(0.3, a, Math.PI / 2);
      g.add(anther);
    }

    g.scale.setScalar(scale);
    return g;
  };

  const makeGerbera = (type: 'sunflower' | 'blush' | 'white', scale = 1): THREE.Group => {
    const g = new THREE.Group();
    const petalMat =
      type === 'sunflower' ? sunflowerPetalMat : type === 'blush' ? blushGerberaMat : whiteGerberaMat;

    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.z = 0.04;
    g.add(disc);

    const outerCount = 22;
    for (let i = 0; i < outerCount; i++) {
      const p = new THREE.Mesh(gerberaPetalGeo, petalMat);
      const a = (i / outerCount) * Math.PI * 2;
      p.rotation.z = a;
      p.rotateX(1.42);
      p.position.set(Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0);
      g.add(p);
    }
    const innerCount = 16;
    for (let i = 0; i < innerCount; i++) {
      const p = new THREE.Mesh(gerberaPetalGeo, petalMat);
      const a = ((i + 0.5) / innerCount) * Math.PI * 2;
      p.rotation.z = a;
      p.rotateX(1.24);
      p.scale.set(0.85, 0.85, 1);
      p.position.set(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.035);
      g.add(p);
    }

    g.scale.setScalar(scale);
    return g;
  };

  const makeRose = (pink: boolean, scale = 1): THREE.Group => {
    const g = new THREE.Group();
    const mat = pink ? pinkRoseMat : whiteRoseMat;
    const count = 18;
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const angle = i * 2.39996;
      const p = new THREE.Mesh(rosePetalGeo, mat);
      const pivot = new THREE.Group();
      pivot.rotation.z = angle;
      const radius = 0.02 + t * 0.16;
      p.position.set(0, radius, t * -0.06);
      p.rotation.x = 0.25 + t * 0.95;
      p.scale.setScalar(0.55 + t * 0.72);
      pivot.add(p);
      g.add(pivot);
    }
    g.scale.setScalar(scale);
    return g;
  };

  const makeTulip = (scale = 1): THREE.Group => {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(tulipPetalGeo, redTulipMat);
      petal.rotation.x = 0.28 + (i % 2) * 0.09;
      petal.position.z = 0.08;
      pivot.add(petal);
      g.add(pivot);
    }
    g.scale.setScalar(scale);
    return g;
  };

  const makeMiniBloom = (isCoral: boolean, scale = 1): THREE.Group => {
    const g = new THREE.Group();
    const disc = new THREE.Mesh(smallDiscGeo, goldCenterMat);
    disc.scale.setScalar(isCoral ? 0.55 : 0.75);
    disc.position.z = 0.02;
    g.add(disc);
    const petalMat = isCoral ? coralAccentMat : whiteGerberaMat;
    const cnt = isCoral ? 6 : 9;
    for (let i = 0; i < cnt; i++) {
      const p = new THREE.Mesh(miniPetalGeo, petalMat);
      const a = (i / cnt) * Math.PI * 2;
      p.rotation.z = a;
      p.rotateX(1.38);
      p.position.set(Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0);
      g.add(p);
    }
    g.scale.setScalar(scale);
    return g;
  };

  // Assemble the bouquet dome (arranged cleanly in 360° so every angle looks lush!)
  const bloomsGroup = new THREE.Group();
  bloomsGroup.position.set(0, 0.72, 0);
  root.add(bloomsGroup);

  const placeBloom = (
    mesh: THREE.Group,
    pos: [number, number, number],
    lookDir?: [number, number, number]
  ) => {
    mesh.position.set(pos[0], pos[1], pos[2]);
    if (lookDir) {
      mesh.lookAt(pos[0] + lookDir[0], pos[1] + lookDir[1], pos[2] + lookDir[2]);
    } else {
      mesh.lookAt(pos[0] * 1.4, pos[1] * 1.35 + 0.5, pos[2] * 1.4);
    }
    bloomsGroup.add(mesh);
  };

  const interactiveTargets: THREE.Object3D[] = [];
  const registerFlower = (mesh: THREE.Group, info: FlowerInfo) => {
    mesh.userData.flowerInfo = info;
    mesh.userData.baseScale = mesh.scale.x;
    mesh.userData.pulse = 0;
    mesh.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.ownerFlower = mesh;
      }
    });
    interactiveTargets.push(mesh);
  };

  const PINK_LILY_INFO: FlowerInfo = {
    id: 'pink-lily',
    name: 'Pink Stargazer Lily',
    meaning: 'Deep admiration, warmth, and a heart that lights up whenever you are near.',
  };
  const WHITE_LILY_INFO: FlowerInfo = {
    id: 'white-lily',
    name: 'White Lily',
    meaning: 'Pure, quiet devotion — calm and steady through every season.',
  };
  const SUNFLOWER_INFO: FlowerInfo = {
    id: 'sunflower',
    name: 'Golden Sunflower',
    meaning: 'Unwavering warmth — always turning toward your light.',
  };
  const BLUSH_GERBERA_INFO: FlowerInfo = {
    id: 'blush-gerbera',
    name: 'Blush Gerbera Daisy',
    meaning: 'Gentle affection, laughter, and the little moments that brighten a day.',
  };
  const WHITE_GERBERA_INFO: FlowerInfo = {
    id: 'white-gerbera',
    name: 'White Gerbera Daisy',
    meaning: 'Honest simplicity and effortless grace.',
  };
  const WHITE_ROSE_INFO: FlowerInfo = {
    id: 'white-rose',
    name: 'Ivory Rose',
    meaning: 'A timeless promise held quietly in the heart.',
  };
  const PINK_ROSE_INFO: FlowerInfo = {
    id: 'pink-rose',
    name: 'Soft Pink Rose',
    meaning: 'Gratitude, tenderness, and sweet appreciation.',
  };
  const TULIP_INFO: FlowerInfo = {
    id: 'red-tulip',
    name: 'Red Tulip',
    meaning: 'A simple, unmistakable declaration of love.',
  };

  // Signature Front Pink Stargazer Lilies
  const fl1 = makeLily(true, 1.02); registerFlower(fl1, PINK_LILY_INFO); placeBloom(fl1, [-0.55, 0.42, 0.72], [-0.45, 0.35, 1.0]);
  const fl2 = makeLily(true, 1.08); registerFlower(fl2, PINK_LILY_INFO); placeBloom(fl2, [0.36, 0.58, 0.68], [0.22, 0.48, 1.0]);
  const fl3 = makeLily(true, 1.04); registerFlower(fl3, PINK_LILY_INFO); placeBloom(fl3, [0.05, 0.06, 0.96], [0.02, 0.14, 1.1]);
  const fl4 = makeLily(true, 0.96); registerFlower(fl4, PINK_LILY_INFO); placeBloom(fl4, [-0.48, -0.35, 0.85], [-0.36, -0.1, 1.0]);
  // Back Pink Stargazer Lilies (for gorgeous 360° rotation!)
  const bl1 = makeLily(true, 1.0); registerFlower(bl1, PINK_LILY_INFO); placeBloom(bl1, [0.42, 0.38, -0.78], [0.4, 0.35, -1.0]);
  const bl2 = makeLily(true, 0.98); registerFlower(bl2, PINK_LILY_INFO); placeBloom(bl2, [-0.45, 0.25, -0.78], [-0.42, 0.28, -1.0]);
  const bl3 = makeLily(true, 0.95); registerFlower(bl3, PINK_LILY_INFO); placeBloom(bl3, [0.0, 0.78, -0.45], [0, 0.8, -0.6]);

  // Pure White Lilies
  const wl1 = makeLily(false, 1.04); registerFlower(wl1, WHITE_LILY_INFO); placeBloom(wl1, [0.95, 0.62, 0.35], [0.85, 0.5, 0.5]);
  const wl2 = makeLily(false, 0.98); registerFlower(wl2, WHITE_LILY_INFO); placeBloom(wl2, [0.58, -0.36, 0.84], [0.45, -0.12, 1.0]);
  const wl3 = makeLily(false, 0.96); registerFlower(wl3, WHITE_LILY_INFO); placeBloom(wl3, [-0.92, 0.32, -0.45], [-0.8, 0.4, -0.6]);

  // Golden Sunflowers
  const sf1 = makeGerbera('sunflower', 1.05); registerFlower(sf1, SUNFLOWER_INFO); placeBloom(sf1, [-0.72, 0.92, 0.22], [-0.55, 0.85, 0.65]);
  const sf2 = makeGerbera('sunflower', 1.08); registerFlower(sf2, SUNFLOWER_INFO); placeBloom(sf2, [1.14, 0.12, 0.42], [1.0, 0.15, 0.55]);
  const sf3 = makeGerbera('sunflower', 1.12); registerFlower(sf3, SUNFLOWER_INFO); placeBloom(sf3, [-0.95, -0.18, 0.62], [-0.8, -0.05, 0.8]);
  const sf4 = makeGerbera('sunflower', 1.02); registerFlower(sf4, SUNFLOWER_INFO); placeBloom(sf4, [0.76, 0.18, -0.78], [0.7, 0.25, -0.85]);
  const sf5 = makeGerbera('sunflower', 0.98); registerFlower(sf5, SUNFLOWER_INFO); placeBloom(sf5, [-0.15, -0.15, -0.98], [-0.15, 0.0, -1.0]);

  // Blush Pink & White Gerbera Daisies
  const gb1 = makeGerbera('white', 0.96); registerFlower(gb1, WHITE_GERBERA_INFO); placeBloom(gb1, [-1.05, 0.48, 0.4], [-0.85, 0.45, 0.55]);
  const gb2 = makeGerbera('blush', 0.88); registerFlower(gb2, BLUSH_GERBERA_INFO); placeBloom(gb2, [-0.25, 0.72, 0.68], [-0.2, 0.65, 0.95]);
  const gb3 = makeGerbera('white', 0.92); registerFlower(gb3, WHITE_GERBERA_INFO); placeBloom(gb3, [0.82, -0.08, 0.78], [0.75, 0.0, 0.85]);
  const gb4 = makeGerbera('blush', 0.88); registerFlower(gb4, BLUSH_GERBERA_INFO); placeBloom(gb4, [-1.22, -0.34, 0.32], [-0.95, -0.1, 0.6]);
  const gb5 = makeGerbera('blush', 0.86); registerFlower(gb5, BLUSH_GERBERA_INFO); placeBloom(gb5, [0.9, 0.48, -0.62], [0.8, 0.5, -0.7]);
  const gb6 = makeGerbera('white', 0.9); registerFlower(gb6, WHITE_GERBERA_INFO); placeBloom(gb6, [-0.72, 0.65, -0.58], [-0.65, 0.65, -0.7]);
  const gb7 = makeGerbera('blush', 0.86); registerFlower(gb7, BLUSH_GERBERA_INFO); placeBloom(gb7, [0.35, -0.25, -0.88], [0.3, -0.1, -1.0]);

  // White & Soft Pink Roses
  const rs1 = makeRose(false, 1.08); registerFlower(rs1, WHITE_ROSE_INFO); placeBloom(rs1, [0.0, -0.38, 0.92], [0, -0.12, 1.0]);
  const rs2 = makeRose(true, 1.02); registerFlower(rs2, PINK_ROSE_INFO); placeBloom(rs2, [0.58, 0.24, 0.74], [0.45, 0.25, 0.95]);
  const rs3 = makeRose(true, 1.04); registerFlower(rs3, PINK_ROSE_INFO); placeBloom(rs3, [-1.02, 0.16, 0.68], [-0.85, 0.15, 0.7]);
  const rs4 = makeRose(false, 0.98); registerFlower(rs4, WHITE_ROSE_INFO); placeBloom(rs4, [1.05, -0.26, 0.58], [0.9, -0.1, 0.7]);
  const rs5 = makeRose(true, 1.05); registerFlower(rs5, PINK_ROSE_INFO); placeBloom(rs5, [-0.12, 0.55, -0.82], [-0.1, 0.5, -1.0]);
  const rs6 = makeRose(false, 1.02); registerFlower(rs6, WHITE_ROSE_INFO); placeBloom(rs6, [0.62, 0.68, -0.35], [0.5, 0.7, -0.45]);
  const rs7 = makeRose(true, 0.96); registerFlower(rs7, PINK_ROSE_INFO); placeBloom(rs7, [-0.65, -0.25, -0.72], [-0.6, -0.1, -0.85]);

  // Signature Red Tulip peeking out at top-left!
  const tulip = makeTulip(1.08);
  registerFlower(tulip, TULIP_INFO);
  tulip.position.set(-0.78, 0.92, 0.45);
  tulip.rotation.set(0.28, 0.2, 0.28);
  bloomsGroup.add(tulip);

  // Soft interior green foliage cushion & peeking curved leaves
  const cushion = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.95, 20, 14)), greenMat);
  cushion.scale.set(1.22, 0.72, 0.98);
  cushion.position.set(0, -0.02, 0);
  bloomsGroup.add(cushion);

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const leaf = new THREE.Mesh(leafGeo, greenMat);
    const pivot = new THREE.Group();
    pivot.rotation.y = a;
    leaf.position.set(0, -0.35, 0.92);
    leaf.rotation.x = 1.05 + (i % 3) * 0.14;
    leaf.scale.setScalar(0.85 + (i % 2) * 0.22);
    pivot.add(leaf);
    bloomsGroup.add(pivot);
  }

  // Scattered charming chamomile daisies & coral red filler blossoms
  const miniSpots: Array<[number, number, number, boolean]> = [
    [-0.38, 0.95, 0.35, false],
    [0.24, 0.94, 0.32, false],
    [0.52, 0.92, 0.08, false],
    [-1.28, 0.28, 0.12, true],
    [-1.36, -0.04, 0.22, true],
    [1.26, 0.38, 0.18, true],
    [1.2, -0.42, 0.4, true],
    [0.08, 0.36, 0.95, true],
    [0.45, -0.08, 0.98, false],
    [-0.65, 0.08, 0.92, false],
    [0.92, 0.72, -0.15, false],
    [-0.32, 0.85, -0.52, false],
    [0.22, 0.78, -0.65, true],
    [-0.95, -0.18, -0.62, true],
    [0.98, -0.25, -0.55, false],
  ];
  miniSpots.forEach(([x, y, z, isCoral], i) => {
    const m = makeMiniBloom(isCoral, 0.95 + (i % 3) * 0.15);
    placeBloom(m, [x, y, z]);
  });

  // Greeting Note Card tucked near top-center (facing forward)
  const cardGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.56, 0.015));
  const cardMat = trackMat(new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.78 }));
  const cardEdgeMat = trackMat(new THREE.MeshStandardMaterial({ color: '#FAF5F0', roughness: 0.85 }));
  const card = new THREE.Mesh(cardGeo, [
    cardEdgeMat,
    cardEdgeMat,
    cardEdgeMat,
    cardEdgeMat,
    cardMat,
    cardEdgeMat,
  ]);
  card.position.set(0.06, 0.88, -0.06);
  card.rotation.set(-0.18, -0.06, -0.05);
  card.userData.isGreetingCard = true;
  interactiveTargets.push(card);
  bloomsGroup.add(card);

  // Sheer Pleated Ivory Organza Wrap (Full 360°!)
  const upperCollarGeo = trackGeo(
    createPleatedSkirtGeometry(0.46, 1.82, -0.25, 0.42, 26, 0.12, Math.PI * 2, 128, 16)
  );
  const upperCollar = new THREE.Mesh(upperCollarGeo, organzaMat);
  upperCollar.position.set(0, 0.34, 0);
  root.add(upperCollar);

  // Secondary softer inner ruffle collar
  const innerCollarGeo = trackGeo(
    createPleatedSkirtGeometry(0.42, 1.56, -0.12, 0.52, 20, 0.09, Math.PI * 2, 96, 12)
  );
  const innerCollar = new THREE.Mesh(innerCollarGeo, organzaMat);
  innerCollar.position.set(0, 0.42, 0);
  innerCollar.rotation.y = 0.25;
  root.add(innerCollar);

  // Glossy Pearl Beads along the outer wavy ruffled collar edge (InstancedMesh!)
  const pearlCount = 96;
  const pearlInst = new THREE.InstancedMesh(pearlGeo, pearlMat, pearlCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < pearlCount; i++) {
    const u = i / pearlCount;
    const angle = (u - 0.5) * Math.PI * 2;
    const pleat = Math.sin(u * 26 * Math.PI * 2) * 0.12;
    const wave = Math.sin(u * 9 * Math.PI * 2) * 0.08;
    const r = 1.82 + pleat * 0.65;
    const y = 0.34 + 0.42 + pleat * 0.45 + wave;
    dummy.position.set(Math.sin(angle) * r, y, Math.cos(angle) * r);
    dummy.scale.setScalar(0.85 + (i % 3) * 0.12);
    dummy.updateMatrix();
    pearlInst.setMatrixAt(i, dummy.matrix);
  }
  pearlInst.instanceMatrix.needsUpdate = true;
  pearlInst.computeBoundingSphere();
  root.add(pearlInst);

  // Cupped Lower Paper Cone tapering to waist
  const coneGeo = trackGeo(new THREE.CylinderGeometry(1.42, 0.38, 0.96, 42, 12, true));
  const coneMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#F5EDE2',
      roughness: 0.62,
      sheen: 0.45,
      sheenColor: new THREE.Color('#FFFFFF'),
      side: THREE.DoubleSide,
    })
  );
  const cone = new THREE.Mesh(coneGeo, coneMat);
  cone.position.set(0, -0.32, 0);
  root.add(cone);

  // Pleated Lower Flowing Skirt below ribbon waist
  const lowerSkirtGeo = trackGeo(
    createPleatedSkirtGeometry(0.36, 1.02, -0.78, -1.78, 22, 0.085, Math.PI * 2, 96, 12)
  );
  const lowerSkirt = new THREE.Mesh(lowerSkirtGeo, organzaMat);
  root.add(lowerSkirt);

  // White Satin Ribbon Waist Band
  const waistGeo = trackGeo(new THREE.TorusGeometry(0.41, 0.075, 12, 42));
  waistGeo.rotateX(Math.PI / 2);
  const waist = new THREE.Mesh(waistGeo, ribbonMat);
  waist.position.set(0, -0.78, 0);
  root.add(waist);

  // Ribbon Bow Knot
  const knotGeo = trackGeo(new THREE.SphereGeometry(0.11, 14, 10));
  knotGeo.scale(1.15, 0.85, 0.85);
  const knot = new THREE.Mesh(knotGeo, ribbonMat);
  knot.position.set(0, -0.82, 0.46);
  root.add(knot);

  // Bow Loops (Left & Right)
  const makeBowLoop = (dir: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.82, 0.46),
      new THREE.Vector3(dir * 0.42, -0.68, 0.56),
      new THREE.Vector3(dir * 0.64, -0.96, 0.48),
      new THREE.Vector3(dir * 0.25, -0.98, 0.44),
      new THREE.Vector3(0, -0.82, 0.46),
    ]);
    return new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 24, 0.052, 8, false)), ribbonMat);
  };
  root.add(makeBowLoop(-1));
  root.add(makeBowLoop(1));

  // Trailing Satin Ribbon Tails
  const makeTail = (dir: number, sway: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.05, -0.84, 0.46),
      new THREE.Vector3(dir * 0.16, -1.25, 0.56),
      new THREE.Vector3(dir * (0.28 + sway), -1.68, 0.46),
      new THREE.Vector3(dir * (0.48 + sway), -2.06, 0.62),
    ]);
    return new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 24, 0.045, 7, false)), ribbonMat);
  };
  root.add(makeTail(-1, 0.02));
  root.add(makeTail(1, 0.12));

  // Center bouquet vertically around origin for balanced orbit
  root.position.y = 0.08;

  // Floating ambient bokeh glow particles around the bouquet
  const pCount = 54;
  const pPositions = new Float32Array(pCount * 3);
  const pColors = new Float32Array(pCount * 3);
  const palette = [
    new THREE.Color('#FFB7C9'),
    new THREE.Color('#FFE5C4'),
    new THREE.Color('#F5A6BE'),
    new THREE.Color('#FFFFFF'),
  ];
  for (let i = 0; i < pCount; i++) {
    const r = 2.1 + Math.random() * 2.4;
    const theta = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 4.4;
    pPositions[i * 3] = Math.cos(theta) * r;
    pPositions[i * 3 + 1] = y;
    pPositions[i * 3 + 2] = Math.sin(theta) * r;
    const c = palette[i % palette.length];
    pColors[i * 3] = c.r;
    pColors[i * 3 + 1] = c.g;
    pColors[i * 3 + 2] = c.b;
  }

  const [pc, pctx] = makeCanvas(64, 64);
  const prg = pctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  prg.addColorStop(0, 'rgba(255,255,255,0.95)');
  prg.addColorStop(0.4, 'rgba(255,220,235,0.48)');
  prg.addColorStop(1, 'rgba(255,220,235,0)');
  pctx.fillStyle = prg;
  pctx.fillRect(0, 0, 64, 64);
  const pTex = trackTex(finalizeTexture(pc, maxAniso, true));

  const pGeo = trackGeo(new THREE.BufferGeometry());
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
  const pMat = trackMat(
    new THREE.PointsMaterial({
      size: 0.22,
      map: pTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const particles = new THREE.Points(pGeo, pMat);

  // Delicate 3D falling rose & lily petals (InstancedMesh — 48 curved drifting petals)
  const fallPetalGeo = trackGeo(createCurvedPetalGeometry(0.18, 0.13, 0.06, 0.03, 0.7, 4, 6));
  fallPetalGeo.center();
  const fallPetalMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      roughness: 0.48,
      sheen: 0.7,
      sheenColor: new THREE.Color('#FFEBF2'),
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    })
  );
  const petalCount = 48;
  const fallingPetals = new THREE.InstancedMesh(fallPetalGeo, fallPetalMat, petalCount);
  fallingPetals.frustumCulled = false;

  const petalTintChoices = [
    new THREE.Color('#FFB7C9'),
    new THREE.Color('#F48FB1'),
    new THREE.Color('#FFF0F3'),
    new THREE.Color('#FFE3C4'),
    new THREE.Color('#FAF5EE'),
  ];
  const petalStates: FallingPetalState[] = [];
  const pDummy = new THREE.Object3D();

  for (let i = 0; i < petalCount; i++) {
    const rad = 1.1 + Math.random() * 2.9;
    const angle = Math.random() * Math.PI * 2;
    const state: FallingPetalState = {
      x: Math.cos(angle) * rad,
      y: -2.4 + Math.random() * 6.0,
      z: Math.sin(angle) * rad,
      speedY: 0.22 + Math.random() * 0.26,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 0.28 + Math.random() * 0.35,
      rotX: Math.random() * Math.PI * 2,
      rotY: Math.random() * Math.PI * 2,
      rotZ: Math.random() * Math.PI * 2,
      rotSpeedX: (Math.random() - 0.5) * 0.9,
      rotSpeedY: (Math.random() - 0.5) * 0.85,
      rotSpeedZ: (Math.random() - 0.5) * 0.7,
      scale: 0.72 + Math.random() * 0.65,
    };
    petalStates.push(state);
    pDummy.position.set(state.x, state.y, state.z);
    pDummy.rotation.set(state.rotX, state.rotY, state.rotZ);
    pDummy.scale.setScalar(state.scale);
    pDummy.updateMatrix();
    fallingPetals.setMatrixAt(i, pDummy.matrix);
    fallingPetals.setColorAt(i, petalTintChoices[i % petalTintChoices.length]);
  }
  fallingPetals.instanceMatrix.needsUpdate = true;
  if (fallingPetals.instanceColor) fallingPetals.instanceColor.needsUpdate = true;

  return {
    group: root,
    particles,
    fallingPetals,
    petalStates,
    interactiveTargets,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
