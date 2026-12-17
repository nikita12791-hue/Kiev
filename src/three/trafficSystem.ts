import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import { attachFaceDetails } from './faceBuilder';
import { bridgeHeightAt, groundHeightAt } from './worldTerrain';

interface TrafficCar {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  waypoints: [number, number][];
  segLengths: number[];
  segIdx: number;
  segDist: number;
  x: number;
  z: number;
  heading: number;
  speed: number;
  maxSpeed: number;
  isPolice?: boolean;
  redBeacon?: THREE.Mesh;
  blueBeacon?: THREE.Mesh;
  redHalo?: THREE.Sprite;
  blueHalo?: THREE.Sprite;
  sirenPhase?: number;
}

type PedBehavior = 'normal' | 'coffee' | 'snack' | 'smoke';

interface PedestrianNpc {
  group: THREE.Group;
  faceGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  waypoints: [number, number][];
  wpIdx: number;
  wpDir: 1 | -1;
  x: number;
  y: number;
  z: number;
  heading: number;
  speed: number;
  walkPhase: number;
  behavior: PedBehavior;
  actionPhase: number;
  smokePuff: THREE.Sprite | null;
}

interface CoupleNpcPair {
  p1: PedestrianNpc;
  p2: PedestrianNpc;
  waypoints: [number, number][];
  wpIdx: number;
  x: number;
  y: number;
  z: number;
  heading: number;
  speed: number;
  walkPhase: number;
  glassBridge: boolean;
}

export interface KyivPopulationSystem {
  update: (
    dt: number,
    playerPos: THREE.Vector3,
    playerCarPos: THREE.Vector3,
  ) => void;
  dispose: () => void;
}

export function createKyivPopulation(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
): KyivPopulationSystem {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.name = 'KyivPopulation';

  // ==========================================================
  // 1. TRAFFIC CARS DRIVING ON PODIL ROADS (12 NPC VEHICLES)
  // ==========================================================
  const carColors = [
    0x94a3b8,
    0x7f1d1d,
    0xeab308,
    0xe2e8f0,
    0x1e293b,
    0x14532d,
  ];
  const carBodyMats = carColors.map((c) =>
    track(
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.28,
        metalness: 0.62,
      }),
    ),
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 }),
  );
  const glassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.1,
      metalness: 0.45,
    }),
  );
  const snowMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf0f6fc, roughness: 0.9 }),
  );
  const headMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff3b0,
      emissiveIntensity: 2.2,
    }),
  );
  const tailMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.6,
    }),
  );

  const chassisGeo = track(new THREE.BoxGeometry(1.82, 0.52, 4.1));
  const cabinGeo = track(new THREE.BoxGeometry(1.56, 0.48, 1.9));
  const roofSnowGeo = track(new THREE.BoxGeometry(1.42, 0.06, 1.55));
  const lampGeo = track(new THREE.BoxGeometry(0.32, 0.14, 0.08));
  const wheelGeo = track(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12));
  wheelGeo.rotateZ(Math.PI / 2);
  const shadowGeo = track(new THREE.PlaneGeometry(2.4, 4.7));
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    }),
  );

  // Routes strictly stay on paved asphalt roads and bypass pedestrian Poshtova Square, Metro, Fair, and central Maidan Plaza
  const carRoutes: [number, number][][] = [
    [
      [29.6, -244],
      [29.6, 286],
      [-4.2, 286],
      [-4.2, 56],
      [25.5, 56],
      [25.5, -244],
      [-40.2, -244],
      [-40.2, -150],
      [29.6, -150],
    ],
    [
      [29.6, -46],
      [29.6, 290],
      [-50.2, 290],
      [-50.2, 86],
      [0.2, 86],
      [0.2, 52],
      [25.5, 52],
      [25.5, -154],
      [-43.8, -154],
      [-43.8, -248],
      [25.5, -248],
      [25.5, -112],
      [-4.2, -112],
      [-4.2, -46],
    ],
    [
      [0.2, -114],
      [29.6, -114],
      [29.6, 242],
      [-72.0, 242],
      [-72.0, 90.2],
      [25.5, 90.2],
      [25.5, -50],
      [-4.2, -50],
      [-4.2, -114],
    ],
    [
      [-24.0, 86],
      [-24.0, 286],
      [25.5, 286],
      [25.5, 126],
      [-24.0, 126],
    ],
  ];

  const routeSegLengths = carRoutes.map((route) =>
    route.map((pt, idx) => {
      const next = route[(idx + 1) % route.length];
      return Math.hypot(next[0] - pt[0], next[1] - pt[1]);
    }),
  );

  const trafficCars: TrafficCar[] = [];

  // Police cruiser shared materials & lightbar geometries
  const policeWhiteMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.35 }),
  );
  const policeNavyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f2557, roughness: 0.32, metalness: 0.45 }),
  );
  const policeStripeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    }),
  );
  const policeGoldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 }),
  );
  const policeHoodGeo = track(new THREE.BoxGeometry(1.72, 0.08, 1.18));
  const policeStripeGeo = track(new THREE.BoxGeometry(1.86, 0.14, 2.65));
  const policeYellowLineGeo = track(new THREE.BoxGeometry(1.87, 0.05, 2.65));
  const lightbarBaseGeo = track(new THREE.BoxGeometry(1.16, 0.08, 0.26));
  const beaconCapGeo = track(new THREE.BoxGeometry(0.44, 0.13, 0.22));
  const policeRedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xff1f1f,
      emissiveIntensity: 2.5,
      roughness: 0.2,
    }),
  );
  const policeBlueMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x1d4ed8,
      emissiveIntensity: 2.5,
      roughness: 0.2,
    }),
  );
  const redHaloMat = track(
    new THREE.SpriteMaterial({
      map: textures.lampHalo,
      color: 0xff3b30,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const blueHaloMat = track(
    new THREE.SpriteMaterial({
      map: textures.lampHalo,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );

  for (let i = 0; i < 22; i++) {
    const isPolice = i % 5 === 0; // 5 patrolling Kyiv Police cruisers with flashing lightbars!
    const rIdx = i % carRoutes.length;
    const route = carRoutes[rIdx];
    const segLengths = routeSegLengths[rIdx];
    const segIdx = Math.floor(i / carRoutes.length) % route.length;
    const segDist = ((i * 19) % Math.max(10, Math.floor(segLengths[segIdx] * 0.65)));

    const [ax, az] = route[segIdx];
    const [bx, bz] = route[(segIdx + 1) % route.length];
    const len = segLengths[segIdx];
    const ux = (bx - ax) / len;
    const uz = (bz - az) / len;
    const sx = ax + ux * segDist;
    const sz = az + uz * segDist;

    const g = new THREE.Group();
    const sh = new THREE.Mesh(shadowGeo, shadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.04;
    g.add(sh);

    const body = new THREE.Mesh(
      chassisGeo,
      isPolice ? policeWhiteMat : carBodyMats[i % carBodyMats.length],
    );
    body.position.y = 0.54;
    const cab = new THREE.Mesh(cabinGeo, isPolice ? policeNavyMat : glassMat);
    cab.position.set(0, 1.04, 0.12);
    g.add(body, cab);

    let redBeacon: THREE.Mesh | undefined;
    let blueBeacon: THREE.Mesh | undefined;
    let redHalo: THREE.Sprite | undefined;
    let blueHalo: THREE.Sprite | undefined;

    if (isPolice) {
      const hoodAccent = new THREE.Mesh(policeHoodGeo, policeNavyMat);
      hoodAccent.position.set(0, 0.81, -1.35);
      const stripeBlue = new THREE.Mesh(policeStripeGeo, policeStripeMat);
      stripeBlue.position.set(0, 0.58, 0.05);
      const stripeYellow = new THREE.Mesh(policeYellowLineGeo, policeGoldMat);
      stripeYellow.position.set(0, 0.48, 0.05);

      const barBase = new THREE.Mesh(lightbarBaseGeo, trimMat);
      barBase.position.set(0, 1.32, 0.1);
      redBeacon = new THREE.Mesh(beaconCapGeo, policeRedMat.clone());
      redBeacon.position.set(-0.34, 1.4, 0.1);
      disposables.push(redBeacon.material as THREE.Material);
      blueBeacon = new THREE.Mesh(beaconCapGeo, policeBlueMat.clone());
      blueBeacon.position.set(0.34, 1.4, 0.1);
      disposables.push(blueBeacon.material as THREE.Material);

      redHalo = new THREE.Sprite(redHaloMat.clone());
      redHalo.position.set(-0.42, 1.56, 0.1);
      redHalo.scale.set(2.1, 2.1, 1);
      disposables.push(redHalo.material as THREE.Material);

      blueHalo = new THREE.Sprite(blueHaloMat.clone());
      blueHalo.position.set(0.42, 1.56, 0.1);
      blueHalo.scale.set(2.1, 2.1, 1);
      disposables.push(blueHalo.material as THREE.Material);

      g.add(hoodAccent, stripeBlue, stripeYellow, barBase, redBeacon, blueBeacon, redHalo, blueHalo);
    } else {
      const roof = new THREE.Mesh(roofSnowGeo, snowMat);
      roof.position.set(0, 1.31, 0.12);
      g.add(roof);
    }

    [-0.58, 0.58].forEach((lx) => {
      const hl = new THREE.Mesh(lampGeo, headMat);
      hl.position.set(lx, 0.58, -2.06);
      const tl = new THREE.Mesh(lampGeo, tailMat);
      tl.position.set(lx, 0.6, 2.06);
      g.add(hl, tl);
    });

    const wheels: THREE.Mesh[] = [];
    [
      [-0.88, -1.25],
      [0.88, -1.25],
      [-0.88, 1.25],
      [0.88, 1.25],
    ].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wheelGeo, trimMat);
      w.position.set(wx, 0.32, wz);
      g.add(w);
      wheels.push(w);
    });

    const heading = Math.atan2(-ux, -uz);
    g.position.set(sx, 0, sz);
    g.rotation.y = heading;
    root.add(g);

    trafficCars.push({
      group: g,
      wheels,
      waypoints: route,
      segLengths,
      segIdx,
      segDist,
      x: sx,
      z: sz,
      heading,
      speed: isPolice ? 10.2 : 7.5 + (i % 4) * 1.1,
      maxSpeed: isPolice ? 10.8 : 8.2 + (i % 4) * 1.1,
      isPolice,
      redBeacon,
      blueBeacon,
      redHalo,
      blueHalo,
      sirenPhase: i * 0.9,
    });
  }

  // ==========================================================
  // 2. SIDEWALK-ONLY WALKING WINTER PEDESTRIANS WITH FACES (26 NPCs)
  // ==========================================================
  const coatColors = [
    0x334155,
    0x7c2d12,
    0x1e3a5f,
    0x3f6212,
    0x581c87,
    0x9a3412,
    0x475569,
  ];
  const coatMats = coatColors.map((c) =>
    track(new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })),
  );
  const pantsMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.9 }),
  );
  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf1c2a0, roughness: 0.72 }),
  );
  const hatMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 }),
  );
  const irisPalette = [0x3b82f6, 0x15803d, 0x78350f, 0x1e40af];

  const legGeo = track(new THREE.BoxGeometry(0.16, 0.68, 0.16));
  const torsoGeo = track(new THREE.BoxGeometry(0.46, 0.64, 0.28));
  const armGeo = track(new THREE.BoxGeometry(0.14, 0.52, 0.14));
  const headGeo = track(new THREE.SphereGeometry(0.165, 12, 10));
  const hatGeo = track(
    new THREE.SphereGeometry(0.178, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
  );
  const pedShadowGeo = track(new THREE.PlaneGeometry(0.95, 0.95));

  // Handheld living-world props: coffee cup, warm pastry/burger, cigarette + glowing ember, smoke sprite
  const cupGeo = track(new THREE.CylinderGeometry(0.055, 0.042, 0.14, 8));
  const cupLidGeo = track(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 8));
  const pastryGeo = track(new THREE.SphereGeometry(0.068, 8, 6));
  const cigGeo = track(new THREE.CylinderGeometry(0.01, 0.01, 0.095, 6));
  cigGeo.rotateX(Math.PI * 0.5);
  const emberGeo = track(new THREE.SphereGeometry(0.014, 6, 6));

  const cupMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }));
  const cupSleeveMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 }));
  const pastryMat = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 }));
  const cigPaperMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.8 }));
  const emberMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf97316 }),
  );
  const smokeMat = track(
    new THREE.SpriteMaterial({
      map: textures.lampHalo,
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
  );

  // STRICTLY SIDEWALK / PLAZA ROUTES (ping-pong inside city blocks, NEVER crossing roads!)
  // Road boundaries kept strictly clear:
  // Sahaidachnoho (-7.25..+3.25), Naberezhna (22.75..32.25), Kostiantynivska (-30.5..-21.5)
  // Ihorivska (49.5..58.5), Andriivska (83.25..92.75), Borysohlibska (119.5..128.5), Spaska (155.5..164.5), Verkhnii Val (192..204)
  const pedConfigs: { y: number; path: [number, number][] }[] = [
    // 0: Poshtova Plaza South Promenade (strictly between z = -7.5..6.5, x = 4.6..21.5)
    {
      y: 0,
      path: [
        [4.8, 6.2],
        [21.2, 6.2],
        [21.2, -7.2],
        [4.8, -7.2],
      ],
    },
    // 1: Dnieper Embankment Promenade (x = 33.15, clear east of Naberezhna road 32.25)
    {
      y: 0,
      path: [
        [33.1, -18],
        [33.1, 46],
      ],
    },
    // 2: Dnieper Embankment North Promenade (x = 33.15)
    {
      y: 0,
      path: [
        [33.1, 60],
        [33.1, 145],
      ],
    },
    // 3: Dnieper Embankment Kontraktova Stretch
    {
      y: 0,
      path: [
        [33.1, 155],
        [33.1, 224],
      ],
    },
    // 4: Sahaidachnoho East Sidewalk - Podil Kava / Church Block (z = 35..48)
    {
      y: 0,
      path: [
        [4.7, 35.5],
        [4.7, 48.0],
      ],
    },
    // 5: Sahaidachnoho East Sidewalk - Block between Ihorivska & Andriivska (z = 60..81.5)
    {
      y: 0,
      path: [
        [4.7, 60.0],
        [4.7, 81.5],
      ],
    },
    // 6: Andriivska Front Plaza Sidewalk in front of UKRSIBBANK 2/12 (z = 94.3, x = 4.8..21.2)
    {
      y: 0,
      path: [
        [4.8, 94.3],
        [21.0, 94.3],
      ],
    },
    // 7: Sahaidachnoho West Sidewalk - Block between Ihorivska & Andriivska (x = -8.6, z = 60..81.5)
    {
      y: 0,
      path: [
        [-8.6, 60.0],
        [-8.6, 81.5],
      ],
    },
    // 8: Sahaidachnoho West Sidewalk - Block between Andriivska & Borysohlibska (x = -8.6, z = 94.5..118)
    {
      y: 0,
      path: [
        [-8.6, 94.5],
        [-8.6, 118.0],
      ],
    },
    // 9: Sahaidachnoho East Sidewalk - Block between Borysohlibska & Spaska (x = 4.7, z = 130..153.5)
    {
      y: 0,
      path: [
        [4.7, 130.0],
        [4.7, 153.5],
      ],
    },
    // 10: Kostiantynivska Sidewalk Block (x = -20.2, z = 94.5..118)
    {
      y: 0,
      path: [
        [-20.2, 94.5],
        [-20.2, 118.0],
      ],
    },
    // 11: Kontraktova Square East Sidewalk near Hostynnyi Dvir (x = 4.8, z = 205.5..230)
    {
      y: 0,
      path: [
        [4.8, 205.5],
        [4.8, 230.0],
      ],
    },
    // 12: Kontraktova Square West Sidewalk near Ferris Wheel & Samson (x = -8.6, z = 205.5..230)
    {
      y: 0,
      path: [
        [-8.6, 205.5],
        [-8.6, 230.0],
      ],
    },
    // 13: Upper Volodymyrska Hill Observation Terrace (y = 26)
    {
      y: 26,
      path: [
        [-75.5, -20],
        [-75.5, 9],
      ],
    },
    // 14: Museum Plaza Sidewalk (x = 4.6, z = 250..280)
    {
      y: 0,
      path: [
        [4.6, 251],
        [4.6, 280],
      ],
    },
    // 15: Ice Rink & Cinema Sidewalk (x = -20.5, z = 250..280)
    {
      y: 0,
      path: [
        [-20.5, 251],
        [-20.5, 280],
      ],
    },
    // 16: Northern Dnieper Embankment Promenade (x = 33.1, z = 226..298)
    {
      y: 0,
      path: [
        [33.1, 228],
        [33.1, 298],
      ],
    },
    // 17: Pedestrian Bridge Walkers crossing the Dnieper (x: 33.5..148.5, z = 6.3)
    {
      y: 0,
      path: [
        [34.0, 6.3],
        [148.5, 6.3],
      ],
    },
    // 18: Trukhaniv Island Park West Promenade (x = 156.5, z: -28..95)
    {
      y: 0,
      path: [
        [156.5, -28],
        [156.5, 95],
      ],
    },
    // 19: Trukhaniv Island Cafe & Avenue Walkers (x: 158..175, z: 3.2..16)
    {
      y: 0,
      path: [
        [158, 3.2],
        [174.5, 3.2],
        [174.5, 16],
        [158, 16],
      ],
    },
    // 20: Trukhaniv Island East Forest Path (x = 208.5, z: -26..108)
    {
      y: 0,
      path: [
        [208.5, -26],
        [208.5, 108],
      ],
    },
    // 21: Poshtova Christmas Fair Tunnel & Promenade (z = -40..-8, x = 4.5..17.5)
    {
      y: 0,
      path: [
        [4.5, -9],
        [4.5, -39],
        [17.0, -39],
        [17.0, -9],
      ],
    },
    // 22: South Dnieper Embankment & River Port Approach (x = 33.1, z: -135..-24)
    {
      y: 0,
      path: [
        [33.1, -135],
        [33.1, -24],
      ],
    },
    // 23: South Sahaidachnoho / Auto Salon Sidewalk (x = 4.6, z: -108..-56)
    {
      y: 0,
      path: [
        [4.6, -108],
        [4.6, -56],
      ],
    },
    // 24: Panoramic Glass Bridge & Khreshchatyi Park Terrace (y = 26)
    {
      y: 26,
      path: [
        [-74.5, -23],
        [-74.5, -72],
        [-84.0, -78],
        [-74.5, -62],
      ],
    },
    // 25: Maidan Nezalezhnosti Central Promenade
    {
      y: 0,
      path: [
        [-22, -176],
        [2, -176],
        [2, -230],
        [-22, -230],
      ],
    },
    // 26: Andriivskyi Descent Walkers (climbing west to St. Andrew's Church)
    {
      y: 0,
      path: [
        [-34, 64],
        [-88, 64],
      ],
    },
    // 27: Alley of Heroes Memorial Walkers
    {
      y: 0,
      path: [
        [-45, -212],
        [-88, -212],
      ],
    },
  ];

  const createPedestrianMesh = (
    idx: number,
    px: number,
    py: number,
    pz: number,
    nx: number,
    nz: number,
    route: [number, number][],
    nextIdx: number,
    behavior: PedBehavior,
  ): PedestrianNpc => {
    const g = new THREE.Group();
    const sh = new THREE.Mesh(pedShadowGeo, shadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.03;
    g.add(sh);

    const coatM = coatMats[idx % coatMats.length];

    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.11, 0.72, 0);
    const lLeg = new THREE.Mesh(legGeo, pantsMat);
    lLeg.position.y = -0.34;
    leftLegPivot.add(lLeg);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.11, 0.72, 0);
    const rLeg = new THREE.Mesh(legGeo, pantsMat);
    rLeg.position.y = -0.34;
    rightLegPivot.add(rLeg);

    const torso = new THREE.Mesh(torsoGeo, coatM);
    torso.position.y = 1.06;

    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.31, 1.34, 0);
    const lArm = new THREE.Mesh(armGeo, coatM);
    lArm.position.y = -0.24;
    leftArmPivot.add(lArm);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.31, 1.34, 0);
    const rArm = new THREE.Mesh(armGeo, coatM);
    rArm.position.y = -0.24;
    rightArmPivot.add(rArm);

    let smokePuff: THREE.Sprite | null = null;
    if (behavior === 'coffee') {
      const cup = new THREE.Mesh(cupGeo, cupMat);
      cup.position.set(0, -0.5, -0.05);
      const lid = new THREE.Mesh(cupLidGeo, cupSleeveMat);
      lid.position.set(0, -0.43, -0.05);
      rightArmPivot.add(cup, lid);
    } else if (behavior === 'snack') {
      const bun = new THREE.Mesh(pastryGeo, pastryMat);
      bun.scale.set(1.2, 0.8, 1.0);
      bun.position.set(0, -0.49, -0.05);
      rightArmPivot.add(bun);
    } else if (behavior === 'smoke') {
      const cig = new THREE.Mesh(cigGeo, cigPaperMat);
      cig.position.set(0, -0.49, -0.07);
      const ember = new THREE.Mesh(emberGeo, emberMat);
      ember.position.set(0, -0.49, -0.12);
      smokePuff = new THREE.Sprite(smokeMat);
      smokePuff.scale.set(0.24, 0.24, 1);
      smokePuff.position.set(0, 1.62, -0.22);
      smokePuff.visible = false;
      rightArmPivot.add(cig, ember);
      g.add(smokePuff);
    }

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.59, 0);
    const head = new THREE.Mesh(headGeo, skinMat);
    headGroup.add(head);

    const face = attachFaceDetails(headGroup, {
      headRadius: 0.165,
      irisColor: irisPalette[idx % irisPalette.length],
      lipColor: idx % 3 === 0 ? 0xc0526c : 0xb05c5c,
    });
    disposables.push(face);

    const hat = new THREE.Mesh(hatGeo, idx % 2 === 0 ? hatMat : coatM);
    hat.position.y = 0.04;
    headGroup.add(hat);

    g.add(leftLegPivot, rightLegPivot, torso, leftArmPivot, rightArmPivot, headGroup);

    const heading = Math.atan2(-(nx - px), -(nz - pz));
    g.position.set(px, py, pz);
    g.rotation.y = heading;
    root.add(g);

    return {
      group: g,
      faceGroup: face.faceGroup,
      leftLeg: leftLegPivot,
      rightLeg: rightLegPivot,
      leftArm: leftArmPivot,
      rightArm: rightArmPivot,
      waypoints: route,
      wpIdx: nextIdx,
      wpDir: 1,
      x: px,
      y: py,
      z: pz,
      heading,
      speed: 1.2 + (idx % 5) * 0.15,
      walkPhase: idx * 1.4,
      behavior,
      actionPhase: idx * 1.7,
      smokePuff,
    };
  };

  const pedestrians: PedestrianNpc[] = [];

  for (let i = 0; i < 56; i++) {
    const cfg = pedConfigs[i % pedConfigs.length];
    const route = cfg.path;
    const startIdx = i % route.length;
    const nextIdx = (startIdx + 1) % route.length;
    const [sx, sz] = route[startIdx];
    const [nx, nz] = route[nextIdx];

    const jitterX = ((i % 3) - 1) * 0.14;
    const jitterZ = (((i >> 1) % 3) - 1) * 0.14;
    const px = sx + jitterX;
    const pz = sz + jitterZ;

    // Assign realistic street life habits: coffee drinkers, snackers, smokers, normal strollers
    const behavior: PedBehavior =
      i % 8 === 1
        ? 'coffee'
        : i % 8 === 3
          ? 'snack'
          : i % 8 === 6
            ? 'smoke'
            : 'normal';

    pedestrians.push(
      createPedestrianMesh(i, px, cfg.y, pz, nx, nz, route, nextIdx, behavior),
    );
  }

  // 2B. COUPLES WALKING HAND-IN-HAND (8 romantic pairs = 16 NPCs across Kyiv!)
  const coupleConfigs: { y: number; glassBridge?: boolean; path: [number, number][] }[] = [
    // Poshtova Christmas Fair couple
    {
      y: 0,
      path: [
        [4.5, -36],
        [4.5, -10],
      ],
    },
    // River Port & Southern Embankment couple
    {
      y: 0,
      path: [
        [33.1, -60],
        [33.1, 18],
      ],
    },
    // Central Dnieper Embankment couple
    {
      y: 0,
      path: [
        [33.1, 64],
        [33.1, 140],
      ],
    },
    // Kontraktova Square Winter Walk couple
    {
      y: 0,
      path: [
        [-8.6, 206],
        [-8.6, 229],
      ],
    },
    // Pedestrian Bridge over Dnieper couple
    {
      y: 0,
      path: [
        [40, 5.2],
        [142, 5.2],
      ],
    },
    // Trukhaniv Island Park couple
    {
      y: 0,
      path: [
        [156.5, -10],
        [156.5, 62],
      ],
    },
    // Panoramic Glass Bridge couple (y = 26)
    {
      y: 26,
      glassBridge: true,
      path: [
        [-74.5, -24],
        [-74.5, -60],
      ],
    },
    // Upper Volodymyrska Hill couple (y = 26)
    {
      y: 26,
      path: [
        [-75.5, -18],
        [-75.5, 8],
      ],
    },
    // Maidan Nezalezhnosti Promenade couple
    {
      y: 0,
      path: [
        [-14, -184],
        [-14, -226],
      ],
    },
    // St. Andrew's Church Terrace couple (y = 18)
    {
      y: 18,
      path: [
        [-87.5, 58],
        [-87.5, 76],
      ],
    },
  ];

  const couples: CoupleNpcPair[] = [];
  coupleConfigs.forEach((cc, cIdx) => {
    const route = cc.path;
    const [sx, sz] = route[0];
    const [nx, nz] = route[1];
    const heading = Math.atan2(-(nx - sx), -(nz - sz));
    const rx = Math.cos(heading);
    const rz = -Math.sin(heading);

    const p1 = createPedestrianMesh(
      60 + cIdx * 2,
      sx - rx * 0.315,
      cc.y,
      sz - rz * 0.315,
      nx,
      nz,
      route,
      1,
      'normal',
    );
    const p2 = createPedestrianMesh(
      61 + cIdx * 2,
      sx + rx * 0.315,
      cc.y,
      sz + rz * 0.315,
      nx,
      nz,
      route,
      1,
      'normal',
    );
    couples.push({
      p1,
      p2,
      waypoints: route,
      wpIdx: 1,
      x: sx,
      y: cc.y,
      z: sz,
      heading,
      speed: 1.08 + (cIdx % 3) * 0.08,
      walkPhase: cIdx * 1.1,
      glassBridge: Boolean(cc.glassBridge),
    });
  });

  // ==========================================================
  // 3. WINTER CYCLIST NPCs ("люди с великами" — 10 cyclists on Trukhaniv, Bridge & Embankment)
  // ==========================================================
  interface CyclistNpc {
    group: THREE.Group;
    faceGroup: THREE.Group;
    frontWheel: THREE.Group;
    rearWheel: THREE.Group;
    leftLeg: THREE.Group;
    rightLeg: THREE.Group;
    waypoints: [number, number][];
    wpIdx: number;
    x: number;
    z: number;
    heading: number;
    speed: number;
    pedalPhase: number;
  }

  const bikeFrameColors = [0xef4444, 0x0ea5e9, 0xf59e0b, 0x10b981, 0x8b5cf6];
  const bikeFrameMats = bikeFrameColors.map((c) =>
    track(new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.65 })),
  );
  const bikeTireMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 }),
  );
  const bikeRimMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.85 }),
  );
  const bikeTireGeo = track(new THREE.TorusGeometry(0.32, 0.045, 8, 16));
  const bikeSpokeGeo = track(new THREE.BoxGeometry(0.018, 0.6, 0.018));
  const bikeSeatGeo = track(new THREE.BoxGeometry(0.16, 0.07, 0.28));
  const bikeBarGeo = track(new THREE.BoxGeometry(0.56, 0.04, 0.04));
  const bikeTubeMainGeo = track(new THREE.CylinderGeometry(0.026, 0.026, 0.72, 6));
  const bikeStemGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 6));

  const createSpokedWheel = () => {
    const w = new THREE.Group();
    const tire = new THREE.Mesh(bikeTireGeo, bikeTireMat);
    tire.rotation.y = Math.PI * 0.5;
    w.add(tire);
    for (let s = 0; s < 3; s++) {
      const sp = new THREE.Mesh(bikeSpokeGeo, bikeRimMat);
      sp.rotation.x = (s * Math.PI) / 3;
      w.add(sp);
    }
    return w;
  };

  const bikeRoutes: [number, number][][] = [
    // Trukhaniv Island Counter-Clockwise Bike Loop
    [
      [158, -34],
      [158, 116],
      [210, 116],
      [210, -34],
    ],
    // Trukhaniv Island Clockwise Bike Loop
    [
      [210, -34],
      [210, 116],
      [158, 116],
      [158, -34],
    ],
    // Across Pedestrian Bridge over Dnieper (Embankment <-> Trukhaniv Pavilion)
    [
      [34, 3.6],
      [158, 3.6],
      [158, 6.4],
      [34, 6.4],
    ],
    // Dnieper Embankment Promenade Bike Lane
    [
      [32.9, -15],
      [32.9, 260],
    ],
  ];

  const cyclists: CyclistNpc[] = [];
  for (let i = 0; i < 10; i++) {
    const route = bikeRoutes[i % bikeRoutes.length];
    const startIdx = i % route.length;
    const nextIdx = (startIdx + 1) % route.length;
    const [sx, sz] = route[startIdx];
    const [nx, nz] = route[nextIdx];

    const g = new THREE.Group();
    const fWheel = createSpokedWheel();
    fWheel.position.set(0, 0.34, -0.56);
    const rWheel = createSpokedWheel();
    rWheel.position.set(0, 0.34, 0.56);

    const frameMat = bikeFrameMats[i % bikeFrameMats.length];
    const topTube = new THREE.Mesh(bikeTubeMainGeo, frameMat);
    topTube.position.set(0, 0.72, 0.0);
    topTube.rotation.x = Math.PI * 0.5;
    const downTube = new THREE.Mesh(bikeTubeMainGeo, frameMat);
    downTube.position.set(0, 0.52, -0.18);
    downTube.rotation.x = -0.82;
    const fork = new THREE.Mesh(bikeStemGeo, frameMat);
    fork.position.set(0, 0.62, -0.46);
    fork.rotation.x = 0.25;
    const seatPost = new THREE.Mesh(bikeStemGeo, bikeRimMat);
    seatPost.position.set(0, 0.64, 0.24);
    seatPost.rotation.x = -0.22;
    const saddle = new THREE.Mesh(bikeSeatGeo, bikeTireMat);
    saddle.position.set(0, 0.9, 0.3);
    const hBar = new THREE.Mesh(bikeBarGeo, bikeTireMat);
    hBar.position.set(0, 0.94, -0.4);
    g.add(fWheel, rWheel, topTube, downTube, fork, seatPost, saddle, hBar);

    // Winter Cyclist Rider Seated on Saddle with Face & Helmet/Beanie
    const coatM = coatMats[(i + 2) % coatMats.length];
    const riderBody = new THREE.Group();
    riderBody.position.set(0, 0.88, 0.28);

    const rTorso = new THREE.Mesh(torsoGeo, coatM);
    rTorso.position.set(0, 0.34, -0.08);
    rTorso.rotation.x = 0.32;

    const rHeadGrp = new THREE.Group();
    rHeadGrp.position.set(0, 0.78, -0.2);
    const rHead = new THREE.Mesh(headGeo, skinMat);
    rHeadGrp.add(rHead);
    const rFace = attachFaceDetails(rHeadGrp, {
      headRadius: 0.165,
      irisColor: irisPalette[i % irisPalette.length],
      lipColor: 0xb05c5c,
    });
    disposables.push(rFace);
    const helmet = new THREE.Mesh(hatGeo, frameMat);
    helmet.position.y = 0.05;
    rHeadGrp.add(helmet);

    const rArmL = new THREE.Mesh(armGeo, coatM);
    rArmL.position.set(-0.24, 0.28, -0.4);
    rArmL.rotation.x = 1.05;
    const rArmR = new THREE.Mesh(armGeo, coatM);
    rArmR.position.set(0.24, 0.28, -0.4);
    rArmR.rotation.x = 1.05;

    const cLegL = new THREE.Group();
    cLegL.position.set(-0.14, 0.05, 0);
    const cLegLM = new THREE.Mesh(legGeo, pantsMat);
    cLegLM.position.set(0, -0.26, -0.05);
    cLegLM.rotation.x = 0.25;
    cLegL.add(cLegLM);

    const cLegR = new THREE.Group();
    cLegR.position.set(0.14, 0.05, 0);
    const cLegRM = new THREE.Mesh(legGeo, pantsMat);
    cLegRM.position.set(0, -0.26, -0.05);
    cLegRM.rotation.x = 0.25;
    cLegR.add(cLegRM);

    riderBody.add(rTorso, rHeadGrp, rArmL, rArmR, cLegL, cLegR);
    g.add(riderBody);

    const heading = Math.atan2(-(nx - sx), -(nz - sz));
    const startT = ((i * 0.27) % 0.85);
    const px = sx + (nx - sx) * startT;
    const pz = sz + (nz - sz) * startT;
    g.position.set(px, 0, pz);
    g.rotation.y = heading;
    root.add(g);

    cyclists.push({
      group: g,
      faceGroup: rFace.faceGroup,
      frontWheel: fWheel,
      rearWheel: rWheel,
      leftLeg: cLegL,
      rightLeg: cLegR,
      waypoints: route,
      wpIdx: nextIdx,
      x: px,
      z: pz,
      heading,
      speed: 4.8 + (i % 4) * 0.75,
      pedalPhase: i * 1.1,
    });
  }

  scene.add(root);

  return {
    update: (dt: number, playerPos: THREE.Vector3, playerCarPos: THREE.Vector3) => {
      // Update Traffic Cars along exact lane segments
      for (let i = 0; i < trafficCars.length; i++) {
        const c = trafficCars[i];
        const segLen = c.segLengths[c.segIdx];
        const [ax, az] = c.waypoints[c.segIdx];
        const [bx, bz] = c.waypoints[(c.segIdx + 1) % c.waypoints.length];
        const ux = (bx - ax) / segLen;
        const uz = (bz - az) / segLen;

        const targetHeading = Math.atan2(-ux, -uz);
        let diff = targetHeading - c.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        c.heading += diff * Math.min(1, dt * 8.5);

        const fx = ux;
        const fz = uz;
        let desiredSpeed = c.maxSpeed;

        const checkAhead = (ox: number, oz: number, minGap: number, latGap: number) => {
          const rx = ox - c.x;
          const rz = oz - c.z;
          const forwardProj = rx * fx + rz * fz;
          const lateralProj = Math.abs(rx * -fz + rz * fx);
          return forwardProj > 0.6 && forwardProj < minGap && lateralProj < latGap;
        };

        if (checkAhead(playerCarPos.x, playerCarPos.z, 7.0, 2.0)) {
          desiredSpeed = 0;
        } else if (playerPos.y < 1.5 && checkAhead(playerPos.x, playerPos.z, 5.5, 1.8)) {
          desiredSpeed = 0;
        } else {
          for (let j = 0; j < trafficCars.length; j++) {
            if (i === j) continue;
            const other = trafficCars[j];
            // Only slow down for cars heading roughly the same direction directly ahead in lane
            const dot = Math.cos(c.heading - other.heading);
            if (dot > 0.45 && checkAhead(other.x, other.z, 8.2, 2.1)) {
              desiredSpeed = Math.min(desiredSpeed, other.speed * 0.85);
              if (checkAhead(other.x, other.z, 5.6, 2.1)) {
                desiredSpeed = 0;
              }
              break;
            }
          }
        }

        c.speed = THREE.MathUtils.damp(c.speed, desiredSpeed, desiredSpeed === 0 ? 7.5 : 3.6, dt);
        c.segDist += c.speed * dt;
        while (c.segDist >= c.segLengths[c.segIdx]) {
          c.segDist -= c.segLengths[c.segIdx];
          c.segIdx = (c.segIdx + 1) % c.waypoints.length;
        }

        const nLen = c.segLengths[c.segIdx];
        const [nax, naz] = c.waypoints[c.segIdx];
        const [nbx, nbz] = c.waypoints[(c.segIdx + 1) % c.waypoints.length];
        const nux = (nbx - nax) / nLen;
        const nuz = (nbz - naz) / nLen;
        c.x = nax + nux * c.segDist;
        c.z = naz + nuz * c.segDist;

        c.group.position.set(c.x, 0, c.z);
        c.group.rotation.y = c.heading;

        const cdx = c.x - playerPos.x;
        const cdz = c.z - playerPos.z;
        const carVis = cdx * cdx + cdz * cdz < 130 * 130;
        c.group.visible = carVis;
        if (carVis) {
          const spinDelta = (c.speed / 0.32) * dt;
          for (let w = 0; w < c.wheels.length; w++) {
            c.wheels[w].rotation.x -= spinDelta;
          }
          if (c.isPolice && c.redBeacon && c.blueBeacon && c.redHalo && c.blueHalo) {
            c.sirenPhase = (c.sirenPhase ?? 0) + dt * 11.0;
            const cyc = c.sirenPhase % 4.0;
            const redOn = cyc < 0.7 || (cyc >= 1.0 && cyc < 1.65);
            const blueOn = (cyc >= 2.0 && cyc < 2.7) || (cyc >= 3.0 && cyc < 3.65);
            (c.redBeacon.material as THREE.MeshStandardMaterial).emissiveIntensity = redOn ? 4.2 : 0.25;
            (c.blueBeacon.material as THREE.MeshStandardMaterial).emissiveIntensity = blueOn ? 4.2 : 0.25;
            c.redHalo.visible = redOn;
            c.blueHalo.visible = blueOn;
          }
        }
      }

      // Update Sidewalk Pedestrians (ping-pong on 2-point blocks, loop on 4-point plazas)
      for (let i = 0; i < pedestrians.length; i++) {
        const p = pedestrians[i];
        const [tx, tz] = p.waypoints[p.wpIdx];
        const dx = tx - p.x;
        const dz = tz - p.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.75) {
          if (p.waypoints.length === 2) {
            p.wpIdx = p.wpIdx === 0 ? 1 : 0;
          } else {
            p.wpIdx = (p.wpIdx + 1) % p.waypoints.length;
          }
        }

        const targetHeading = Math.atan2(-dx, -dz);
        let diff = targetHeading - p.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        p.heading += diff * Math.min(1, dt * 6);

        const fx = -Math.sin(p.heading);
        const fz = -Math.cos(p.heading);
        p.x += fx * p.speed * dt;
        p.z += fz * p.speed * dt;
        const onBridge = p.x >= 33.0 && p.x <= 149.2 && p.z >= 2.0 && p.z <= 8.0;
        const onSlope =
          (p.x < -31 && p.z >= 56 && p.z <= 80) ||
          (p.x < -43 && p.z >= -226 && p.z <= -204);
        const py = onBridge
          ? bridgeHeightAt(p.x)
          : onSlope
            ? groundHeightAt(p.x, p.z, p.y)
            : p.y;

        const pdx = p.x - playerPos.x;
        const pdz = p.z - playerPos.z;
        const pDistSq = pdx * pdx + pdz * pdz;
        const pedVis = pDistSq < 95 * 95;
        p.group.visible = pedVis;
        if (pedVis) {
          p.group.position.set(p.x, py, p.z);
          p.group.rotation.y = p.heading;
          p.faceGroup.visible = pDistSq < 26 * 26;
          p.walkPhase += dt * p.speed * 3.4;
          const swing = Math.sin(p.walkPhase) * 0.48;
          p.leftLeg.rotation.x = swing;
          p.rightLeg.rotation.x = -swing;
          p.leftArm.rotation.x = -swing * 0.7;

          if (p.behavior === 'normal') {
            p.rightArm.rotation.x = swing * 0.7;
          } else {
            p.actionPhase += dt;
            const cycle = p.actionPhase % 5.6;
            const raising = cycle < 1.4 ? Math.sin((cycle / 1.4) * Math.PI) : 0;
            p.rightArm.rotation.x = 0.45 + raising * 0.85;
            p.rightArm.rotation.z = raising * 0.18;

            if (p.smokePuff) {
              if (pDistSq < 45 * 45 && cycle >= 1.2 && cycle < 3.6) {
                const puffT = (cycle - 1.2) / 2.4;
                p.smokePuff.visible = true;
                p.smokePuff.position.set(
                  Math.sin(puffT * 5) * 0.06,
                  1.58 + puffT * 0.65,
                  -0.24 - puffT * 0.14,
                );
                const ps = 0.18 + puffT * 0.28;
                p.smokePuff.scale.set(ps, ps, 1);
              } else {
                p.smokePuff.visible = false;
              }
            }
          }
        }
      }

      // Update Hand-in-Hand Pedestrian Couples
      for (let i = 0; i < couples.length; i++) {
        const cp = couples[i];
        const [tx, tz] = cp.waypoints[cp.wpIdx];
        const dx = tx - cp.x;
        const dz = tz - cp.z;
        if (Math.hypot(dx, dz) < 0.75) {
          if (cp.waypoints.length === 2) {
            cp.wpIdx = cp.wpIdx === 0 ? 1 : 0;
          } else {
            cp.wpIdx = (cp.wpIdx + 1) % cp.waypoints.length;
          }
        }

        const targetHeading = Math.atan2(-dx, -dz);
        let diff = targetHeading - cp.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        cp.heading += diff * Math.min(1, dt * 5.5);

        const fx = -Math.sin(cp.heading);
        const fz = -Math.cos(cp.heading);
        cp.x += fx * cp.speed * dt;
        cp.z += fz * cp.speed * dt;

        const onBridge = !cp.glassBridge && cp.x >= 33.0 && cp.x <= 149.2 && cp.z >= 2.0 && cp.z <= 8.0;
        const cy = onBridge ? bridgeHeightAt(cp.x) : cp.y;

        const cdx = cp.x - playerPos.x;
        const cdz = cp.z - playerPos.z;
        const cDistSq = cdx * cdx + cdz * cdz;
        const cVis = cDistSq < 95 * 95;
        cp.p1.group.visible = cVis;
        cp.p2.group.visible = cVis;

        if (cVis) {
          const rx = Math.cos(cp.heading);
          const rz = -Math.sin(cp.heading);
          cp.p1.group.position.set(cp.x - rx * 0.315, cy, cp.z - rz * 0.315);
          cp.p2.group.position.set(cp.x + rx * 0.315, cy, cp.z + rz * 0.315);
          cp.p1.group.rotation.y = cp.heading;
          cp.p2.group.rotation.y = cp.heading;

          const showFaces = cDistSq < 26 * 26;
          cp.p1.faceGroup.visible = showFaces;
          cp.p2.faceGroup.visible = showFaces;

          cp.walkPhase += dt * cp.speed * 3.4;
          const swing = Math.sin(cp.walkPhase) * 0.44;
          cp.p1.leftLeg.rotation.x = swing;
          cp.p1.rightLeg.rotation.x = -swing;
          cp.p2.leftLeg.rotation.x = swing;
          cp.p2.rightLeg.rotation.x = -swing;

          // Outer arms swing naturally; inner arms reach inward so hands link!
          cp.p1.leftArm.rotation.x = -swing * 0.65;
          cp.p1.leftArm.rotation.z = 0;
          cp.p1.rightArm.rotation.x = 0.25;
          cp.p1.rightArm.rotation.z = 0.36;

          cp.p2.rightArm.rotation.x = swing * 0.65;
          cp.p2.rightArm.rotation.z = 0;
          cp.p2.leftArm.rotation.x = 0.25;
          cp.p2.leftArm.rotation.z = -0.36;
        }
      }

      // Update Winter Cyclists ("люди с великами")
      for (let i = 0; i < cyclists.length; i++) {
        const cy = cyclists[i];
        const [tx, tz] = cy.waypoints[cy.wpIdx];
        const dx = tx - cy.x;
        const dz = tz - cy.z;
        if (Math.hypot(dx, dz) < 1.1) {
          cy.wpIdx = (cy.wpIdx + 1) % cy.waypoints.length;
        }

        const targetHeading = Math.atan2(-dx, -dz);
        let diff = targetHeading - cy.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        cy.heading += diff * Math.min(1, dt * 6.5);

        const fx = -Math.sin(cy.heading);
        const fz = -Math.cos(cy.heading);
        cy.x += fx * cy.speed * dt;
        cy.z += fz * cy.speed * dt;

        const cdx = cy.x - playerPos.x;
        const cdz = cy.z - playerPos.z;
        const cDistSq = cdx * cdx + cdz * cdz;
        const cycVis = cDistSq < 95 * 95;
        cy.group.visible = cycVis;

        if (cycVis) {
          const onBridge = cy.x >= 33.0 && cy.x <= 149.2 && cy.z >= 2.0 && cy.z <= 8.0;
          const cyY = onBridge ? bridgeHeightAt(cy.x) : 0;
          cy.group.position.set(cy.x, cyY, cy.z);
          cy.group.rotation.y = cy.heading;
          cy.faceGroup.visible = cDistSq < 26 * 26;

          // Subtle deck pitch tilt when climbing/descending the Pedestrian Bridge
          if (onBridge) {
            const yAhead = bridgeHeightAt(cy.x + fx * 0.8);
            cy.group.rotation.x = Math.atan2(yAhead - cyY, 0.8);
          } else {
            cy.group.rotation.x = THREE.MathUtils.damp(cy.group.rotation.x, 0, 8, dt);
          }

          const wheelSpin = (cy.speed / 0.34) * dt;
          cy.frontWheel.rotation.x -= wheelSpin;
          cy.rearWheel.rotation.x -= wheelSpin;

          cy.pedalPhase += dt * cy.speed * 2.2;
          cy.leftLeg.rotation.x = Math.sin(cy.pedalPhase) * 0.55;
          cy.rightLeg.rotation.x = Math.sin(cy.pedalPhase + Math.PI) * 0.55;
        }
      }
    },
    dispose: () => {
      scene.remove(root);
      disposables.forEach((d) => d.dispose());
    },
  };
}
