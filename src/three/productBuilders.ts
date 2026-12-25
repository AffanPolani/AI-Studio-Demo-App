import * as THREE from 'three';
import type { Model3DId, ProductFinish } from '../data/storefront';
import {
  createAcousticMeshTexture,
  createBrushedMetalTexture,
  createFragranceLabelTexture,
  createWatchDialTexture,
} from './proceduralTextures';

export interface ExplodablePart {
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  offset: THREE.Vector3;
}

export interface BuiltProductModel {
  root: THREE.Group;
  explodables: ExplodablePart[];
  applyFinish: (finish: ProductFinish, maxAnisotropy: number) => void;
  updateDynamic?: (elapsed: number, isSoftwareGl: boolean) => void;
  dispose: () => void;
  targetCenterY: number;
  heroCameraPos: THREE.Vector3;
  frontCameraPos: THREE.Vector3;
  topCameraPos: THREE.Vector3;
  detailCameraPos: THREE.Vector3;
}

function groundGroup(group: THREE.Group): void {
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  if (isFinite(box.min.y)) {
    group.position.y -= box.min.y;
  }
}

function disposeGroup(group: THREE.Group, extraTextures: THREE.Texture[]): void {
  const disposedGeos = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();

  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      if (obj.geometry && !disposedGeos.has(obj.geometry)) {
        disposedGeos.add(obj.geometry);
        obj.geometry.dispose();
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m && !disposedMats.has(m)) {
          disposedMats.add(m);
          m.dispose();
        }
      }
    }
  });
  for (const t of extraTextures) {
    t.dispose();
  }
}

export function buildProductModel(
  modelId: Model3DId,
  initialFinish: ProductFinish,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltProductModel {
  switch (modelId) {
    case 'watch':
      return buildWatch(initialFinish, maxAnisotropy, isSoftwareGl);
    case 'flacon':
      return buildFlacon(initialFinish, maxAnisotropy, isSoftwareGl);
    case 'headphones':
    default:
      return buildHeadphones(initialFinish, maxAnisotropy, isSoftwareGl);
  }
}

/* ============================================================================
 * 1. AETHER ANC HEADPHONES (14+ distinct sculpted PBR parts)
 * ============================================================================ */
function buildHeadphones(
  initialFinish: ProductFinish,
  maxAnisotropy: number,
  _isSoftwareGl: boolean
): BuiltProductModel {
  const root = new THREE.Group();
  const assembly = new THREE.Group();
  root.add(assembly);

  const brushedTex = createBrushedMetalTexture(maxAnisotropy);
  const meshTex = createAcousticMeshTexture(maxAnisotropy);
  const extraTextures: THREE.Texture[] = [brushedTex, meshTex];

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: initialFinish.primaryHex,
    metalness: initialFinish.metalness,
    roughness: initialFinish.roughness,
    bumpMap: brushedTex,
    bumpScale: 0.008,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
  });

  const frameSteelMat = new THREE.MeshPhysicalMaterial({
    color: initialFinish.secondaryHex,
    metalness: 0.94,
    roughness: 0.2,
    bumpMap: brushedTex,
    bumpScale: 0.005,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: initialFinish.accentHex,
    metalness: 0.88,
    roughness: 0.26,
  });

  const leatherMat = new THREE.MeshStandardMaterial({
    color: initialFinish.cushionHex,
    metalness: 0.06,
    roughness: 0.78,
  });

  const acousticMat = new THREE.MeshStandardMaterial({
    map: meshTex,
    color: '#ffffff',
    metalness: 0.15,
    roughness: 0.82,
  });

  const driverRingMat = new THREE.MeshStandardMaterial({
    color: '#C8A366',
    metalness: 0.92,
    roughness: 0.24,
  });

  const explodables: ExplodablePart[] = [];
  const registerExplodable = (obj: THREE.Object3D, offset: THREE.Vector3) => {
    explodables.push({
      object: obj,
      basePos: obj.position.clone(),
      offset,
    });
  };

  // Dual curved spring-steel headband arcs (signature silhouette)
  const arcOuterCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.02, 1.38, 0),
    new THREE.Vector3(-0.92, 2.02, 0),
    new THREE.Vector3(-0.52, 2.46, 0),
    new THREE.Vector3(0, 2.58, 0),
    new THREE.Vector3(0.52, 2.46, 0),
    new THREE.Vector3(0.92, 2.02, 0),
    new THREE.Vector3(1.02, 1.38, 0),
  ]);
  const bandGroup = new THREE.Group();
  for (const zOff of [-0.075, 0.075]) {
    const arcGeo = new THREE.TubeGeometry(arcOuterCurve, 56, 0.032, 14, false);
    const arcMesh = new THREE.Mesh(arcGeo, frameSteelMat);
    arcMesh.position.z = zOff;
    arcMesh.castShadow = true;
    arcMesh.receiveShadow = true;
    bandGroup.add(arcMesh);
  }
  assembly.add(bandGroup);
  registerExplodable(bandGroup, new THREE.Vector3(0, 0.45, 0));

  // Cushioned leather inner headband arch
  const innerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.88, 1.56, 0),
    new THREE.Vector3(-0.74, 2.04, 0),
    new THREE.Vector3(-0.4, 2.34, 0),
    new THREE.Vector3(0, 2.41, 0),
    new THREE.Vector3(0.4, 2.34, 0),
    new THREE.Vector3(0.74, 2.04, 0),
    new THREE.Vector3(0.88, 1.56, 0),
  ]);
  const headbandPadGeo = new THREE.TubeGeometry(innerCurve, 48, 0.105, 18, false);
  const headbandPad = new THREE.Mesh(headbandPadGeo, leatherMat);
  headbandPad.scale.set(1.06, 0.88, 1.38);
  headbandPad.position.y = 0.28;
  headbandPad.castShadow = true;
  headbandPad.receiveShadow = true;
  assembly.add(headbandPad);
  registerExplodable(headbandPad, new THREE.Vector3(0, 0.18, 0));

  // Build Left (-1) and Right (+1) earcup assemblies
  for (const side of [-1, 1] as const) {
    // Hinge clamp collar
    const clampGeo = new THREE.CylinderGeometry(0.088, 0.082, 0.34, 24);
    const clamp = new THREE.Mesh(clampGeo, shellMat);
    clamp.position.set(side * 1.0, 1.38, 0);
    clamp.rotation.z = side * -0.14;
    clamp.castShadow = true;
    assembly.add(clamp);
    registerExplodable(clamp, new THREE.Vector3(side * 0.25, 0.25, 0));

    // Machined accent collar ring on hinge
    const collarGeo = new THREE.TorusGeometry(0.086, 0.015, 12, 24);
    const collar = new THREE.Mesh(collarGeo, accentMat);
    collar.position.set(side * 0.98, 1.24, 0);
    collar.rotation.x = Math.PI / 2;
    collar.rotation.y = side * 0.14;
    assembly.add(collar);
    registerExplodable(collar, new THREE.Vector3(side * 0.25, 0.22, 0));

    // Forked curved yoke arms
    const yokeGroup = new THREE.Group();
    for (const zSign of [-1, 1]) {
      const yokeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.99, 1.22, 0),
        new THREE.Vector3(side * 1.03, 1.04, zSign * 0.22),
        new THREE.Vector3(side * 0.96, 0.72, zSign * 0.44),
      ]);
      const arm = new THREE.Mesh(
        new THREE.TubeGeometry(yokeCurve, 22, 0.028, 12, false),
        frameSteelMat
      );
      arm.castShadow = true;
      yokeGroup.add(arm);

      // Pivot cap screw
      const pin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.04, 20),
        accentMat
      );
      pin.position.set(side * 0.96, 0.72, zSign * 0.44);
      pin.rotation.x = Math.PI / 2;
      yokeGroup.add(pin);
    }
    assembly.add(yokeGroup);
    registerExplodable(yokeGroup, new THREE.Vector3(side * 0.35, 0.05, 0));

    // Earcup pivot container angled slightly inward for natural stance
    const cupPivot = new THREE.Group();
    cupPivot.position.set(side * 0.64, 0.68, 0);
    cupPivot.rotation.z = side * 0.18;
    cupPivot.rotation.y = side * -0.06;
    assembly.add(cupPivot);

    // 1. Sculpted aluminum outer earcup shell (LatheGeometry)
    const cupPoints = [
      new THREE.Vector2(0.001, 0.24),
      new THREE.Vector2(0.32, 0.24),
      new THREE.Vector2(0.45, 0.205),
      new THREE.Vector2(0.51, 0.13),
      new THREE.Vector2(0.52, -0.04),
      new THREE.Vector2(0.47, -0.06),
      new THREE.Vector2(0.001, -0.06),
    ];
    const outerShellGeo = new THREE.LatheGeometry(cupPoints, 48);
    const outerShell = new THREE.Mesh(outerShellGeo, shellMat);
    outerShell.rotation.z = side === 1 ? -Math.PI / 2 : Math.PI / 2;
    outerShell.position.x = side * 0.16;
    outerShell.scale.set(1.0, 1.0, 1.18);
    outerShell.castShadow = true;
    outerShell.receiveShadow = true;
    cupPivot.add(outerShell);
    registerExplodable(outerShell, new THREE.Vector3(side * 0.95, 0, 0));

    // Brushed outer trim bezel ring
    const trimRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.016, 16, 48),
      accentMat
    );
    trimRing.rotation.y = Math.PI / 2;
    trimRing.position.x = side * 0.36;
    trimRing.scale.set(1.18, 1.0, 1.0);
    cupPivot.add(trimRing);
    registerExplodable(trimRing, new THREE.Vector3(side * 1.12, 0, 0));

    // Tactile volume dial crown on right earcup
    if (side === 1) {
      const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.07, 28),
        accentMat
      );
      dial.position.set(0.24, -0.22, 0.48);
      dial.rotation.x = Math.PI / 2;
      cupPivot.add(dial);
      registerExplodable(dial, new THREE.Vector3(1.15, -0.05, 0.1));

      // Secondary ANC button
      const ancBtn = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.025, 0.11, 6, 12),
        frameSteelMat
      );
      ancBtn.position.set(0.24, 0.05, 0.56);
      ancBtn.rotation.z = 0.02;
      cupPivot.add(ancBtn);
      registerExplodable(ancBtn, new THREE.Vector3(1.15, 0, 0.14));
    }

    // 2. Internal 44mm Acoustic Driver Ring (revealed on exploded view!)
    const driverGroup = new THREE.Group();
    const driverPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 0.03, 36),
      frameSteelMat
    );
    driverPlate.rotation.z = Math.PI / 2;
    driverPlate.scale.set(1.0, 1.0, 1.12);
    driverGroup.add(driverPlate);

    const coilRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.032, 16, 40),
      driverRingMat
    );
    coilRing.rotation.y = Math.PI / 2;
    coilRing.position.x = side * 0.02;
    driverGroup.add(coilRing);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      acousticMat
    );
    dome.rotation.z = side === 1 ? -Math.PI / 2 : Math.PI / 2;
    dome.position.x = side * 0.015;
    driverGroup.add(dome);

    driverGroup.position.x = side * 0.11;
    cupPivot.add(driverGroup);
    registerExplodable(driverGroup, new THREE.Vector3(side * 0.52, 0, 0));

    // 3. Acoustic Mesh Inner Baffle
    const baffle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.02, 36),
      acousticMat
    );
    baffle.rotation.z = Math.PI / 2;
    baffle.scale.set(1.0, 1.0, 1.15);
    baffle.position.x = side * 0.02;
    cupPivot.add(baffle);
    registerExplodable(baffle, new THREE.Vector3(side * 0.18, 0, 0));

    // 4. Plush Sculpted Ear Cushion
    const cushion = new THREE.Mesh(
      new THREE.TorusGeometry(0.385, 0.145, 24, 48),
      leatherMat
    );
    cushion.rotation.y = Math.PI / 2;
    cushion.scale.set(1.18, 1.0, 0.96);
    cushion.position.x = side * -0.04;
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    cupPivot.add(cushion);
    registerExplodable(cushion, new THREE.Vector3(side * -0.18, 0, 0));
  }

  groundGroup(root);

  const applyFinish = (finish: ProductFinish) => {
    shellMat.color.set(finish.primaryHex);
    shellMat.metalness = finish.metalness;
    shellMat.roughness = finish.roughness;
    frameSteelMat.color.set(finish.secondaryHex);
    accentMat.color.set(finish.accentHex);
    leatherMat.color.set(finish.cushionHex);
  };

  return {
    root,
    explodables,
    applyFinish,
    dispose: () => disposeGroup(root, extraTextures),
    targetCenterY: 1.26,
    heroCameraPos: new THREE.Vector3(2.8, 1.95, 3.85),
    frontCameraPos: new THREE.Vector3(0, 1.35, 4.4),
    topCameraPos: new THREE.Vector3(0.2, 4.6, 1.85),
    detailCameraPos: new THREE.Vector3(2.15, 0.95, 1.75),
  };
}

/* ============================================================================
 * 2. CHRONO K-04 AUTOMATIC WATCH (Multi-layer horology showcase)
 * ============================================================================ */
function buildWatch(
  initialFinish: ProductFinish,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltProductModel {
  const root = new THREE.Group();
  const brushedTex = createBrushedMetalTexture(maxAnisotropy);
  let dialTex = createWatchDialTexture(initialFinish, maxAnisotropy);
  const extraTextures: THREE.Texture[] = [brushedTex, dialTex];

  const caseMat = new THREE.MeshPhysicalMaterial({
    color: initialFinish.primaryHex,
    metalness: initialFinish.metalness,
    roughness: Math.max(0.16, initialFinish.roughness - 0.08),
    bumpMap: brushedTex,
    bumpScale: 0.004,
    clearcoat: 0.4,
  });

  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: initialFinish.secondaryHex,
    metalness: 0.94,
    roughness: 0.16,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: initialFinish.accentHex,
    metalness: 0.92,
    roughness: 0.22,
  });

  const strapMat = new THREE.MeshStandardMaterial({
    color: initialFinish.cushionHex,
    metalness: 0.04,
    roughness: 0.82,
  });

  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    metalness: 0.25,
    roughness: 0.45,
  });

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    metalness: 0,
    roughness: 0.04,
    transmission: isSoftwareGl ? 0 : 0.92,
    transparent: true,
    opacity: isSoftwareGl ? 0.24 : 1,
    ior: 1.76,
    thickness: 0.12,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const plinthMat = new THREE.MeshStandardMaterial({
    color: '#1b1f25',
    metalness: 0.18,
    roughness: 0.72,
  });

  const explodables: ExplodablePart[] = [];
  const reg = (object: THREE.Object3D, offset: THREE.Vector3) => {
    explodables.push({ object, basePos: object.position.clone(), offset });
  };

  // Architectural display cradle plinth
  const plinthBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 0.94, 0.12, 48),
    plinthMat
  );
  plinthBase.position.y = 0.06;
  plinthBase.receiveShadow = true;
  plinthBase.castShadow = true;
  root.add(plinthBase);

  const plinthStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.075, 0.92, 24),
    bezelMat
  );
  plinthStem.position.set(0, 0.54, -0.2);
  plinthStem.rotation.x = 0.16;
  root.add(plinthStem);

  // Tilted watch head container facing hero camera comfortably
  const watchGroup = new THREE.Group();
  watchGroup.position.set(0, 1.38, 0.06);
  watchGroup.rotation.x = -0.24;
  root.add(watchGroup);

  // 1. Main Machined Case Body
  const caseRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 0.84, 0.34, 64),
    caseMat
  );
  caseRing.rotation.x = Math.PI / 2;
  caseRing.castShadow = true;
  caseRing.receiveShadow = true;
  watchGroup.add(caseRing);

  // Sculpted tapered lugs (4)
  for (const xSign of [-1, 1]) {
    for (const ySign of [-1, 1]) {
      const lugShape = new THREE.Shape();
      lugShape.moveTo(0, 0);
      lugShape.lineTo(0.18, 0);
      lugShape.lineTo(0.13, 0.5);
      lugShape.lineTo(0.01, 0.5);
      lugShape.closePath();

      const lugGeo = new THREE.ExtrudeGeometry(lugShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.02,
        bevelSegments: 2,
      });
      lugGeo.center();
      const lug = new THREE.Mesh(lugGeo, caseMat);
      lug.position.set(xSign * 0.44, ySign * 0.86, -0.02);
      if (ySign === -1) lug.rotation.z = Math.PI;
      if (xSign === -1) lug.rotation.y = Math.PI;
      lug.rotation.x = ySign * -0.18;
      lug.castShadow = true;
      watchGroup.add(lug);
    }
  }

  // Crown + twin chronograph pushers at 3 o'clock
  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.16, 24),
    accentMat
  );
  crown.rotation.z = Math.PI / 2;
  crown.position.set(0.92, 0, 0);
  watchGroup.add(crown);

  for (const py of [0.34, -0.34]) {
    const pusher = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.062, 0.15, 20),
      bezelMat
    );
    pusher.rotation.z = Math.PI / 2;
    pusher.position.set(0.86, py, 0);
    pusher.rotation.z = Math.PI / 2 + (py > 0 ? 0.36 : -0.36);
    watchGroup.add(pusher);
  }

  // Curved leather strap upper & lower arcs
  const strapGroup = new THREE.Group();
  const topStrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.92, -0.06),
    new THREE.Vector3(0, 1.18, -0.26),
    new THREE.Vector3(0, 1.1, -0.68),
    new THREE.Vector3(0, 0.45, -0.96),
  ]);
  const botStrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.92, -0.06),
    new THREE.Vector3(0, -1.16, -0.28),
    new THREE.Vector3(0, -1.02, -0.7),
    new THREE.Vector3(0, -0.42, -0.96),
  ]);
  for (const curve of [topStrapCurve, botStrapCurve]) {
    const strap = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 28, 0.085, 10, false),
      strapMat
    );
    strap.scale.set(4.1, 1.0, 0.75);
    strap.castShadow = true;
    strapGroup.add(strap);
  }
  watchGroup.add(strapGroup);
  reg(strapGroup, new THREE.Vector3(0, 0, -0.35));

  // 2. Exhibition Caseback (explodes rear)
  const caseback = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.72, 0.1, 48),
    bezelMat
  );
  caseback.rotation.x = Math.PI / 2;
  caseback.position.z = -0.2;
  watchGroup.add(caseback);
  reg(caseback, new THREE.Vector3(0, 0, -0.95));

  // 3. Brass Automatic Movement Gear Ring (revealed on exploded view!)
  const movementGroup = new THREE.Group();
  const movePlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 0.06, 40),
    bezelMat
  );
  movePlate.rotation.x = Math.PI / 2;
  movementGroup.add(movePlate);

  const rotor = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.045, 12, 36, Math.PI * 1.1),
    accentMat
  );
  rotor.position.z = -0.04;
  movementGroup.add(rotor);

  const gearCenter = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.035, 10, 24),
    accentMat
  );
  gearCenter.position.set(0.22, 0.18, 0.04);
  movementGroup.add(gearCenter);

  movementGroup.position.z = -0.06;
  watchGroup.add(movementGroup);
  reg(movementGroup, new THREE.Vector3(0, 0, -0.45));

  // 4. Procedural Sunburst Watch Dial
  const dialDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.73, 0.73, 0.03, 64),
    dialMat
  );
  dialDisc.rotation.x = Math.PI / 2;
  dialDisc.rotation.y = Math.PI; // keep text upright facing +Z
  dialDisc.position.z = 0.09;
  // Orient cylinder cap upright so UV maps cleanly across the dial face
  const dialFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.73, 64),
    dialMat
  );
  dialFace.position.z = 0.11;
  const dialContainer = new THREE.Group();
  dialContainer.add(dialDisc);
  dialContainer.add(dialFace);
  dialDisc.visible = false;
  watchGroup.add(dialContainer);
  reg(dialContainer, new THREE.Vector3(0, 0, 0.18));

  // 5. Sculpted Watch Hands (sweep smoothly!)
  const handsGroup = new THREE.Group();
  handsGroup.position.z = 0.15;

  const hourPivot = new THREE.Group();
  const hourHand = new THREE.Mesh(
    new THREE.BoxGeometry(0.048, 0.38, 0.016),
    accentMat
  );
  hourHand.position.y = 0.16;
  hourPivot.add(hourHand);
  hourPivot.rotation.z = -0.9; // ~10:10 aesthetic

  const minPivot = new THREE.Group();
  const minHand = new THREE.Mesh(
    new THREE.BoxGeometry(0.034, 0.56, 0.016),
    accentMat
  );
  minHand.position.y = 0.25;
  minPivot.add(minHand);
  minPivot.rotation.z = 0.92;

  const secPivot = new THREE.Group();
  const secHand = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.62, 0.012),
    new THREE.MeshStandardMaterial({ color: '#D4A85F', metalness: 0.9, roughness: 0.2 })
  );
  secHand.position.y = 0.24;
  secPivot.add(secHand);

  const centerPin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 0.04, 24),
    accentMat
  );
  centerPin.rotation.x = Math.PI / 2;

  handsGroup.add(hourPivot, minPivot, secPivot, centerPin);
  watchGroup.add(handsGroup);
  reg(handsGroup, new THREE.Vector3(0, 0, 0.48));

  // 6. Stepped Chamfered Bezel Ring
  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.79, 0.088, 24, 64),
    bezelMat
  );
  bezel.position.z = 0.16;
  bezel.castShadow = true;
  watchGroup.add(bezel);
  reg(bezel, new THREE.Vector3(0, 0, 0.78));

  // 7. Domed Sapphire Crystal (mathematically seated inside bezel inner lip)
  const crystalRadius = 1.15;
  const crystalTheta = Math.asin(0.725 / crystalRadius);
  const crystal = new THREE.Mesh(
    new THREE.SphereGeometry(crystalRadius, 48, 24, 0, Math.PI * 2, 0, crystalTheta),
    crystalMat
  );
  crystal.rotation.x = Math.PI / 2;
  crystal.scale.set(1, 0.46, 1);
  crystal.position.z = -0.22;
  crystal.renderOrder = 3;
  // Use clean container so base offset works intuitively
  const crystalGroup = new THREE.Group();
  crystalGroup.add(crystal);
  crystalGroup.position.z = 0;
  watchGroup.add(crystalGroup);
  reg(crystalGroup, new THREE.Vector3(0, 0, 1.15));

  groundGroup(root);

  const applyFinish = (finish: ProductFinish, anisotropy: number) => {
    caseMat.color.set(finish.primaryHex);
    caseMat.metalness = finish.metalness;
    caseMat.roughness = Math.max(0.16, finish.roughness - 0.08);
    bezelMat.color.set(finish.secondaryHex);
    accentMat.color.set(finish.accentHex);
    strapMat.color.set(finish.cushionHex);

    const newDialTex = createWatchDialTexture(finish, anisotropy);
    dialMat.map = newDialTex;
    dialMat.needsUpdate = true;
    dialTex.dispose();
    dialTex = newDialTex;
    extraTextures[1] = dialTex;
  };

  const updateDynamic = (elapsed: number, softwareGl: boolean) => {
    if (!softwareGl) {
      secPivot.rotation.z = -elapsed * ((Math.PI * 2) / 60);
    }
    rotor.rotation.z = Math.sin(elapsed * 0.6) * 0.25;
  };

  return {
    root,
    explodables,
    applyFinish,
    updateDynamic,
    dispose: () => disposeGroup(root, extraTextures),
    targetCenterY: 1.3,
    heroCameraPos: new THREE.Vector3(1.85, 1.75, 3.45),
    frontCameraPos: new THREE.Vector3(0, 1.48, 3.65),
    topCameraPos: new THREE.Vector3(0.05, 4.1, 1.35),
    detailCameraPos: new THREE.Vector3(0.95, 1.42, 1.95),
  };
}

/* ============================================================================
 * 3. NOCTURNE BOTANICAL FLACON (Fluted optical glass + machined cap)
 * ============================================================================ */
function buildFlacon(
  initialFinish: ProductFinish,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltProductModel {
  const root = new THREE.Group();
  const brushedTex = createBrushedMetalTexture(maxAnisotropy);
  let labelTex = createFragranceLabelTexture(initialFinish, maxAnisotropy);
  const extraTextures: THREE.Texture[] = [brushedTex, labelTex];

  const capMetalMat = new THREE.MeshPhysicalMaterial({
    color: initialFinish.primaryHex,
    metalness: Math.max(0.75, initialFinish.metalness),
    roughness: Math.max(0.18, initialFinish.roughness - 0.06),
    bumpMap: brushedTex,
    bumpScale: 0.006,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: initialFinish.accentHex,
    metalness: 0.94,
    roughness: 0.22,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#EEF2F1',
    metalness: 0.05,
    roughness: 0.06,
    transmission: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.36 : 1,
    ior: 1.54,
    thickness: 0.65,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: initialFinish.liquidHex,
    metalness: 0.02,
    roughness: 0.14,
    transparent: true,
    opacity: 0.84,
    clearcoat: 0.8,
  });

  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    metalness: 0.02,
    roughness: 0.84,
  });

  const explodables: ExplodablePart[] = [];
  const reg = (object: THREE.Object3D, offset: THREE.Vector3) => {
    explodables.push({ object, basePos: object.position.clone(), offset });
  };

  // 1. Heavy glass pedestal base & fluted body
  const glassGroup = new THREE.Group();
  const basePlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.74, 0.22, 48),
    glassMat
  );
  basePlate.position.y = 0.11;
  basePlate.renderOrder = 2;
  glassGroup.add(basePlate);

  // Fluted architectural outer wall (cylinders arranged around perimeter)
  const coreBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.78, 1.55, 48),
    glassMat
  );
  coreBody.position.y = 0.96;
  coreBody.renderOrder = 2;
  glassGroup.add(coreBody);

  const fluteGeo = new THREE.CylinderGeometry(0.068, 0.068, 1.48, 14);
  const fluteCount = 24;
  for (let i = 0; i < fluteCount; i++) {
    const angle = (i / fluteCount) * Math.PI * 2;
    // Skip front face center slightly so label sits flush and crisp
    if (Math.cos(angle) > 0.78) continue;
    const flute = new THREE.Mesh(fluteGeo, glassMat);
    flute.position.set(Math.sin(angle) * 0.76, 0.96, Math.cos(angle) * 0.76);
    flute.renderOrder = 2;
    glassGroup.add(flute);
  }

  // Tapered glass shoulder
  const shoulderPoints = [
    new THREE.Vector2(0.78, 0),
    new THREE.Vector2(0.78, 0.06),
    new THREE.Vector2(0.68, 0.2),
    new THREE.Vector2(0.32, 0.29),
    new THREE.Vector2(0.32, 0.34),
  ];
  const shoulder = new THREE.Mesh(
    new THREE.LatheGeometry(shoulderPoints, 48),
    glassMat
  );
  shoulder.position.y = 1.72;
  shoulder.renderOrder = 2;
  glassGroup.add(shoulder);

  root.add(glassGroup);

  // 2. Inner colored fragrance liquid core (visible through optical glass)
  const liquidGroup = new THREE.Group();
  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.66, 0.66, 1.24, 40),
    liquidMat
  );
  liquid.position.y = 0.88;
  liquid.renderOrder = 1;
  liquidGroup.add(liquid);

  // Internal glass dip tube
  const dipTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 1.65, 12),
    new THREE.MeshStandardMaterial({
      color: '#e5e7eb',
      transparent: true,
      opacity: 0.65,
      roughness: 0.1,
    })
  );
  dipTube.position.y = 1.1;
  liquidGroup.add(dipTube);

  root.add(liquidGroup);
  reg(liquidGroup, new THREE.Vector3(0, -0.1, 0));

  // 3. Minimalist curved front apothecary label
  const labelGeo = new THREE.CylinderGeometry(
    0.798,
    0.798,
    0.96,
    32,
    1,
    true,
    -0.58,
    1.16
  );
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 1.02;
  labelMesh.renderOrder = 4;
  root.add(labelMesh);
  reg(labelMesh, new THREE.Vector3(0, 0, 0.65));

  // 4. Stepped Metal Neck Collar
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.35, 0.2, 36),
    accentMat
  );
  collar.position.y = 2.12;
  collar.castShadow = true;
  root.add(collar);
  reg(collar, new THREE.Vector3(0, 0.38, 0));

  // 5. Fine Mist Atomizer Nozzle
  const nozzleGroup = new THREE.Group();
  const nozzleBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.17, 0.26, 28),
    capMetalMat
  );
  nozzleBody.position.y = 2.34;
  const sprayOrifice = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.06, 16),
    accentMat
  );
  sprayOrifice.rotation.x = Math.PI / 2;
  sprayOrifice.position.set(0, 2.37, 0.165);
  nozzleGroup.add(nozzleBody, sprayOrifice);
  root.add(nozzleGroup);
  reg(nozzleGroup, new THREE.Vector3(0, 0.72, 0));

  // 6. Weighted Magnetic Cylindrical Cap
  const capGroup = new THREE.Group();
  const capPoints = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.36, 0),
    new THREE.Vector2(0.36, 0.56),
    new THREE.Vector2(0.32, 0.62),
    new THREE.Vector2(0.001, 0.62),
  ];
  const capShell = new THREE.Mesh(
    new THREE.LatheGeometry(capPoints, 48),
    capMetalMat
  );
  capShell.position.y = 2.18;
  capShell.castShadow = true;
  capShell.receiveShadow = true;

  const capInlay = new THREE.Mesh(
    new THREE.TorusGeometry(0.352, 0.012, 12, 48),
    accentMat
  );
  capInlay.rotation.x = Math.PI / 2;
  capInlay.position.y = 2.24;
  capGroup.add(capShell, capInlay);

  root.add(capGroup);
  reg(capGroup, new THREE.Vector3(0, 1.18, 0));

  groundGroup(root);

  const applyFinish = (finish: ProductFinish, anisotropy: number) => {
    capMetalMat.color.set(finish.primaryHex);
    capMetalMat.metalness = Math.max(0.75, finish.metalness);
    capMetalMat.roughness = Math.max(0.18, finish.roughness - 0.06);
    accentMat.color.set(finish.accentHex);
    liquidMat.color.set(finish.liquidHex);

    const newLabelTex = createFragranceLabelTexture(finish, anisotropy);
    labelMat.map = newLabelTex;
    labelMat.needsUpdate = true;
    labelTex.dispose();
    labelTex = newLabelTex;
    extraTextures[1] = labelTex;
  };

  return {
    root,
    explodables,
    applyFinish,
    dispose: () => disposeGroup(root, extraTextures),
    targetCenterY: 1.32,
    heroCameraPos: new THREE.Vector3(2.35, 1.9, 3.5),
    frontCameraPos: new THREE.Vector3(0, 1.45, 4.0),
    topCameraPos: new THREE.Vector3(0.2, 4.45, 1.7),
    detailCameraPos: new THREE.Vector3(1.15, 2.15, 1.9),
  };
}
