import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import type { BoxCollider } from './worldTerrain';
import type { ShopZone } from './kyivLandmarks';
import type { BenchSpot, SharedArchitectureMats } from './maidanAndAndriivskyi';
import { createNpcPerson } from './faceBuilder';

export interface KyivExtensionsRig {
  isNearHotelLift: (pos: THREE.Vector3) => boolean;
  isNearMaidanStage: (pos: THREE.Vector3) => boolean;
  setConcertActive: (active: boolean) => void;
  isNearFountainToggle: (pos: THREE.Vector3) => boolean;
  cycleFountainMode: () => string;
  getFountainModeLabel: () => string;
  isNearCarousel: (pos: THREE.Vector3) => boolean;
  getCarouselRiderSpot: (timeSec: number, out: THREE.Vector3) => number;
  isNearPhotoBooth: (pos: THREE.Vector3) => boolean;
  triggerPhotoFlash: () => void;
  isNearDartBooth: (pos: THREE.Vector3) => boolean;
  throwDart: () => boolean;
  isNearZipline: (pos: THREE.Vector3) => boolean;
  setZiplineProgress: (active: boolean, t: number) => void;
  isNearSkiJump: (pos: THREE.Vector3) => boolean;
  isNearHuskyPaddock: (pos: THREE.Vector3) => boolean;
  triggerHuskyPet: () => void;
  isNearSled: (pos: THREE.Vector3) => boolean;
  getSledRiderSpot: (t: number, out: THREE.Vector3) => number;
  isNearAirboat: (pos: THREE.Vector3) => boolean;
  getAirboatPosition: () => THREE.Vector3;
  setAirboatTransform: (x: number, z: number, yaw: number, speed: number, dt: number) => void;
  isNearDeerFeeder: (pos: THREE.Vector3) => boolean;
  triggerDeerFeed: () => void;
  isNearHockeyPuck: (pos: THREE.Vector3) => boolean;
  shootHockeyPuck: (playerPos: THREE.Vector3, yaw: number) => void;
  consumeGoalScored: () => boolean;
  isNearMazeChest: (pos: THREE.Vector3) => boolean;
  openMazeChest: () => void;
  update: (dt: number, timeSec: number, playerPos: THREE.Vector3) => void;
  dispose: () => void;
}

const FOUNTAIN_MODES: { label: string; color: number; emissive: number }[] = [
  { label: 'Аквамарин', color: 0x38bdf8, emissive: 0x0284c7 },
  { label: 'Золото Києва', color: 0xfde047, emissive: 0xd97706 },
  { label: 'Північне сяйво', color: 0x34d399, emissive: 0x059669 },
  { label: 'Рожевий захід', color: 0xf472b6, emissive: 0xdb2777 },
];

export function buildKyivExtensions(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
  colliders: BoxCollider[],
  shopZones: ShopZone[],
  benchSpots: BenchSpot[],
  mats: SharedArchitectureMats,
  registerLight: (
    x: number,
    y: number,
    z: number,
    color: number,
    duskIntensity: number,
    distance?: number,
    decay?: number,
    dayIntensity?: number,
  ) => unknown,
): KyivExtensionsRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'KyivExtensions';

  const {
    snowMat,
    darkIronMat,
    creamStoneMat,
    warmGlassMat,
    clearGlassMat,
    warmWoodMat,
    woodFloorMat,
    marbleFloorMat,
    goldMat,
    ornamentGoldMat,
    ornamentRedMat,
    ornamentCyanMat,
    pineGreenMat,
    trunkMat,
  } = mats;

  const graniteMat = track(
    new THREE.MeshStandardMaterial({ map: textures.graniteWall, roughness: 0.82, metalness: 0.08 }),
  );
  const cobbleMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cobblestoneSnow,
      bumpMap: textures.cobbleBump,
      bumpScale: 0.04,
      roughness: 0.84,
      metalness: 0.05,
    }),
  );
  const snowHillMat = track(
    new THREE.MeshStandardMaterial({ map: textures.snowGround, color: 0xe6eff8, roughness: 0.92, metalness: 0.02 }),
  );
  const blueTrimMat = track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 }));
  const brickMat = track(new THREE.MeshStandardMaterial({ map: textures.facadeBrick, roughness: 0.85 }));
  const emeraldDomeMat = track(new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.32, metalness: 0.45 }));

  const makeSignMat = (tex: THREE.CanvasTexture) =>
    track(
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity: 0.9,
        roughness: 0.3,
      }),
    );

  // =========================================================================
  // 1. TRUKHANIV ISLAND: ICE HOCKEY RINK + WOODEN SHORE RAMP (x: 122..148)
  // =========================================================================
  const shoreRampGroup = new THREE.Group();
  for (let s = 0; s < 14; s++) {
    const t = (s + 0.5) / 14;
    const step = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.16, 4.8)), warmWoodMat);
    step.position.set(148.0 - t * 10.0, -2.14 * t, 17.5);
    step.receiveShadow = true;
    shoreRampGroup.add(step);
  }
  [15.05, 19.95].forEach((rz) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(10.8, 0.12, 0.12)), darkIronMat);
    rail.position.set(143.0, -0.35, rz);
    rail.rotation.z = 0.21;
    shoreRampGroup.add(rail);
  });
  root.add(shoreRampGroup);

  const hockeyGrp = new THREE.Group();
  hockeyGrp.position.set(130, -2.14, 26);
  const hockeyIce = new THREE.Mesh(
    track(new THREE.BoxGeometry(16, 0.08, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0xcbe7ff, roughness: 0.12, metalness: 0.25 })),
  );
  hockeyIce.position.set(0, 0.04, 0);
  hockeyIce.receiveShadow = true;
  const centerCircle = new THREE.Mesh(track(new THREE.RingGeometry(1.9, 2.15, 24)), ornamentRedMat);
  centerCircle.rotation.x = -Math.PI * 0.5;
  centerCircle.position.set(0, 0.09, 0);
  hockeyGrp.add(hockeyIce, centerCircle);

  // Dasher boards (leave East gate open at x = +8, z: -7..-3 -> world z: 19..23!)
  const boardMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }));
  const boardN = new THREE.Mesh(track(new THREE.BoxGeometry(16.4, 0.95, 0.25)), boardMat);
  boardN.position.set(0, 0.48, 8.0);
  const boardS = new THREE.Mesh(track(new THREE.BoxGeometry(16.4, 0.95, 0.25)), boardMat);
  boardS.position.set(0, 0.48, -8.0);
  const boardW = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 0.95, 16.4)), boardMat);
  boardW.position.set(-8.0, 0.48, 0);
  const boardE = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 0.95, 10.6)), boardMat);
  boardE.position.set(8.0, 0.48, 2.7);
  hockeyGrp.add(boardN, boardS, boardW, boardE);
  colliders.push({ minX: 121.8, maxX: 138.2, minZ: 33.8, maxZ: 34.3, minY: -3, maxY: 0 });
  colliders.push({ minX: 121.8, maxX: 138.2, minZ: 17.7, maxZ: 18.2, minY: -3, maxY: 0 });
  colliders.push({ minX: 121.7, maxX: 122.2, minZ: 17.7, maxZ: 34.3, minY: -3, maxY: 0 });
  colliders.push({ minX: 137.8, maxX: 138.3, minZ: 23.4, maxZ: 34.3, minY: -3, maxY: 0 });

  const hockeySignBoard = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.0, 4.6)), makeSignMat(textures.hockeySign));
  hockeySignBoard.position.set(8.1, 2.3, -5.3);
  const hkArchL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 6)), darkIronMat);
  hkArchL.position.set(8.1, 1.3, -7.7);
  const hkArchR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 6)), darkIronMat);
  hkArchR.position.set(8.1, 1.3, -2.9);
  hockeyGrp.add(hockeySignBoard, hkArchL, hkArchR);

  // Two hockey goals (North z = +6.5 -> 32.5, South z = -6.5 -> 19.5)
  const buildGoal = (gz: number) => {
    const g = new THREE.Group();
    g.position.set(0, 0.08, gz);
    const postL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 6)), ornamentRedMat);
    postL.position.set(-1.35, 0.65, 0);
    const postR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 6)), ornamentRedMat);
    postR.position.set(1.35, 0.65, 0);
    const crossBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 2.75, 6)), ornamentRedMat);
    crossBar.rotation.z = Math.PI * 0.5;
    crossBar.position.set(0, 1.3, 0);
    const netBox = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 1.25, 0.9)), clearGlassMat);
    netBox.position.set(0, 0.62, gz > 0 ? 0.45 : -0.45);
    g.add(postL, postR, crossBar, netBox);
    hockeyGrp.add(g);
  };
  buildGoal(6.5);
  buildGoal(-6.5);

  const puckMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 12)), darkIronMat);
  const puckPos = new THREE.Vector3(130, -2.04, 26);
  const puckVel = new THREE.Vector3(0, 0, 0);
  puckMesh.position.set(0, 0.1, 0);
  hockeyGrp.add(puckMesh);
  registerLight(130, 1.5, 26, 0x7dd3fc, 5.2, 24, 1.4, 1.2);
  root.add(hockeyGrp);

  // =========================================================================
  // 2. TRUKHANIV RIDEABLE AIRBOAT («Аероглісер», docked at x=132, y=-2.14, z=70)
  // =========================================================================
  const airboatGrp = new THREE.Group();
  const airboatPos = new THREE.Vector3(132, -2.14, 70);
  airboatGrp.position.copy(airboatPos);
  const pontoonMat = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 }));
  const hullMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35, metalness: 0.35 }));
  const pontoonRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.5, 0.36, 8, 18)), pontoonMat);
  pontoonRing.rotation.x = Math.PI * 0.5;
  pontoonRing.scale.set(0.82, 1.42, 1);
  pontoonRing.position.set(0, 0.36, 0);
  const abDeck = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.22, 3.6)), hullMat);
  abDeck.position.set(0, 0.45, 0);
  const abSeat = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.45, 0.7)), snowMat);
  abSeat.position.set(0, 0.78, -0.3);
  const fanCage = new THREE.Mesh(track(new THREE.TorusGeometry(0.78, 0.05, 6, 16)), darkIronMat);
  fanCage.position.set(0, 1.35, 1.45);
  const fanPivot = new THREE.Group();
  fanPivot.position.set(0, 1.35, 1.42);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.65, 0.04)), goldMat);
    blade.rotation.z = (b * Math.PI) / 2;
    fanPivot.add(blade);
  }
  const abHeadlight = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 8, 8)), warmGlassMat);
  abHeadlight.position.set(0, 0.72, -1.82);
  airboatGrp.add(pontoonRing, abDeck, abSeat, fanCage, fanPivot, abHeadlight);
  root.add(airboatGrp);

  // =========================================================================
  // 3. ZIPLINE FROM LOOKOUT TOWER (153, 5.4, 88) -> (153, 0, 14)
  // =========================================================================
  const zipCable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 72.5, 6)), darkIronMat);
  zipCable.position.set(153, 3.55, 50.0);
  zipCable.rotation.x = Math.PI * 0.5 - 0.082;
  const zipTrolley = new THREE.Group();
  const trolleyCar = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.25, 0.6)), ornamentGoldMat);
  const zipHandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6)), darkIronMat);
  zipHandle.rotation.z = Math.PI * 0.5;
  zipHandle.position.set(0, -0.55, 0);
  zipTrolley.add(trolleyCar, zipHandle);
  zipTrolley.position.set(153, 6.35, 86);
  const zipLandingDeck = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.14, 3.4)), woodFloorMat);
  zipLandingDeck.position.set(153, 0.07, 14);
  root.add(zipCable, zipTrolley, zipLandingDeck);

  // =========================================================================
  // 4. HUSKY PARK, DOG SLED & MANGAL BBQ GAZEBO (x: 166..198, z: 24..44)
  // =========================================================================
  const huskyPark = new THREE.Group();
  // Perimeter log fence leaving wide West gate open at x = 166, z: 31..37
  const fPostGeo = track(new THREE.CylinderGeometry(0.08, 0.08, 1.15, 6));
  const addFenceRail = (fx: number, fz: number, w: number, d: number) => {
    const rail = new THREE.Mesh(track(new THREE.BoxGeometry(w, 0.12, d)), warmWoodMat);
    rail.position.set(fx, 0.78, fz);
    huskyPark.add(rail);
  };
  addFenceRail(181, 24, 30, 0.14); // South fence
  addFenceRail(181, 44, 30, 0.14); // North fence
  addFenceRail(196, 34, 0.14, 20); // East fence
  addFenceRail(166, 27.5, 0.14, 7); // West South half
  addFenceRail(166, 40.5, 0.14, 7); // West North half
  colliders.push({ minX: 165.8, maxX: 196.2, minZ: 23.8, maxZ: 24.3, maxY: 2.2 });
  colliders.push({ minX: 165.8, maxX: 196.2, minZ: 43.7, maxZ: 44.2, maxY: 2.2 });
  colliders.push({ minX: 195.8, maxX: 196.3, minZ: 23.8, maxZ: 44.2, maxY: 2.2 });
  colliders.push({ minX: 165.8, maxX: 166.3, minZ: 23.8, maxZ: 31.0, maxY: 2.2 });
  colliders.push({ minX: 165.8, maxX: 166.3, minZ: 37.0, maxZ: 44.2, maxY: 2.2 });

  const huskyArchL = new THREE.Mesh(fPostGeo, warmWoodMat);
  huskyArchL.scale.y = 2.8;
  huskyArchL.position.set(166, 1.6, 31.0);
  const huskyArchR = new THREE.Mesh(fPostGeo, warmWoodMat);
  huskyArchR.scale.y = 2.8;
  huskyArchR.position.set(166, 1.6, 37.0);
  const huskySign = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.05, 5.4)), makeSignMat(textures.huskySign));
  huskySign.position.set(166, 3.15, 34.0);
  huskyPark.add(huskyArchL, huskyArchR, huskySign);

  // Build 3 animated huskies inside the park
  const huskyGreyMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 }));
  const huskyWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }));
  const huskyBlueEyeMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  interface HuskyAnim { grp: THREE.Group; tail: THREE.Mesh; head: THREE.Group; basePos: THREE.Vector3; phase: number; }
  const huskies: HuskyAnim[] = [];
  const makeHuskyMesh = (hx: number, hz: number, yaw: number, phase: number, addToAnim = true) => {
    const hg = new THREE.Group();
    hg.position.set(hx, 0, hz);
    hg.rotation.y = yaw;
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.38, 0.76)), huskyGreyMat);
    body.position.set(0, 0.44, 0);
    const belly = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.14, 0.68)), huskyWhiteMat);
    belly.position.set(0, 0.28, 0);
    const head = new THREE.Group();
    head.position.set(0, 0.66, -0.4);
    const skull = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.28, 0.32)), huskyGreyMat);
    const snout = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.15, 0.2)), huskyWhiteMat);
    snout.position.set(0, -0.05, -0.2);
    const earL = new THREE.Mesh(track(new THREE.ConeGeometry(0.06, 0.15, 4)), huskyGreyMat);
    earL.position.set(-0.09, 0.2, 0.04);
    const earR = new THREE.Mesh(track(new THREE.ConeGeometry(0.06, 0.15, 4)), huskyGreyMat);
    earR.position.set(0.09, 0.2, 0.04);
    const eyeL = new THREE.Mesh(track(new THREE.SphereGeometry(0.03, 6, 6)), huskyBlueEyeMat);
    eyeL.position.set(-0.07, 0.03, -0.16);
    const eyeR = new THREE.Mesh(track(new THREE.SphereGeometry(0.03, 6, 6)), huskyBlueEyeMat);
    eyeR.position.set(0.07, 0.03, -0.16);
    head.add(skull, snout, earL, earR, eyeL, eyeR);
    const legGeoH = track(new THREE.CylinderGeometry(0.05, 0.04, 0.28, 6));
    [[-0.12, -0.25], [0.12, -0.25], [-0.12, 0.25], [0.12, 0.25]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeoH, huskyWhiteMat);
      leg.position.set(lx, 0.14, lz);
      hg.add(leg);
    });
    const tail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.06, 0.36, 6)), huskyWhiteMat);
    tail.position.set(0, 0.62, 0.44);
    tail.rotation.x = -0.65;
    hg.add(body, belly, head, tail);
    if (addToAnim) {
      huskies.push({ grp: hg, tail, head, basePos: new THREE.Vector3(hx, 0, hz), phase });
    }
    return hg;
  };
  huskyPark.add(makeHuskyMesh(173, 30, -0.8, 0.0));
  huskyPark.add(makeHuskyMesh(175, 38, -2.1, 1.4));
  huskyPark.add(makeHuskyMesh(179, 32, 0.5, 2.7));

  // Rideable Dog Sled + 2 Lead Huskies circling the track (center 180, 34, rx 8.5, rz 6.2)
  const sledGrp = new THREE.Group();
  const sledRunnerL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.08, 2.2)), darkIronMat);
  sledRunnerL.position.set(-0.45, 0.04, 0);
  const sledRunnerR = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.08, 2.2)), darkIronMat);
  sledRunnerR.position.set(0.45, 0.04, 0);
  const sledSeat = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.14, 1.4)), warmWoodMat);
  sledSeat.position.set(0, 0.28, 0.1);
  const sledBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.72, 0.1)), warmWoodMat);
  sledBack.position.set(0, 0.62, 0.75);
  const harnessL = makeHuskyMesh(-0.45, -1.9, 0, 0, false);
  const harnessR = makeHuskyMesh(0.45, -1.9, 0, 0, false);
  sledGrp.add(sledRunnerL, sledRunnerR, sledSeat, sledBack, harnessL, harnessR);
  huskyPark.add(sledGrp);

  // Mangal BBQ Gazebo inside East edge of clearing (x = 192, z = 35, open West!)
  const mangalGrp = new THREE.Group();
  mangalGrp.position.set(192, 0, 35);
  const mDeck = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.12, 5.2)), woodFloorMat);
  mDeck.position.set(0, 0.06, 0);
  [[-2.0, -2.3], [2.0, -2.3], [-2.0, 2.3], [2.0, 2.3]].forEach(([px, pz]) => {
    const p = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 3.0, 0.22)), warmWoodMat);
    p.position.set(px, 1.5, pz);
    mangalGrp.add(p);
  });
  const mRoof = new THREE.Mesh(track(new THREE.ConeGeometry(3.8, 1.4, 4)), brickMat);
  mRoof.rotation.y = Math.PI * 0.25;
  mRoof.position.set(0, 3.7, 0);
  const mSnowRoof = new THREE.Mesh(track(new THREE.ConeGeometry(3.85, 0.5, 4)), snowMat);
  mSnowRoof.rotation.y = Math.PI * 0.25;
  mSnowRoof.position.set(0, 4.15, 0);
  const mGrill = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.9, 1.8)), darkIronMat);
  mGrill.position.set(1.2, 0.55, 0);
  const mEmber = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.75, 0.12, 1.6)),
    track(new THREE.MeshBasicMaterial({ color: 0xf97316 })),
  );
  mEmber.position.set(1.2, 1.02, 0);
  const mSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.88, 3.6)), makeSignMat(textures.mangalSign));
  mSign.position.set(-2.1, 2.75, 0);
  const mVendor = createNpcPerson({ coatColor: 0x7c2d12, apronColor: 0xfef3c7, hatColor: 0x0f172a, yaw: Math.PI * 0.5 });
  mVendor.group.position.set(0.3, 0.08, 1.3);
  disposables.push(mVendor);
  mangalGrp.add(mDeck, mRoof, mSnowRoof, mGrill, mEmber, mSign, mVendor.group);
  huskyPark.add(mangalGrp);
  registerLight(191.5, 2.4, 35, 0xff9d47, 5.8, 18, 1.4, 1.4);
  shopZones.push({
    x: 190.5,
    y: 0,
    z: 35.0,
    radius: 3.4,
    info: {
      shopId: 'trukhaniv_mangal',
      title: 'Мангальна альтанка · Труханів',
      cashierName: 'Шеф Тарас',
      items: [
        { id: 'mangal_shashlik', name: 'Гарячий шашлик з мангалу', price: 140, hpRestore: 55, kind: 'food' },
        { id: 'mangal_potato', name: 'Картопля з вогню з зеленню', price: 75, hpRestore: 30, kind: 'food' },
        { id: 'mangal_glint', name: 'Пряний глінтвейн з апельсином', price: 85, hpRestore: 35, kind: 'drink' },
      ],
    },
  });
  root.add(huskyPark);

  // =========================================================================
  // 5. DEER & SQUIRREL GLADE WITH FEEDER (x: 174..188, z: 82..90)
  // =========================================================================
  const deerGlade = new THREE.Group();
  const deerMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 }));
  const antlerMat = track(new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.7 }));
  const hayMat = track(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.9 }));
  const feederBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.85, 0.9)), warmWoodMat);
  feederBase.position.set(181, 0.42, 86);
  const feederHay = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 0.35, 0.75)), hayMat);
  feederHay.position.set(181, 0.92, 86);
  const feederRoof = new THREE.Mesh(track(new THREE.ConeGeometry(1.3, 0.7, 4)), snowMat);
  feederRoof.rotation.y = Math.PI * 0.25;
  feederRoof.position.set(181, 2.0, 86);
  deerGlade.add(feederBase, feederHay, feederRoof);
  colliders.push({ minX: 180.1, maxX: 181.9, minZ: 85.4, maxZ: 86.6, maxY: 2.5 });

  const deerHeads: THREE.Group[] = [];
  [
    [178.5, 86.0, -Math.PI * 0.5],
    [183.5, 86.0, Math.PI * 0.5],
  ].forEach(([dx, dz, yaw]) => {
    const dg = new THREE.Group();
    dg.position.set(dx, 0, dz);
    dg.rotation.y = yaw;
    const dBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.52, 1.15)), deerMat);
    dBody.position.set(0, 0.88, 0);
    const dHead = new THREE.Group();
    dHead.position.set(0, 1.25, -0.58);
    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.14, 0.45, 7)), deerMat);
    neck.rotation.x = 0.45;
    const skull = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.24, 0.4)), deerMat);
    skull.position.set(0, 0.25, -0.15);
    const antL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.03, 0.45, 5)), antlerMat);
    antL.position.set(-0.1, 0.5, -0.05);
    antL.rotation.z = 0.35;
    const antR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.03, 0.45, 5)), antlerMat);
    antR.position.set(0.1, 0.5, -0.05);
    antR.rotation.z = -0.35;
    dHead.add(neck, skull, antL, antR);
    [[-0.16, -0.4], [0.16, -0.4], [-0.16, 0.4], [0.16, 0.4]].forEach(([lx, lz]) => {
      const l = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.04, 0.65, 6)), deerMat);
      l.position.set(lx, 0.32, lz);
      dg.add(l);
    });
    dg.add(dBody, dHead);
    deerHeads.push(dHead);
    deerGlade.add(dg);
  });
  // Two winter squirrels on stumps
  const sqMat = track(new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.75 }));
  [[176.5, 83.2], [185.0, 88.5]].forEach(([sx, sz]) => {
    const stump = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.38, 0.6, 8)), trunkMat);
    stump.position.set(sx, 0.3, sz);
    const sqBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 8, 8)), sqMat);
    sqBody.position.set(sx, 0.72, sz);
    const sqTail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.1, 0.34, 6)), sqMat);
    sqTail.position.set(sx, 0.84, sz + 0.16);
    sqTail.rotation.x = 0.5;
    deerGlade.add(stump, sqBody, sqTail);
  });
  root.add(deerGlade);

  // =========================================================================
  // 6. WALKABLE SNOW MAZE + TREASURE CHEST (x: 168..194, z: -22..-4)
  // =========================================================================
  const mazeGrp = new THREE.Group();
  const addMazeWall = (minX: number, maxX: number, minZ: number, maxZ: number) => {
    const w = maxX - minX;
    const d = maxZ - minZ;
    const wall = new THREE.Mesh(track(new THREE.BoxGeometry(w, 2.0, d)), snowMat);
    wall.position.set((minX + maxX) * 0.5, 1.0, (minZ + maxZ) * 0.5);
    wall.castShadow = true;
    wall.receiveShadow = true;
    mazeGrp.add(wall);
    colliders.push({ minX, maxX, minZ, maxZ, maxY: 2.5 });
  };
  // Outer walls (West entry open at z: -15..-11!)
  addMazeWall(168, 194, -22.5, -21.5); // South
  addMazeWall(168, 194, -4.5, -3.5);   // North
  addMazeWall(193, 194, -22.5, -3.5);  // East
  addMazeWall(168, 169, -22.5, -15.0); // West South wing
  addMazeWall(168, 169, -11.0, -3.5);  // West North wing
  // Inner maze baffles (all corridors >= 3.2m wide!)
  addMazeWall(173.5, 174.5, -18.0, -8.0);
  addMazeWall(179.0, 180.0, -21.5, -12.0);
  addMazeWall(184.5, 185.5, -14.0, -4.5);
  addMazeWall(188.5, 189.5, -18.5, -10.5);

  const chestGrp = new THREE.Group();
  chestGrp.position.set(190.8, 0, -13.0);
  const chestBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.65, 0.8)), warmWoodMat);
  chestBase.position.set(0, 0.32, 0);
  const chestTrim = new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 0.14, 0.86)), goldMat);
  chestTrim.position.set(0, 0.58, 0);
  const chestLid = new THREE.Group();
  chestLid.position.set(0.55, 0.65, 0);
  const lidMesh = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.25, 0.8)), goldMat);
  lidMesh.position.set(-0.55, 0.12, 0);
  chestLid.add(lidMesh);
  chestGrp.add(chestBase, chestTrim, chestLid);
  mazeGrp.add(chestGrp);
  registerLight(190.8, 1.8, -13.0, 0xfde047, 5.5, 16, 1.4, 1.4);
  root.add(mazeGrp);

  // =========================================================================
  // 7. SCULPTED SNOWY SKI JUMP MOUNTAIN HILL (x: 184..216, z: 84..108, top y = 7.5)
  // =========================================================================
  const skiHillGeo = track(new THREE.PlaneGeometry(34, 24, 26, 20));
  skiHillGeo.rotateX(-Math.PI / 2);
  const skPos = skiHillGeo.attributes.position;
  for (let i = 0; i < skPos.count; i++) {
    const wx = skPos.getX(i) + 200; // 183..217
    const wz = skPos.getZ(i) + 96;  // 84..108
    const nFade = wz > 102 ? 1 - THREE.MathUtils.smoothstep(wz, 102, 107.5) : 1;
    const sFade = wz < 92.5 ? THREE.MathUtils.smoothstep(wz, 84.5, 92.5) : 1;
    const eFade = wx > 207.5 ? 1 - THREE.MathUtils.smoothstep(wx, 207.5, 216.0) : 1;
    const wRamp = THREE.MathUtils.smoothstep(wx, 185.0, 202.0);
    let h = 7.42 * wRamp * nFade * sFade * eFade;
    if (wx >= 185 && wx <= 207.5 && wz >= 93.2 && wz <= 102.2) {
      if (wx >= 202) h = 7.36;
      else if (wz >= 99) h = THREE.MathUtils.clamp((wx - 192) / 10, 0, 1) * 7.36;
      else {
        const tS = THREE.MathUtils.clamp((wx - 185) / 17, 0, 1);
        h = tS * tS * (3 - 2 * tS) * 7.36;
      }
    }
    skPos.setY(i, Math.max(0, h));
  }
  skiHillGeo.computeVertexNormals();
  const skiHillMesh = new THREE.Mesh(skiHillGeo, snowHillMat);
  skiHillMesh.position.set(200, 0, 96);
  skiHillMesh.receiveShadow = true;
  root.add(skiHillMesh);

  // Wooden stair steps up south side (x: 192..202, z = 100.6) & Ski Jump Arch
  for (let s = 0; s < 18; s++) {
    const t = (s + 0.5) / 18;
    const st = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.2, 2.8)), warmWoodMat);
    st.position.set(192 + t * 10, t * 7.4, 100.6);
    root.add(st);
  }
  const skiArchGrp = new THREE.Group();
  skiArchGrp.position.set(203.2, 7.5, 96.0);
  const skPL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 6)), ornamentCyanMat);
  skPL.position.set(0, 1.6, -2.1);
  const skPR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 6)), ornamentCyanMat);
  skPR.position.set(0, 1.6, 2.1);
  const skSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 1.0, 4.6)), makeSignMat(textures.skiJumpSign));
  skSign.position.set(0, 3.05, 0);
  skiArchGrp.add(skPL, skPR, skSign);
  root.add(skiArchGrp);
  // Slalom gates along west chute
  [198, 193, 188].forEach((gx, i) => {
    const gy = ((gx - 185) / 17) ** 2 * (3 - 2 * ((gx - 185) / 17)) * 7.5;
    [-2.1, 2.1].forEach((dz) => {
      const pole = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 6)),
        i % 2 === 0 ? ornamentRedMat : ornamentCyanMat,
      );
      pole.position.set(gx, gy + 0.9, 96 + dz);
      root.add(pole);
    });
  });

  // =========================================================================
  // 8. ROPE CANOPY WALK («Мотузковий парк», x: 173..201, z: 121.8..126.2, y = 2.8)
  // =========================================================================
  const ropePark = new THREE.Group();
  const rpWestRamp = new THREE.Mesh(track(new THREE.BoxGeometry(6.3, 0.16, 3.6)), warmWoodMat);
  rpWestRamp.position.set(176.0, 1.4, 124.0);
  rpWestRamp.rotation.z = 0.44;
  const rpEastRamp = new THREE.Mesh(track(new THREE.BoxGeometry(6.3, 0.16, 3.6)), warmWoodMat);
  rpEastRamp.position.set(198.0, 1.4, 124.0);
  rpEastRamp.rotation.z = -0.44;
  const rpBridge = new THREE.Mesh(track(new THREE.BoxGeometry(16.2, 0.18, 3.4)), woodFloorMat);
  rpBridge.position.set(187.0, 2.74, 124.0);
  [179, 187, 195].forEach((tx) => {
    [-1.75, 1.75].forEach((tz) => {
      const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 8)), trunkMat);
      post.position.set(tx, 2.1, 124 + tz);
      ropePark.add(post);
    });
  });
  [-1.65, 1.65].forEach((tz) => {
    const ropeRail = new THREE.Mesh(track(new THREE.BoxGeometry(16.2, 0.08, 0.08)), ornamentGoldMat);
    ropeRail.position.set(187, 3.65, 124 + tz);
    ropePark.add(ropeRail);
  });
  ropePark.add(rpWestRamp, rpEastRamp, rpBridge);
  root.add(ropePark);

  // =========================================================================
  // 9. MAIDAN: GLAVPOSHTAMT («Головпоштамт», x: 15.8, z: -180.5, open West)
  // =========================================================================
  const postGrp = new THREE.Group();
  postGrp.position.set(15.8, 0, -180.5);
  const pFloor = new THREE.Mesh(track(new THREE.BoxGeometry(10.2, 0.14, 11.6)), marbleFloorMat);
  pFloor.position.set(0, 0.07, 0);
  const pBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 6.2, 11.8)), creamStoneMat);
  pBack.position.set(4.9, 3.1, 0);
  const pN = new THREE.Mesh(track(new THREE.BoxGeometry(10.2, 6.2, 0.5)), creamStoneMat);
  pN.position.set(0, 3.1, 5.7);
  const pS = new THREE.Mesh(track(new THREE.BoxGeometry(10.2, 6.2, 0.5)), creamStoneMat);
  pS.position.set(0, 3.1, -5.7);
  const pFrontN = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 6.2, 3.4)), creamStoneMat);
  pFrontN.position.set(-4.9, 3.1, 4.1);
  const pFrontS = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 6.2, 3.4)), creamStoneMat);
  pFrontS.position.set(-4.9, 3.1, -4.1);
  const pHeader = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 2.2, 5.2)), creamStoneMat);
  pHeader.position.set(-4.9, 5.1, 0);
  const pRoof = new THREE.Mesh(track(new THREE.BoxGeometry(11.0, 0.65, 12.6)), snowMat);
  pRoof.position.set(0, 6.45, 0);
  const pSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 1.15, 6.2)), makeSignMat(textures.glavposhtamtSign));
  pSign.position.set(-5.3, 4.65, 0);
  const pClock = new THREE.Mesh(track(new THREE.CylinderGeometry(0.7, 0.7, 0.2, 16)), warmGlassMat);
  pClock.rotation.z = Math.PI * 0.5;
  pClock.position.set(-5.3, 5.9, 0);
  const pCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.1, 5.2)), warmWoodMat);
  pCounter.position.set(2.4, 0.6, 0);
  const pClerk = createNpcPerson({ coatColor: 0x1e3a8a, apronColor: 0xfacc15, hatColor: 0x0f172a, yaw: Math.PI * 0.5 });
  pClerk.group.position.set(3.5, 0.08, 0);
  disposables.push(pClerk);
  postGrp.add(pFloor, pBack, pN, pS, pFrontN, pFrontS, pHeader, pRoof, pSign, pClock, pCounter, pClerk.group);
  root.add(postGrp);
  registerLight(15.2, 3.8, -180.5, 0xffe4b5, 6.0, 20, 1.4, 3.0);
  colliders.push({ minX: 20.4, maxX: 21.1, minZ: -186.5, maxZ: -174.5, maxY: 7 });
  colliders.push({ minX: 10.6, maxX: 21.1, minZ: -175.1, maxZ: -174.5, maxY: 7 });
  colliders.push({ minX: 10.6, maxX: 21.1, minZ: -186.5, maxZ: -185.9, maxY: 7 });
  colliders.push({ minX: 10.6, maxX: 11.2, minZ: -186.5, maxZ: -183.0, maxY: 7 });
  colliders.push({ minX: 10.6, maxX: 11.2, minZ: -178.0, maxZ: -174.5, maxY: 7 });
  colliders.push({ minX: 17.4, maxX: 19.0, minZ: -183.2, maxZ: -177.8, maxY: 2.5 });
  shopZones.push({
    x: 16.4,
    y: 0,
    z: -180.5,
    radius: 3.6,
    info: {
      shopId: 'glavposhtamt',
      title: 'Головпоштамт · Листівки та Пошта',
      cashierName: 'Операторка Соломія',
      items: [
        { id: 'postcard_maidan', name: 'Листівка Насті з Майдану', price: 90, hpRestore: 0, kind: 'postcard' },
        { id: 'post_chocolate', name: 'Гарячий шоколад поштарів', price: 65, hpRestore: 28, kind: 'drink' },
        { id: 'post_gingerbread', name: 'Медовий київський пряник', price: 55, hpRestore: 22, kind: 'food' },
      ],
    },
  });

  // =========================================================================
  // 10. SCULPTED INSTYTUTSKA HILL + HOTEL «УКРАЇНА» & PANORAMIC BALCONY
  // =========================================================================
  const hotelHillGeo = track(new THREE.PlaneGeometry(34, 18, 22, 14));
  hotelHillGeo.rotateX(-Math.PI / 2);
  const hhPos = hotelHillGeo.attributes.position;
  for (let i = 0; i < hhPos.count; i++) {
    const wx = hhPos.getX(i) - 8;    // -25..+9
    const wz = hhPos.getZ(i) - 234;  // -243..-225
    const xFade = 1 - THREE.MathUtils.smoothstep(Math.abs(wx + 8), 8.5, 16.5);
    const nFade = wz > -233 ? 1 - THREE.MathUtils.smoothstep(wz, -233, -226.5) : 1;
    const sFade = wz < -239 ? 1 - THREE.MathUtils.smoothstep(-239 - wz, 0, 3.8) : 1;
    let h = 4.15 * xFade * nFade * sFade;
    if (wx >= -12.5 && wx <= -3.5 && wz >= -232.8 && wz <= -227.0) {
      h = THREE.MathUtils.clamp((-227.0 - wz) / 5.8, 0, 1) * 4.08;
    } else if (wx >= -17 && wx <= 1 && wz >= -241 && wz <= -232.8) {
      h = 4.08;
    }
    hhPos.setY(i, Math.max(0, h));
  }
  hotelHillGeo.computeVertexNormals();
  const hotelHillMesh = new THREE.Mesh(hotelHillGeo, snowHillMat);
  hotelHillMesh.position.set(-8, 0, -234);
  hotelHillMesh.receiveShadow = true;
  root.add(hotelHillMesh);

  // Granite retaining podium + stairs up to Hotel Terrace (y = 4.2)
  const hRetainer = new THREE.Mesh(track(new THREE.BoxGeometry(18.2, 4.18, 9.2)), graniteMat);
  hRetainer.position.set(-8, 2.09, -237.2);
  const hTerraceFloor = new THREE.Mesh(track(new THREE.BoxGeometry(18.4, 0.16, 9.4)), marbleFloorMat);
  hTerraceFloor.position.set(-8, 4.18, -237.2);
  root.add(hRetainer, hTerraceFloor);
  for (let s = 0; s < 12; s++) {
    const t = (s + 0.5) / 12;
    const st = new THREE.Mesh(track(new THREE.BoxGeometry(8.8, 0.36, 0.52)), graniteMat);
    st.position.set(-8, t * 4.15 - 0.12, -227.0 - t * 5.8);
    root.add(st);
  }

  const hotelGrp = new THREE.Group();
  hotelGrp.position.set(-8, 4.2, -237.2);
  const hWingW = new THREE.Mesh(track(new THREE.BoxGeometry(4.5, 13.5, 7.6)), creamStoneMat);
  hWingW.position.set(-6.5, 6.75, 0);
  const hWingE = new THREE.Mesh(track(new THREE.BoxGeometry(4.5, 13.5, 7.6)), creamStoneMat);
  hWingE.position.set(6.5, 6.75, 0);
  const hBack = new THREE.Mesh(track(new THREE.BoxGeometry(9.0, 14.5, 1.0)), creamStoneMat);
  hBack.position.set(0, 7.25, -3.4);
  const hTowerTop = new THREE.Mesh(track(new THREE.BoxGeometry(10.5, 5.2, 6.2)), creamStoneMat);
  hTowerTop.position.set(0, 14.0, -0.6);
  const hCrown = new THREE.Mesh(track(new THREE.ConeGeometry(1.6, 4.4, 4)), goldMat);
  hCrown.rotation.y = Math.PI * 0.25;
  hCrown.position.set(0, 18.8, -0.6);
  const hLobbyHeader = new THREE.Mesh(track(new THREE.BoxGeometry(8.8, 6.4, 1.2)), creamStoneMat);
  hLobbyHeader.position.set(0, 7.0, 3.2);
  const hotelSign = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 1.15, 0.22)), makeSignMat(textures.hotelUkraineSign));
  hotelSign.position.set(0, 4.8, 3.9);
  const hLiftPad = new THREE.Mesh(track(new THREE.CylinderGeometry(1.25, 1.25, 0.14, 16)), ornamentCyanMat);
  hLiftPad.position.set(0, 0.08, 1.4);
  // 14.5m Panoramic Balcony overlooking Maidan
  const hBalconyFloor = new THREE.Mesh(track(new THREE.BoxGeometry(15.2, 0.35, 7.2)), marbleFloorMat);
  hBalconyFloor.position.set(0, 10.15, 4.2);
  const hBalcRail = new THREE.Mesh(track(new THREE.BoxGeometry(15.2, 0.95, 0.16)), darkIronMat);
  hBalcRail.position.set(0, 10.8, 7.7);
  hotelGrp.add(hWingW, hWingE, hBack, hTowerTop, hCrown, hLobbyHeader, hotelSign, hLiftPad, hBalconyFloor, hBalcRail);
  root.add(hotelGrp);
  registerLight(-8, 7.5, -234.5, 0xfde68a, 6.2, 24, 1.4, 2.2);
  // Colliders around lobby wings (leave x: -12..-4 open from front z = -233..-239!)
  colliders.push({ minX: -17.0, maxX: -12.3, minZ: -241.5, maxZ: -233.0, minY: 3, maxY: 22 });
  colliders.push({ minX: -3.7, maxX: 1.0, minZ: -241.5, maxZ: -233.0, minY: 3, maxY: 22 });
  colliders.push({ minX: -17.0, maxX: 1.0, minZ: -241.8, maxZ: -239.8, minY: 3, maxY: 22 });

  // =========================================================================
  // 11. UNDERGROUND MALL «ГЛОБУС · БУТІК ТА ФУДКОРТ» (x: -23, z: -172..-203, y: -5.8)
  // =========================================================================
  const globusGrp = new THREE.Group();
  // Illuminated glass portal arch at (-23, 0, -172) open facing North
  const gPortL = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 3.2, 11.5)), graniteMat);
  gPortL.position.set(-25.6, 1.4, -177.5);
  const gPortR = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 3.2, 11.5)), graniteMat);
  gPortR.position.set(-20.4, 1.4, -177.5);
  const gGlassSkylight = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.85, 2.85, 11.6, 14, 1, false, 0, Math.PI)),
    clearGlassMat,
  );
  gGlassSkylight.rotation.z = Math.PI * 0.5;
  gGlassSkylight.rotation.y = Math.PI * 0.5;
  gGlassSkylight.position.set(-23.0, 2.9, -177.5);
  const gPortalSign = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.95, 0.2)), makeSignMat(textures.globusSign));
  gPortalSign.position.set(-23.0, 3.65, -171.8);
  globusGrp.add(gPortL, gPortR, gGlassSkylight, gPortalSign);
  colliders.push({ minX: -26.0, maxX: -25.3, minZ: -183.5, maxZ: -171.5, minY: -3, maxY: 5 });
  colliders.push({ minX: -20.7, maxX: -20.0, minZ: -183.5, maxZ: -171.5, minY: -3, maxY: 5 });

  // Stair ramp down to -5.8
  for (let s = 0; s < 16; s++) {
    const t = (s + 0.5) / 16;
    const st = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.28, 0.72)), graniteMat);
    st.position.set(-23.0, -t * 5.8 - 0.1, -172.5 - t * 10.3);
    globusGrp.add(st);
  }
  // Underground Mall Floor + Walls + Ceiling skylight (y = -5.8)
  const gMallFloor = new THREE.Mesh(track(new THREE.BoxGeometry(18.0, 0.2, 22.0)), marbleFloorMat);
  gMallFloor.position.set(-23.0, -5.9, -193.0);
  const gMallCeil = new THREE.Mesh(track(new THREE.BoxGeometry(18.0, 0.25, 22.0)), creamStoneMat);
  gMallCeil.position.set(-23.0, -1.6, -193.0);
  const gWallW = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 4.4, 22.0)), creamStoneMat);
  gWallW.position.set(-31.8, -3.7, -193.0);
  const gWallE = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 4.4, 22.0)), creamStoneMat);
  gWallE.position.set(-14.2, -3.7, -193.0);
  const gWallS = new THREE.Mesh(track(new THREE.BoxGeometry(18.0, 4.4, 0.4)), creamStoneMat);
  gWallS.position.set(-23.0, -3.7, -203.8);
  // Boutique racks (West side) & Foodcourt counter (East side)
  const gBoutiqueCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.05, 5.2)), warmWoodMat);
  gBoutiqueCounter.position.set(-29.5, -5.25, -192.0);
  const gFoodCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.05, 5.2)), brickMat);
  gFoodCounter.position.set(-16.5, -5.25, -194.0);
  const gClerkB = createNpcPerson({ coatColor: 0xbe185d, hatColor: 0xfef3c7, yaw: -Math.PI * 0.5 });
  gClerkB.group.position.set(-30.5, -5.78, -192.0);
  const gClerkF = createNpcPerson({ coatColor: 0x0f766e, apronColor: 0xfacc15, yaw: Math.PI * 0.5 });
  gClerkF.group.position.set(-15.5, -5.78, -194.0);
  disposables.push(gClerkB, gClerkF);
  globusGrp.add(gMallFloor, gMallCeil, gWallW, gWallE, gWallS, gBoutiqueCounter, gFoodCounter, gClerkB.group, gClerkF.group);
  root.add(globusGrp);
  registerLight(-23.0, -2.5, -193.0, 0xfff3d6, 7.0, 26, 1.2, 5.0);
  shopZones.push({
    x: -28.0,
    y: -5.8,
    z: -192.0,
    radius: 3.8,
    info: {
      shopId: 'globus_boutique',
      title: 'ТЦ «Глобус» · Зимовий Бутік',
      cashierName: 'Стиліст Аліна',
      items: [
        { id: 'outfit_n_parka', name: 'Смарагдова парка для Микити', price: 280, hpRestore: 0, kind: 'outfit', outfitTarget: 'nikita', outfitId: 'emerald_parka' },
        { id: 'outfit_n_tux', name: 'Святковий темно-бордовий костюм', price: 360, hpRestore: 0, kind: 'outfit', outfitTarget: 'nikita', outfitId: 'festive_crimson' },
        { id: 'outfit_na_gold', name: 'Золотиста шубка для Насті', price: 320, hpRestore: 0, kind: 'outfit', outfitTarget: 'nastya', outfitId: 'champagne_coat' },
        { id: 'outfit_na_ruby', name: 'Рубінове пальто для Насті', price: 340, hpRestore: 0, kind: 'outfit', outfitTarget: 'nastya', outfitId: 'ruby_velvet' },
        { id: 'outfit_glasses', name: 'Стильні зимові окуляри (для обох)', price: 140, hpRestore: 0, kind: 'outfit', outfitTarget: 'both', outfitId: 'sunglasses' },
      ],
    },
  });
  shopZones.push({
    x: -18.0,
    y: -5.8,
    z: -194.0,
    radius: 3.8,
    info: {
      shopId: 'globus_food',
      title: 'ТЦ «Глобус» · Зимовий Фудкорт',
      cashierName: 'Бариста Марк',
      items: [
        { id: 'gf_cake', name: 'Шматочок «Київського торта»', price: 110, hpRestore: 45, kind: 'food' },
        { id: 'gf_burger', name: 'Бріош-бургер з сиром', price: 135, hpRestore: 52, kind: 'food' },
        { id: 'gf_matcha', name: 'Теплий матча-лате', price: 80, hpRestore: 32, kind: 'drink' },
      ],
    },
  });

  // =========================================================================
  // 12. MAIDAN CONCERT STAGE LIVE, FOUNTAINS, CAROUSEL, PHOTO & DART BOOTHS
  // =========================================================================
  const stageGrp = new THREE.Group();
  stageGrp.position.set(-33.5, 0, -194.5);
  const stageDeck = new THREE.Mesh(track(new THREE.BoxGeometry(6.5, 0.95, 11.5)), darkIronMat);
  stageDeck.position.set(0, 0.48, 0);
  const stageRoof = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.45, 12.0)), blueTrimMat);
  stageRoof.position.set(0, 5.4, 0);
  [-5.6, 5.6].forEach((sz) => {
    const pF = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 4.6, 8)), darkIronMat);
    pF.position.set(2.9, 3.2, sz);
    const pB = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 4.6, 8)), darkIronMat);
    pB.position.set(-2.9, 3.2, sz);
    stageGrp.add(pF, pB);
  });
  const stageSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 1.15, 7.6)), makeSignMat(textures.concertStageSign));
  stageSign.position.set(3.4, 4.95, 0);
  const bandSinger = createNpcPerson({ coatColor: 0xbe123c, hatColor: 0xfde047, yaw: -Math.PI * 0.5 });
  bandSinger.group.position.set(1.2, 0.96, 0);
  const bandGuitar = createNpcPerson({ coatColor: 0x1d4ed8, hatColor: 0x0f172a, yaw: -Math.PI * 0.5 });
  bandGuitar.group.position.set(-0.2, 0.96, -2.5);
  const bandSynth = createNpcPerson({ coatColor: 0x047857, hatColor: 0xfef3c7, yaw: -Math.PI * 0.5 });
  bandSynth.group.position.set(-0.2, 0.96, 2.5);
  disposables.push(bandSinger, bandGuitar, bandSynth);
  const stageBeamMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  const stageBeams: THREE.Mesh[] = [];
  [-3.2, 0, 3.2].forEach((bz) => {
    const beam = new THREE.Mesh(track(new THREE.ConeGeometry(1.6, 5.2, 12, 1, true)), stageBeamMat);
    beam.position.set(3.2, 3.4, bz);
    beam.rotation.z = -0.5;
    beam.visible = false;
    stageGrp.add(beam);
    stageBeams.push(beam);
  });
  stageGrp.add(stageDeck, stageRoof, stageSign, bandSinger.group, bandGuitar.group, bandSynth.group);
  root.add(stageGrp);
  colliders.push({ minX: -36.9, maxX: -30.1, minZ: -200.4, maxZ: -188.6, maxY: 6.5 });
  registerLight(-28.5, 4.5, -194.5, 0xf472b6, 6.2, 24, 1.4, 2.0);

  // Color-changing Ice Fountains flanking Independence Monument at (-16.5, -210) and (0.5, -210)
  let fountainModeIdx = 0;
  const fountainWaterMat = track(
    new THREE.MeshStandardMaterial({
      color: FOUNTAIN_MODES[0].color,
      emissive: FOUNTAIN_MODES[0].emissive,
      emissiveIntensity: 1.1,
      roughness: 0.15,
      metalness: 0.3,
    }),
  );
  const fountainJets: THREE.Mesh[] = [];
  [[-16.5, -210], [0.5, -210]].forEach(([fx, fz]) => {
    const basin = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 2.9, 0.65, 20)), graniteMat);
    basin.position.set(fx, 0.32, fz);
    const pool = new THREE.Mesh(track(new THREE.CylinderGeometry(2.3, 2.3, 0.12, 18)), fountainWaterMat);
    pool.position.set(fx, 0.62, fz);
    const jet = new THREE.Mesh(track(new THREE.ConeGeometry(0.95, 2.8, 12)), fountainWaterMat);
    jet.position.set(fx, 2.0, fz);
    fountainJets.push(jet);
    root.add(basin, pool, jet);
    colliders.push({ minX: fx - 2.8, maxX: fx + 2.8, minZ: fz - 2.8, maxZ: fz + 2.8, maxY: 3.5 });
  });

  // Rideable 8-Horse Festive Carousel at (-31.5, 0, -228)
  const carouselGrp = new THREE.Group();
  carouselGrp.position.set(-31.5, 0, -228);
  const carBase = new THREE.Mesh(track(new THREE.CylinderGeometry(3.8, 4.0, 0.32, 24)), warmWoodMat);
  carBase.position.set(0, 0.16, 0);
  const carCenterPillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.5, 4.0, 12)), goldMat);
  carCenterPillar.position.set(0, 2.1, 0);
  const carRoof = new THREE.Mesh(track(new THREE.ConeGeometry(4.2, 1.8, 16)), ornamentRedMat);
  carRoof.position.set(0, 4.8, 0);
  const carTrim = new THREE.Mesh(track(new THREE.TorusGeometry(4.0, 0.16, 8, 24)), ornamentGoldMat);
  carTrim.rotation.x = Math.PI * 0.5;
  carTrim.position.set(0, 3.9, 0);
  carouselGrp.add(carBase, carCenterPillar, carRoof, carTrim);
  const carouselPiv = new THREE.Group();
  const horseBodyMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }));
  const horses: THREE.Group[] = [];
  for (let h = 0; h < 8; h++) {
    const ang = (h / 8) * Math.PI * 2;
    const hGrp = new THREE.Group();
    hGrp.position.set(Math.cos(ang) * 2.7, 1.25, Math.sin(ang) * 2.7);
    hGrp.rotation.y = -ang;
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 3.6, 6)), goldMat);
    pole.position.set(0, 0.6, 0);
    const hBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.38, 0.92)), horseBodyMat);
    const hNeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.44, 0.26)), h % 2 === 0 ? ornamentGoldMat : ornamentRedMat);
    hNeck.position.set(0, 0.28, -0.36);
    hGrp.add(pole, hBody, hNeck);
    horses.push(hGrp);
    carouselPiv.add(hGrp);
  }
  carouselGrp.add(carouselPiv);
  root.add(carouselGrp);
  registerLight(-31.5, 4.2, -228, 0xffcb77, 5.8, 22, 1.4, 1.8);

  // Glowing Ice Sculptures (-16, 0, -170)
  const iceSculptGrp = new THREE.Group();
  iceSculptGrp.position.set(-16, 0, -170);
  const icePlinth = new THREE.Mesh(track(new THREE.CylinderGeometry(1.5, 1.7, 0.55, 12)), graniteMat);
  icePlinth.position.set(0, 0.27, 0);
  const tridentMid = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 2.3, 0.22)), ornamentCyanMat);
  tridentMid.position.set(0, 1.7, 0);
  const tridentL = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.7, 0.2)), clearGlassMat);
  tridentL.position.set(-0.6, 1.45, 0);
  const tridentR = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.7, 0.2)), clearGlassMat);
  tridentR.position.set(0.6, 1.45, 0);
  iceSculptGrp.add(icePlinth, tridentMid, tridentL, tridentR);
  root.add(iceSculptGrp);
  colliders.push({ minX: -17.6, maxX: -14.4, minZ: -171.6, maxZ: -168.4, maxY: 3.5 });

  // Retro Photo Booth ((1.5, 0, -179), open West) & Balloon-Dart Booth ((1.5, 0, -193), facing West)
  const photoGrp = new THREE.Group();
  photoGrp.position.set(1.5, 0, -179);
  const phBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 2.8, 2.2)), ornamentRedMat);
  phBack.position.set(1.0, 1.4, 0);
  const phN = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 2.8, 0.3)), ornamentRedMat);
  phN.position.set(0, 1.4, 1.0);
  const phS = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 2.8, 0.3)), ornamentRedMat);
  phS.position.set(0, 1.4, -1.0);
  const phRoof = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.3, 2.4)), snowMat);
  phRoof.position.set(0, 2.9, 0);
  const phSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.65, 2.4)), makeSignMat(textures.photoBoothSign));
  phSign.position.set(-1.12, 2.55, 0);
  const phFlashMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
  const phFlash = new THREE.Mesh(track(new THREE.SphereGeometry(0.35, 8, 8)), phFlashMat);
  phFlash.position.set(0.4, 1.85, 0);
  photoGrp.add(phBack, phN, phS, phRoof, phSign, phFlash);
  root.add(photoGrp);

  const dartGrp = new THREE.Group();
  dartGrp.position.set(1.5, 0, -193);
  const dCounter = new THREE.Mesh(track(new THREE.BoxGeometry(1.4, 1.0, 3.8)), warmWoodMat);
  dCounter.position.set(0, 0.5, 0);
  const dBoard = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 2.4, 3.6)), darkIronMat);
  dBoard.position.set(1.1, 1.6, 0);
  const balloons: { mesh: THREE.Mesh; respawn: number }[] = [];
  for (let b = 0; b < 6; b++) {
    const bl = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.22, 8, 8)),
      b % 3 === 0 ? ornamentRedMat : b % 3 === 1 ? ornamentGoldMat : ornamentCyanMat,
    );
    bl.position.set(0.88, 1.2 + (b % 2) * 0.65, -1.1 + Math.floor(b / 2) * 1.1);
    balloons.push({ mesh: bl, respawn: 0 });
    dartGrp.add(bl);
  }
  dartGrp.add(dCounter, dBoard);
  root.add(dartGrp);
  colliders.push({ minX: 0.7, maxX: 2.8, minZ: -195.0, maxZ: -191.0, maxY: 3.5 });

  // =========================================================================
  // 13. UPPER KYIV EXTENSION (x: -102..-190, z: 40..95, y = 18.0):
  //     SCULPTED MOUNTAIN RIDGE + SOFIA CATHEDRAL + GOLDEN GATE
  // =========================================================================
  const upperKyivHillGeo = track(new THREE.PlaneGeometry(88, 56, 32, 20));
  upperKyivHillGeo.rotateX(-Math.PI / 2);
  const ukPos = upperKyivHillGeo.attributes.position;
  for (let i = 0; i < ukPos.count; i++) {
    const wx = ukPos.getX(i) - 146; // -190..-102
    const wz = ukPos.getZ(i) + 67;  // 39..95
    const nFade = wz > 79 ? 1 - THREE.MathUtils.smoothstep(wz, 79, 93) : 1;
    const sFade = wz < 54 ? THREE.MathUtils.smoothstep(wz, 40, 54) : 1;
    const wFade = wx < -176 ? 1 - THREE.MathUtils.smoothstep(-176 - wx, 0, 14) : 1;
    let h = 17.85 * nFade * sFade * wFade;
    if (wx >= -184 && wx <= -102 && wz >= 53.5 && wz <= 80.5) {
      h = 17.85;
    } else if (h > 0.4) {
      h += Math.sin(wx * 0.17 + wz * 0.21) * 0.65 * Math.min(1, h / 10);
    }
    ukPos.setY(i, Math.max(0, h));
  }
  upperKyivHillGeo.computeVertexNormals();
  const upperKyivHillMesh = new THREE.Mesh(upperKyivHillGeo, snowHillMat);
  upperKyivHillMesh.position.set(-146, 0, 67);
  upperKyivHillMesh.receiveShadow = true;
  root.add(upperKyivHillMesh);

  // Upper Volodymyrska Cobblestone Promenade (x: -183..-102, z: 54..80, y = 18.0)
  const upperProm = new THREE.Mesh(track(new THREE.BoxGeometry(81, 0.28, 26.2)), cobbleMat);
  upperProm.position.set(-142.5, 17.88, 67.0);
  upperProm.receiveShadow = true;
  root.add(upperProm);

  // St. Sophia's Cathedral & Bell Tower (South edge z: 53..62, leaving North promenade z: 63..80 completely wide open!)
  const sofiaGrp = new THREE.Group();
  sofiaGrp.position.set(-142, 18.0, 57.5);
  const sofBody = new THREE.Mesh(track(new THREE.BoxGeometry(14.0, 6.8, 9.0)), creamStoneMat);
  sofBody.position.set(0, 3.4, 0);
  [[-4, -2], [4, -2], [-4, 2], [4, 2], [0, 0]].forEach(([dx, dz], idx) => {
    const r = idx === 4 ? 2.4 : 1.35;
    const drum = new THREE.Mesh(track(new THREE.CylinderGeometry(r * 0.85, r * 0.9, 2.2, 12)), creamStoneMat);
    drum.position.set(dx, 7.6, dz);
    const dome = new THREE.Mesh(track(new THREE.SphereGeometry(r, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.65)), idx === 4 ? goldMat : emeraldDomeMat);
    dome.position.set(dx, 9.0, dz);
    sofiaGrp.add(drum, dome);
  });
  const bellBase = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 12.0, 4.8)), blueTrimMat);
  bellBase.position.set(12.5, 6.0, 0.5);
  const bellCrown = new THREE.Mesh(track(new THREE.ConeGeometry(2.3, 4.5, 8)), goldMat);
  bellCrown.position.set(12.5, 14.2, 0.5);
  const sSign = new THREE.Mesh(track(new THREE.BoxGeometry(6.2, 1.15, 0.2)), makeSignMat(textures.sofiaSign));
  sSign.position.set(4.0, 3.6, 4.7);
  sofiaGrp.add(sofBody, bellBase, bellCrown, sSign);
  root.add(sofiaGrp);
  colliders.push({ minX: -149.2, maxX: -134.8, minZ: 52.8, maxZ: 62.2, minY: 16.5, maxY: 32 });
  colliders.push({ minX: -132.0, maxX: -127.0, minZ: 55.4, maxZ: 60.6, minY: 16.5, maxY: 34 });
  registerLight(-138, 22, 66, 0xffe4b5, 5.8, 28, 1.3, 1.5);
  benchSpots.push({ x: -135, y: 18.0, z: 77.5, yaw: Math.PI });

  // Golden Gate («Золоті Ворота», x = -172, y = 18.0, z = 68, open 7m center archway z: 64.5..71.5!)
  const gateGrp = new THREE.Group();
  gateGrp.position.set(-172, 18.0, 68.0);
  const gatePierS = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 7.2, 5.2)), brickMat);
  gatePierS.position.set(0, 3.6, -6.1);
  const gatePierN = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 7.2, 5.2)), brickMat);
  gatePierN.position.set(0, 3.6, 6.1);
  const gateArchSpan = new THREE.Mesh(track(new THREE.BoxGeometry(6.4, 2.8, 17.4)), brickMat);
  gateArchSpan.position.set(0, 8.4, 0);
  const gateChapel = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 4.2, 6.2)), creamStoneMat);
  gateChapel.position.set(0, 11.8, 0);
  const gateDome = new THREE.Mesh(track(new THREE.SphereGeometry(2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.65)), goldMat);
  gateDome.position.set(0, 14.3, 0);
  const gateSign = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 1.15, 6.4)), makeSignMat(textures.goldenGateSign));
  gateSign.position.set(3.4, 6.8, 0);
  gateGrp.add(gatePierS, gatePierN, gateArchSpan, gateChapel, gateDome, gateSign);
  root.add(gateGrp);
  colliders.push({ minX: -175.3, maxX: -168.7, minZ: 58.8, maxZ: 64.5, minY: 16.5, maxY: 32 });
  colliders.push({ minX: -175.3, maxX: -168.7, minZ: 71.5, maxZ: 77.2, minY: 16.5, maxY: 32 });
  registerLight(-168, 22, 68, 0xfbbf24, 5.8, 26, 1.3, 1.5);

  scene.add(root);

  let concertActive = false;
  let photoFlashTimer = 0;
  let huskyPetTimer = 0;
  let deerFeedTimer = 0;
  let chestOpenTarget = 0;
  let goalScoredPending = false;

  return {
    isNearHotelLift: (pos) => Math.abs(pos.x + 8) < 2.8 && Math.abs(pos.z + 235.8) < 2.8 && pos.y > 3.5,
    isNearMaidanStage: (pos) => pos.y < 2.0 && Math.hypot(pos.x + 28.0, pos.z + 194.5) < 6.8,
    setConcertActive: (active) => {
      concertActive = active;
      for (let i = 0; i < stageBeams.length; i++) stageBeams[i].visible = active;
    },
    isNearFountainToggle: (pos) =>
      pos.y < 2.0 && (Math.hypot(pos.x + 16.5, pos.z + 210) < 4.5 || Math.hypot(pos.x - 0.5, pos.z + 210) < 4.5),
    cycleFountainMode: () => {
      fountainModeIdx = (fountainModeIdx + 1) % FOUNTAIN_MODES.length;
      const m = FOUNTAIN_MODES[fountainModeIdx];
      fountainWaterMat.color.setHex(m.color);
      fountainWaterMat.emissive.setHex(m.emissive);
      return m.label;
    },
    getFountainModeLabel: () => FOUNTAIN_MODES[fountainModeIdx].label,
    isNearCarousel: (pos) => pos.y < 2.0 && Math.hypot(pos.x + 31.5, pos.z + 228) < 5.4,
    getCarouselRiderSpot: (timeSec, out) => {
      const ang = timeSec * 0.65;
      out.set(-31.5 + Math.cos(ang) * 2.7, 1.32 + Math.sin(timeSec * 3.0) * 0.14, -228 + Math.sin(ang) * 2.7);
      return -ang;
    },
    isNearPhotoBooth: (pos) => pos.y < 2.0 && Math.hypot(pos.x - 0.6, pos.z + 179) < 2.6,
    triggerPhotoFlash: () => {
      photoFlashTimer = 0.6;
    },
    isNearDartBooth: (pos) => pos.y < 2.0 && Math.hypot(pos.x - 0.2, pos.z + 193) < 3.4,
    throwDart: () => {
      for (let i = 0; i < balloons.length; i++) {
        if (balloons[i].mesh.visible) {
          balloons[i].mesh.visible = false;
          balloons[i].respawn = 4.0;
          return true;
        }
      }
      return false;
    },
    isNearZipline: (pos) => pos.y > 4.2 && Math.hypot(pos.x - 153, pos.z - 87) < 3.2,
    setZiplineProgress: (active, t) => {
      if (!active) {
        zipTrolley.position.set(153, 6.35, 86);
        return;
      }
      zipTrolley.position.set(153, THREE.MathUtils.lerp(6.35, 0.45, t), THREE.MathUtils.lerp(86, 14, t));
    },
    isNearSkiJump: (pos) => pos.y > 6.2 && Math.hypot(pos.x - 203.2, pos.z - 96.0) < 3.6,
    isNearHuskyPaddock: (pos) => pos.y < 2.0 && pos.x >= 166 && pos.x <= 186 && pos.z >= 25 && pos.z <= 43,
    triggerHuskyPet: () => {
      huskyPetTimer = 2.4;
    },
    isNearSled: (pos) => {
      const worldSledX = sledGrp.position.x;
      const worldSledZ = sledGrp.position.z;
      return pos.y < 2.0 && Math.hypot(pos.x - worldSledX, pos.z - worldSledZ) < 4.2;
    },
    getSledRiderSpot: (t, out) => {
      const ang = t * 0.42;
      const rx = 7.5;
      const rz = 5.4;
      const sx = 180 + Math.cos(ang) * rx;
      const sz = 34 + Math.sin(ang) * rz;
      sledGrp.position.set(sx, 0, sz);
      const yaw = Math.atan2(Math.sin(ang) * rx, -Math.cos(ang) * rz);
      sledGrp.rotation.y = yaw;
      out.set(sx, 0.35, sz);
      return yaw;
    },
    isNearAirboat: (pos) => pos.y < -1.0 && Math.hypot(pos.x - airboatPos.x, pos.z - airboatPos.z) < 3.8,
    getAirboatPosition: () => airboatPos,
    setAirboatTransform: (x, z, yaw, speed, dt) => {
      airboatPos.set(x, -2.14, z);
      airboatGrp.position.copy(airboatPos);
      airboatGrp.rotation.y = yaw;
      fanPivot.rotation.z += dt * (4.0 + Math.abs(speed) * 1.4);
    },
    isNearDeerFeeder: (pos) => pos.y < 2.0 && Math.hypot(pos.x - 181, pos.z - 86) < 4.2,
    triggerDeerFeed: () => {
      deerFeedTimer = 3.0;
    },
    isNearHockeyPuck: (pos) => pos.y < -1.1 && Math.hypot(pos.x - puckPos.x, pos.z - puckPos.z) < 2.5,
    shootHockeyPuck: (playerPos, yaw) => {
      const dx = puckPos.x - playerPos.x;
      const dz = puckPos.z - playerPos.z;
      const d = Math.hypot(dx, dz);
      const dirX = d > 0.2 ? dx / d : -Math.sin(yaw);
      const dirZ = d > 0.2 ? dz / d : -Math.cos(yaw);
      puckVel.set(dirX * 14.5, 0, dirZ * 14.5);
    },
    consumeGoalScored: () => {
      if (!goalScoredPending) return false;
      goalScoredPending = false;
      return true;
    },
    isNearMazeChest: (pos) => pos.y < 2.0 && Math.hypot(pos.x - 190.8, pos.z + 13.0) < 2.8,
    openMazeChest: () => {
      chestOpenTarget = -Math.PI * 0.42;
    },
    update: (dt, timeSec, playerPos) => {
      // Maidan animations
      if (playerPos.z < -120) {
        carouselPiv.rotation.y = timeSec * 0.65;
        for (let i = 0; i < horses.length; i++) {
          horses[i].position.y = 1.25 + Math.sin(timeSec * 3.0 + i) * 0.16;
        }
        for (let i = 0; i < fountainJets.length; i++) {
          fountainJets[i].scale.set(1, 0.9 + Math.sin(timeSec * 6.0 + i) * 0.18, 1);
        }
        if (concertActive) {
          stageBeamMat.color.setHSL((timeSec * 0.3) % 1, 0.85, 0.6);
          bandSinger.group.position.y = 0.96 + Math.abs(Math.sin(timeSec * 6)) * 0.12;
          bandGuitar.animateWalk(dt, 2.4);
          bandSynth.animateWalk(dt, 2.0);
        }
        if (photoFlashTimer > 0) {
          photoFlashTimer = Math.max(0, photoFlashTimer - dt);
          phFlashMat.opacity = photoFlashTimer / 0.6;
        } else {
          phFlashMat.opacity = 0;
        }
        for (let i = 0; i < balloons.length; i++) {
          if (balloons[i].respawn > 0) {
            balloons[i].respawn = Math.max(0, balloons[i].respawn - dt);
            if (balloons[i].respawn === 0) balloons[i].mesh.visible = true;
          }
        }
      }

      // Trukhaniv Island animations
      if (playerPos.x > 90) {
        // Hockey puck slide & goal bounce
        if (puckVel.lengthSq() > 0.01) {
          puckPos.addScaledVector(puckVel, dt);
          puckVel.multiplyScalar(Math.exp(-2.2 * dt));
          if (puckPos.x < 122.4 || puckPos.x > 137.6) {
            puckVel.x *= -0.7;
            puckPos.x = THREE.MathUtils.clamp(puckPos.x, 122.4, 137.6);
          }
          if (puckPos.z < 18.4 || puckPos.z > 33.6) {
            puckVel.z *= -0.7;
            puckPos.z = THREE.MathUtils.clamp(puckPos.z, 18.4, 33.6);
          }
          if (Math.abs(puckPos.x - 130) < 1.45 && (puckPos.z > 31.8 || puckPos.z < 20.2)) {
            goalScoredPending = true;
            puckPos.set(130, -2.04, 26);
            puckVel.set(0, 0, 0);
          }
          puckMesh.position.set(puckPos.x - 130, 0.1, puckPos.z - 26);
        }
        // Husky tail wags & gentle idle bounce
        if (huskyPetTimer > 0) huskyPetTimer = Math.max(0, huskyPetTimer - dt);
        for (let i = 0; i < huskies.length; i++) {
          const hk = huskies[i];
          const wagSpeed = huskyPetTimer > 0 ? 16 : 6;
          hk.tail.rotation.z = Math.sin(timeSec * wagSpeed + hk.phase) * 0.45;
          hk.head.rotation.x = Math.sin(timeSec * 2.2 + hk.phase) * 0.12;
        }
        // Deer eating head bob
        if (deerFeedTimer > 0) deerFeedTimer = Math.max(0, deerFeedTimer - dt);
        for (let i = 0; i < deerHeads.length; i++) {
          deerHeads[i].rotation.x = deerFeedTimer > 0 ? 0.35 + Math.sin(timeSec * 7 + i) * 0.2 : Math.sin(timeSec * 1.4 + i) * 0.15;
        }
        // Chest lid open lerp
        chestLid.rotation.z = THREE.MathUtils.damp(chestLid.rotation.z, chestOpenTarget, 8, dt);
      }
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
