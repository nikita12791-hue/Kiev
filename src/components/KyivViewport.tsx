import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createKyivTextures } from '../three/textures';
import {
  buildWorldTerrain,
  getZoneInfo,
  groundHeightAt,
  LANDMARKS,
  resolvePlayerCollisions,
} from '../three/worldTerrain';
import { buildKyivLandmarks } from '../three/kyivLandmarks';
import { buildKyivFunicular } from '../three/funicular';
import { createPlayerAvatar, createSnowfall } from '../three/playerRig';
import { createDrivableCar } from '../three/carSystem';
import {
  createHeartParticles,
  createImpactParticles,
  createNastyaNpc,
} from '../three/nastyaNpc';
import { createKyivPopulation } from '../three/trafficSystem';
import { kyivAudio, RADIO_STATIONS } from '../audio/kyivAudio';
import {
  CAR_PAINTS,
  type CameraPerspective,
  type CarTuningState,
  type FightOutcome,
  type LocationId,
  type MetroStationId,
  type NastyaOutfitId,
  type NikitaOutfitId,
  type PhotoFilterId,
  type SceneHudState,
  type TimeOfDay,
} from '../types/scene';

export interface ViewportActions {
  teleportTo: (id: LocationId) => void;
  toggleRideFunicular: () => void;
  triggerFunicularRun: () => void;
  toggleDriveCar: () => void;
  cycleCarRadio: () => void;
  cycleHeadlights: () => void;
  refuelCar: () => void;
  paintCar: (paintId: string) => void;
  setCarTuning: (next: CarTuningState) => void;
  toggleRideWheel: () => void;
  rideMetroTrain: (dest?: MetroStationId) => void;
  selectBankElevatorFloor: (floor: 1 | 2 | 6) => void;
  interactWithNastya: () => void;
  toggleFollowNastya: () => void;
  kissNastya: () => void;
  dismissRomance: () => void;
  startFightWithNastya: () => void;
  punchNastya: () => void;
  stopFightWithNastya: () => void;
  buyShopItem: (itemId: string) => void;
  toggleSkateLoop: () => void;
  startCinemaShow: () => void;
  stopCinemaShow: () => void;
  startFishing: () => void;
  toggleRideBike: () => void;
  ringBikeBell: () => void;
  warmAtCampfire: () => void;
  doIslandWorkout: () => void;
  toggleHoldHands: () => void;
  startSnowSlide: () => void;
  throwSnowball: () => void;
  startWaterfrontRace: () => void;
  toggleSwing: () => void;
  useHotTub: () => void;
  toggleShipCruise: () => void;
  toggleSnowmobile: () => void;
  toggleBus: () => void;
  toggleTram: () => void;
  launchFirework: () => void;
  toggleSitBench: () => void;
  buildSnowmanStep: () => void;
  ringMemorialBell: () => void;
  triggerStarShow: () => void;
  acceptDelivery: () => void;
  completeDelivery: () => void;
  toggleHotelLift: () => void;
  toggleConcert: () => void;
  toggleDance: () => void;
  toggleFountain: () => void;
  toggleCarousel: () => void;
  takeBoothPhoto: () => void;
  throwDart: () => void;
  startZipline: () => void;
  startSkiJump: () => void;
  petHuskies: () => void;
  toggleSled: () => void;
  toggleAirboat: () => void;
  feedDeer: () => void;
  shootPuck: () => void;
  openMazeChest: () => void;
  toggleTaxiJob: () => void;
  togglePhotoMode: () => void;
  setPhotoFilter: (filter: PhotoFilterId) => void;
  setPhotoFov: (fov: number) => void;
  capturePostcard: () => void;
}

interface KyivViewportProps {
  timeOfDay: TimeOfDay;
  perspective: CameraPerspective;
  joystickRef: React.MutableRefObject<{
    x: number;
    y: number;
    sprint: boolean;
    pedalThrottle: number;
  }>;
  actionsRef: React.MutableRefObject<ViewportActions | null>;
  onHudUpdate: (hud: SceneHudState) => void;
}

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredLookAt = new THREE.Vector3();
const _smoothCamPos = new THREE.Vector3();
const _smoothLookAt = new THREE.Vector3();
const _riderPos = new THREE.Vector3();
const _nastyaRidePos = new THREE.Vector3();
const _heartOrigin = new THREE.Vector3();
const _impactOrigin = new THREE.Vector3();
const _duskSky = new THREE.Color(0x132035);
const _daySky = new THREE.Color(0xb4cde3);
const _currentSky = new THREE.Color(0x132035);

export function KyivViewport({
  timeOfDay,
  perspective,
  joystickRef,
  actionsRef,
  onHudUpdate,
}: KyivViewportProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const timeOfDayRef = useRef<TimeOfDay>(timeOfDay);
  const perspectiveRef = useRef<CameraPerspective>(perspective);
  const hudCallbackRef = useRef(onHudUpdate);

  timeOfDayRef.current = timeOfDay;
  perspectiveRef.current = perspective;
  hudCallbackRef.current = onHudUpdate;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const emitErrorHud = () => {
      hudCallbackRef.current({
        zoneName: 'Почтовая площадь',
        elevationMeters: 0,
        funicularT: 0,
        funicularPhase: 'at_lower',
        isRidingFunicular: false,
        ridingCarIndex: 0,
        canBoardCar: null,
        isDrivingCar: false,
        canEnterCar: false,
        carSpeedKmh: 0,
        radioStationIdx: 0,
        radioStationName: RADIO_STATIONS[0],
        headlightMode: 1,
        fuelPct: 100,
        carPaintId: 'navy',
        carModel: 'sedan',
        carTuning: { neonColor: 'none', tintedWindows: false, sportRims: false, roofTree: false },
        nearGasStation: false,
        arrivedAtWork: false,
        nearBankElevator: false,
        elevatorFloor: 1,
        elevatorMoving: false,
        nearMetro: false,
        nearMetroTrain: null,
        isRidingMetro: false,
        metroSecondsLeft: 0,
        metroDestLabel: null,
        nearNastya: false,
        nastyaFollowing: false,
        holdingHands: false,
        nastyaGift: null,
        onBankRooftop: false,
        canKissNastya: false,
        kissActive: false,
        romanceActive: false,
        fightActive: false,
        nikitaHp: 100,
        nastyaHp: 100,
        fightOutcome: 'ongoing',
        nearWheel: false,
        isRidingWheel: false,
        onIceRink: false,
        isSkatingLoop: false,
        nearCinemaScreen: false,
        watchingCinema: false,
        cinemaSecondsLeft: 0,
        nearFishingSpot: false,
        isFishing: false,
        fishingSecondsLeft: 0,
        fishCaughtCount: 0,
        nearBikeRack: false,
        isRidingBike: false,
        nearCampfire: false,
        nearWorkout: false,
        nearSwing: false,
        isSwinging: false,
        nearHotTub: false,
        nearSnowSlide: false,
        isSlidingTube: false,
        nearSnowballBooth: false,
        snowballScore: 0,
        nearRaceStart: false,
        raceActive: false,
        raceCheckpoint: 0,
        raceTotalCheckpoints: 6,
        raceElapsedSec: 0,
        nearShipWheel: false,
        isSailingShip: false,
        shipVoyageSecLeft: 0,
        nearSnowmobile: false,
        isRidingSnowmobile: false,
        nearBus: false,
        isRidingBus: false,
        busRouteLabel: null,
        nearTram: false,
        isRidingTram: false,
        nearFireworks: false,
        nearBench: false,
        isSittingBench: false,
        nearSnowmanSpot: false,
        snowmanStage: 0,
        nearMemorialBell: false,
        nearPlanetarium: false,
        starShowActive: false,
        nearDeliveryCounter: false,
        deliveryActive: false,
        deliveryLabel: null,
        deliverySecondsLeft: 0,
        nearDeliveryDropoff: false,
        nearHotelLift: false,
        hotelBalconyFloor: 1,
        nearMaidanStage: false,
        concertPlaying: false,
        isDancing: false,
        nearFountainToggle: false,
        fountainModeLabel: 'Аквамарин',
        nearCarousel: false,
        isRidingCarousel: false,
        nearPhotoBooth: false,
        nearDartBooth: false,
        dartScore: 0,
        nearZipline: false,
        isZiplining: false,
        nearSkiJump: false,
        isSkiJumping: false,
        nearHuskyPaddock: false,
        nearSled: false,
        isRidingSled: false,
        nearAirboat: false,
        isRidingAirboat: false,
        nearDeerFeeder: false,
        nearHockeyPuck: false,
        hockeyGoals: 0,
        nearMazeChest: false,
        mazeChestOpened: false,
        taxiAvailable: false,
        taxiActive: false,
        taxiDestLabel: null,
        taxiSecondsLeft: 0,
        nikitaOutfit: 'navy',
        nastyaOutfit: 'cream',
        wearingSunglasses: false,
        photoMode: false,
        photoFilter: 'clean',
        photoFov: 52,
        inInterior: false,
        money: 400,
        hungerPct: 80,
        consumingKind: null,
        consumingLabel: null,
        activeShop: null,
        lastConsumeMessage: null,
        playerX: 6,
        playerZ: 5.5,
        playerYaw: Math.PI,
        carX: -4.8,
        carZ: 25.0,
        nastyaX: 14.8,
        nastyaZ: 2.4,
        shipX: 58,
        shipZ: -18,
        quests: [],
        activeQuestTarget: null,
        webglError: true,
      });
    };

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      emitErrorHud();
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    _currentSky.copy(timeOfDayRef.current === 'day' ? _daySky : _duskSky);
    scene.background = _currentSky;
    scene.fog = new THREE.FogExp2(_currentSky.getHex(), 0.0052);

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.15, 480);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0x8bb6e8, 0x243247, 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffd7ab, 1.48);
    keyLight.position.set(76, 92, 10);
    keyLight.target.position.set(6, 0, 5);
    scene.add(keyLight.target);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 5;
    keyLight.shadow.camera.far = 220;
    keyLight.shadow.camera.left = -54;
    keyLight.shadow.camera.right = 54;
    keyLight.shadow.camera.top = 54;
    keyLight.shadow.camera.bottom = -54;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.6);
    rimLight.position.set(-75, 42, -45);
    scene.add(rimLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const textures = createKyivTextures(maxAnisotropy);
    const terrain = buildWorldTerrain(scene, textures);
    const landmarks = buildKyivLandmarks(scene, textures);
    const funicular = buildKyivFunicular(scene, textures, landmarks.colliders);
    const avatar = createPlayerAvatar(scene, textures);
    const nastya = createNastyaNpc(scene, textures);
    const hearts = createHeartParticles(scene);
    const impacts = createImpactParticles(scene);
    const snowfall = createSnowfall(scene, textures);
    const car = createDrivableCar(scene, textures);
    const population = createKyivPopulation(scene, textures);

    const destRingGeo = new THREE.RingGeometry(2.1, 2.45, 32);
    destRingGeo.rotateX(-Math.PI / 2);
    const destRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const destRing = new THREE.Mesh(destRingGeo, destRingMat);
    destRing.position.set(13.5, 0.06, 91.5);
    scene.add(destRing);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Player & activity state
    const playerPos = new THREE.Vector3(6, 0, 5.5);
    let yaw = Math.PI * 0.85;
    let pitch = -0.05;
    let isRidingFunicular = false;
    let ridingCarIndex: 0 | 1 = 0;
    let isDrivingCar = false;
    let isRidingWheel = false;
    let ridingGondolaIndex = 0;
    let driveCamOrbit = 0;
    let romanceTimer = 0;
    let kissTimer = 0;
    let radioStationIdx = 0;
    let money = 400;
    let hungerPct = 80;
    let lastConsumeMessage: string | null = null;
    let consumeMsgTimer = 0;
    let consumeAnimTimer = 0;
    let consumingKind: 'food' | 'drink' | null = null;
    let consumingLabel: string | null = null;

    // UKRSIBBANK Glass Elevator State (1F=0m, 2F=4.6m, 6F=27.6m)
    let elevatorCurrentFloor: 1 | 2 | 6 = 1;
    let elevatorY = 0;
    let elevatorTargetY = 0;
    let elevatorMoving = false;

    // 10-Second Underground Metro Train Ride State (3 stations)
    let metroRideTimer = 0;
    let metroRideTo: MetroStationId | null = null;
    let metroDestLabel: string | null = null;

    // Fight state
    let fightActive = false;
    let nikitaHp = 100;
    let fightOutcome: FightOutcome = 'ongoing';
    let fightResetTimer = 0;
    let punchCooldown = 0;

    // Museum + Ice Rink + Cinema + Trukhaniv Quest flags
    let visitedMuseum = false;
    let visitedRink = false;
    let watchedCinema = false;
    let visitedTrukhaniv = false;

    // Ice Rink Skating & Cinema Screening state
    let isSkatingLoop = false;
    let skateAngle = 0;
    let iceVx = 0;
    let iceVz = 0;
    let cinemaTimer = 0;
    let cinemaReturnPos: [number, number, number] | null = null;
    let cinemaReturnYaw = Math.PI * 0.5;

    // Trukhaniv Fishing & Bicycle state
    let fishingTimer = 0;
    let fishCaughtCount = 0;
    let isRidingBike = false;
    let rodeIslandBike = false;

    // Holding hands, Swings, Snow Tubing Slide, Snowball Shooting Gallery & Waterfront Race
    let holdingHands = false;
    let activeSwingIndex: number | null = null;
    let swingReturnPos: [number, number, number] | null = null;
    let slideTimer = 0;
    let snowballScore = 0;
    let snowballCooldown = 0;
    let raceActive = false;
    let raceCheckpoint = 0;
    let raceElapsedSec = 0;
    const RACE_GATES_Z = [-20, 40, 100, 160, 220, 280];
    let visitedFair = false;
    let visitedShip = false;

    // New Interactive Rides, Bench Sit, Delivery, Photo Mode & Quests
    let isRidingShip = false;
    let shipReturnPos: [number, number, number] | null = null;
    let isRidingSnowmobile = false;
    let ridingBusIdx: number | null = null;
    let busReturnPos: [number, number, number] | null = null;
    let isRidingTram = false;
    let tramReturnPos: [number, number, number] | null = null;
    let sittingBenchSpot: { x: number; y: number; z: number; yaw: number } | null = null;
    let benchReturnPos: [number, number, number] | null = null;

    let deliveryActive = false;
    let deliveryLabel: string | null = null;
    let deliveryDropoff: [number, number, number] = [13.5, 0, 91.5];
    let deliveryReward = 180;
    let deliveryTimer = 0;

    let photoMode = false;
    let photoFilter: PhotoFilterId = 'clean';
    let photoFov = 52;

    let visitedMaidan = false;
    let rangBell = false;
    let climbedStAndrew = false;
    let boughtNastyaGift = false;
    let sailedCruise = false;
    let rodeSnowmobileFlag = false;
    let launchedFireworkFlag = false;
    let builtSnowmanFlag = false;
    let completedDeliveryFlag = false;
    let visitedConservatory = false;
    let triggeredStarShow = false;
    let starShowUiTimer = 0;

    const DELIVERY_TARGETS: { label: string; pos: [number, number, number]; reward: number }[] = [
      { label: 'УкрСиббанк · Андріївська, 2/12', pos: [13.5, 0, 91.5], reward: 180 },
      { label: 'Андріївський узвіз · Вернісаж', pos: [-41.0, 1.4, 62.5], reward: 220 },
      { label: 'Труханів острів · Павільйон', pos: [174.0, 0, 12.0], reward: 250 },
      { label: 'Гостинний двір · Контрактова', pos: [13.5, 0, 210.0], reward: 190 },
      { label: 'Кінотеатр «Жовтень»', pos: [-34.0, 0, 266.0], reward: 210 },
    ];
    let deliveryCursor = 0;

    // Extended Maidan, Trukhaniv, Upper Kyiv & Citywide states
    let hotelBalconyFloor: 1 | 5 = 1;
    let concertPlaying = false;
    let isDancing = false;
    let isRidingCarousel = false;
    let carouselReturnPos: [number, number, number] | null = null;
    let dartScore = 0;
    let dartCooldown = 0;
    let ziplineTimer = 0;
    let skiJumpTimer = 0;
    let isRidingSled = false;
    let sledReturnPos: [number, number, number] | null = null;
    let isRidingAirboat = false;
    let airboatYaw = 0;
    let airboatSpeed = 0;
    let hockeyGoals = 0;
    let mazeChestOpened = false;
    let nikitaOutfit: NikitaOutfitId = 'navy';
    let nastyaOutfit: NastyaOutfitId = 'cream';
    let wearingSunglasses = false;

    const TAXI_STOPS: { label: string; pos: [number, number] }[] = [
      { label: 'Майдан Незалежності', pos: [-4, -184] },
      { label: 'Контрактова площа', pos: [-2, 198] },
      { label: 'Річковий вокзал', pos: [27.5, -18] },
      { label: 'Автосалон «Поділ»', pos: [2, -76] },
      { label: 'Метро Поштова площа', pos: [2, 10] },
    ];
    let taxiActive = false;
    let taxiDestLabel: string | null = null;
    let taxiDestPos: [number, number] = [-4, -184];
    let taxiTimer = 0;
    let taxiReward = 220;
    let taxiCursor = 0;

    const _shipWorld = new THREE.Vector3(58, -0.5, -18);
    const _playerSitVec = new THREE.Vector3();
    const _nastyaSitVec = new THREE.Vector3();

    // Story Missions / Quests
    const quests = [
      {
        id: 'q_companion',
        title: 'Позови Настю и прокати по Подолу',
        reward: 250,
        completed: false,
        target: [14.8, 2.4] as [number, number],
      },
      {
        id: 'q_bank_shift',
        title: 'Отработай смену на 2 эт. УкрСиббанка',
        reward: 300,
        completed: false,
        target: [13.5, 105.5] as [number, number],
      },
      {
        id: 'q_metro',
        title: 'Проедь 10 сек. на поезде метро Почтовая — Контрактовая',
        reward: 200,
        completed: false,
        target: [6, 19.5] as [number, number],
      },
      {
        id: 'q_kiss_roof',
        title: 'Поднимись на лифте с Настей на 6 эт. и поцелуй',
        reward: 500,
        completed: false,
        target: [8.1, 111.5] as [number, number],
      },
      {
        id: 'q_museum',
        title: 'Посети Музей Киева и Зимнюю ковзанку',
        reward: 250,
        completed: false,
        target: [13.5, 266] as [number, number],
      },
      {
        id: 'q_trukhaniv_cinema',
        title: 'Посмотри фильм в «Жовтне» и перейди мост на Труханов остров',
        reward: 400,
        completed: false,
        target: [-37, 266] as [number, number],
      },
      {
        id: 'q_trukhaniv_fish_bike',
        title: 'Поймай рыбу на Трухановом острове и прокатись на велосипеде',
        reward: 350,
        completed: false,
        target: [148.5, 42] as [number, number],
      },
      {
        id: 'q_south_fair_port',
        title: 'Скатись с горки на Ярмарке и зайди на теплоход у Речвокзала',
        reward: 350,
        completed: false,
        target: [4.5, -14] as [number, number],
      },
      {
        id: 'q_hands_arch',
        title: 'Пройди за руки с Настей по Скляному мосту к Арке Свободы',
        reward: 450,
        completed: false,
        target: [-74.5, -42] as [number, number],
      },
      {
        id: 'q_maidan_heroes',
        title: 'Посети Майдан Незалежності и позвони в Дзвін Пам’яті',
        reward: 350,
        completed: false,
        target: [-8, -210] as [number, number],
      },
      {
        id: 'q_st_andrew',
        title: 'Поднимись к Андріївській церкві и подари Насте сувенир',
        reward: 400,
        completed: false,
        target: [-98, 67] as [number, number],
      },
      {
        id: 'q_ship_snowmobile',
        title: 'Отправься в круиз на «Каштане» и прокатись на снегоходе',
        reward: 350,
        completed: false,
        target: [56.5, -19.5] as [number, number],
      },
      {
        id: 'q_winter_life',
        title: 'Запусти салют, слепи снеговика или доставь заказ по Подолу',
        reward: 400,
        completed: false,
        target: [32.5, -6.5] as [number, number],
      },
      {
        id: 'q_city_gems',
        title: 'Побувай в Оранжереї на Майдані та запусти шоу в Планетарії',
        reward: 400,
        completed: false,
        target: [16, -226] as [number, number],
      },
      {
        id: 'q_trukhaniv_wild',
        title: 'Погладь хаскі, знайди скарб у лабіринті або забий шайбу',
        reward: 400,
        completed: false,
        target: [166, 34] as [number, number],
      },
      {
        id: 'q_maidan_fun',
        title: 'Запусти концерт на Майдані, карусель чи завітай у ТЦ «Глобус»',
        reward: 400,
        completed: false,
        target: [-28, -194.5] as [number, number],
      },
      {
        id: 'q_upper_kyiv',
        title: 'Пройди через Софійську площу до Золотих Воріт на Верхньому Києві',
        reward: 450,
        completed: false,
        target: [-172, 68] as [number, number],
      },
      {
        id: 'q_taxi_pro',
        title: 'Підвези пасажира на таксі або піднімись на балкон готелю «Україна»',
        reward: 350,
        completed: false,
        target: [-8, -235.8] as [number, number],
      },
    ];

    const completeQuest = (questId: string) => {
      const q = quests.find((item) => item.id === questId);
      if (!q || q.completed) return;
      q.completed = true;
      money += q.reward;
      kyivAudio.playPurchaseSound();
      lastConsumeMessage = `Миссия выполнена: «${q.title}» (+${q.reward} ₴)!`;
      consumeMsgTimer = 4.2;
    };

    const showToast = (msg: string, dur = 3.4) => {
      lastConsumeMessage = msg;
      consumeMsgTimer = dur;
    };

    _smoothCamPos.set(playerPos.x, playerPos.y + 1.7, playerPos.z);
    _smoothLookAt.set(
      playerPos.x - Math.sin(yaw) * 5,
      playerPos.y + 1.7 + pitch * 5,
      playerPos.z - Math.cos(yaw) * 5,
    );
    camera.position.copy(_smoothCamPos);
    camera.lookAt(_smoothLookAt);

    const keys: Record<string, boolean> = {};
    let pointerDown = false;
    let activePointerId: number | null = null;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      if (e.code === 'KeyE') {
        const zInfo = getZoneInfo(playerPos.x, playerPos.y, playerPos.z);
        const distToNastya = Math.hypot(
          playerPos.x - nastya.position.x,
          playerPos.z - nastya.position.z,
        );
        const nearTrain = landmarks.getNearMetroTrain(playerPos);

        if (cinemaTimer > 0) {
          actionsRef.current?.stopCinemaShow();
        } else if (fishingTimer > 0 || slideTimer > 0 || ziplineTimer > 0 || skiJumpTimer > 0) {
          return;
        } else if (isRidingCarousel) {
          actionsRef.current?.toggleCarousel();
        } else if (isRidingSled) {
          actionsRef.current?.toggleSled();
        } else if (isRidingAirboat) {
          actionsRef.current?.toggleAirboat();
        } else if (isRidingShip) {
          actionsRef.current?.toggleShipCruise();
        } else if (isRidingSnowmobile) {
          actionsRef.current?.toggleSnowmobile();
        } else if (ridingBusIdx !== null) {
          actionsRef.current?.toggleBus();
        } else if (isRidingTram) {
          actionsRef.current?.toggleTram();
        } else if (sittingBenchSpot !== null) {
          actionsRef.current?.toggleSitBench();
        } else if (isRidingBike) {
          actionsRef.current?.toggleRideBike();
        } else if (activeSwingIndex !== null) {
          actionsRef.current?.toggleSwing();
        } else if (isSkatingLoop) {
          actionsRef.current?.toggleSkateLoop();
        } else if (isRidingWheel) {
          actionsRef.current?.toggleRideWheel();
        } else if (isDrivingCar) {
          const nearStop = !taxiActive && TAXI_STOPS.some((s) => Math.hypot(car.position.x - s.pos[0], car.position.z - s.pos[1]) < 8.5);
          if (nearStop) {
            actionsRef.current?.toggleTaxiJob();
          } else if (landmarks.isNearRaceStart(playerPos) && !raceActive) {
            actionsRef.current?.startWaterfrontRace();
          } else {
            actionsRef.current?.toggleDriveCar();
          }
        } else if (isRidingFunicular) {
          actionsRef.current?.toggleRideFunicular();
        } else if (elevatorMoving || metroRideTimer > 0) {
          return;
        } else if (
          deliveryActive &&
          Math.hypot(playerPos.x - deliveryDropoff[0], playerPos.z - deliveryDropoff[2]) < 4.8 &&
          Math.abs(playerPos.y - deliveryDropoff[1]) < 2.2
        ) {
          actionsRef.current?.completeDelivery();
        } else if (landmarks.isNearBankElevator(playerPos)) {
          const nextFloor: 1 | 2 | 6 =
            playerPos.y < 2.0 ? 6 : Math.abs(playerPos.y - 4.6) < 2.0 ? 6 : 1;
          actionsRef.current?.selectBankElevatorFloor(nextFloor);
        } else if (nearTrain) {
          actionsRef.current?.rideMetroTrain(nearTrain === 'poshtova' ? 'kontraktova' : 'poshtova');
        } else if (landmarks.ext.isNearHotelLift(playerPos) && !fightActive) {
          actionsRef.current?.toggleHotelLift();
        } else if (landmarks.ext.isNearMaidanStage(playerPos) && !fightActive) {
          actionsRef.current?.toggleConcert();
        } else if (landmarks.ext.isNearFountainToggle(playerPos) && !fightActive) {
          actionsRef.current?.toggleFountain();
        } else if (landmarks.ext.isNearCarousel(playerPos) && !fightActive) {
          actionsRef.current?.toggleCarousel();
        } else if (landmarks.ext.isNearPhotoBooth(playerPos) && !fightActive) {
          actionsRef.current?.takeBoothPhoto();
        } else if (landmarks.ext.isNearDartBooth(playerPos) && !fightActive) {
          actionsRef.current?.throwDart();
        } else if (landmarks.ext.isNearZipline(playerPos) && !fightActive) {
          actionsRef.current?.startZipline();
        } else if (landmarks.ext.isNearSkiJump(playerPos) && !fightActive) {
          actionsRef.current?.startSkiJump();
        } else if (landmarks.ext.isNearSled(playerPos) && !fightActive) {
          actionsRef.current?.toggleSled();
        } else if (landmarks.ext.isNearHuskyPaddock(playerPos) && !fightActive) {
          actionsRef.current?.petHuskies();
        } else if (landmarks.ext.isNearAirboat(playerPos) && !fightActive) {
          actionsRef.current?.toggleAirboat();
        } else if (landmarks.ext.isNearDeerFeeder(playerPos) && !fightActive) {
          actionsRef.current?.feedDeer();
        } else if (landmarks.ext.isNearHockeyPuck(playerPos) && !fightActive) {
          actionsRef.current?.shootPuck();
        } else if (landmarks.ext.isNearMazeChest(playerPos) && !mazeChestOpened && !fightActive) {
          actionsRef.current?.openMazeChest();
        } else if (landmarks.isNearMemorialBell(playerPos) && !fightActive) {
          actionsRef.current?.ringMemorialBell();
        } else if (landmarks.isNearPlanetarium(playerPos) && !fightActive) {
          actionsRef.current?.triggerStarShow();
        } else if (landmarks.extras.isNearFireworks(playerPos) && !fightActive) {
          actionsRef.current?.launchFirework();
        } else if (landmarks.extras.getNearestSnowmanSpot(playerPos) !== null && !fightActive) {
          actionsRef.current?.buildSnowmanStep();
        } else if (landmarks.extras.isNearShipWheel(playerPos) && !fightActive) {
          actionsRef.current?.toggleShipCruise();
        } else if (landmarks.extras.isNearSnowmobile(playerPos) && !fightActive) {
          actionsRef.current?.toggleSnowmobile();
        } else if (landmarks.extras.getNearBusIndex(playerPos) !== null && !fightActive) {
          actionsRef.current?.toggleBus();
        } else if (landmarks.extras.isNearTram(playerPos) && !fightActive) {
          actionsRef.current?.toggleTram();
        } else if (landmarks.isNearCinemaScreen(playerPos) && !fightActive) {
          actionsRef.current?.startCinemaShow();
        } else if (landmarks.isInsideIceRink(playerPos) && !fightActive) {
          actionsRef.current?.toggleSkateLoop();
        } else if (landmarks.isNearFishingSpot(playerPos) && !fightActive) {
          actionsRef.current?.startFishing();
        } else if (landmarks.isNearBikeRack(playerPos) && !fightActive) {
          actionsRef.current?.toggleRideBike();
        } else if (landmarks.isNearCampfire(playerPos) && !fightActive) {
          actionsRef.current?.warmAtCampfire();
        } else if (landmarks.isNearHotTub(playerPos) && !fightActive) {
          actionsRef.current?.useHotTub();
        } else if (landmarks.getNearestSwingIndex(playerPos) !== null && !fightActive) {
          actionsRef.current?.toggleSwing();
        } else if (landmarks.isNearWorkout(playerPos) && !fightActive) {
          actionsRef.current?.doIslandWorkout();
        } else if (landmarks.isNearSnowSlide(playerPos) && !fightActive) {
          actionsRef.current?.startSnowSlide();
        } else if (landmarks.isNearSnowballBooth(playerPos) && !fightActive) {
          actionsRef.current?.throwSnowball();
        } else if (landmarks.isNearRaceStart(playerPos) && !raceActive && !fightActive) {
          actionsRef.current?.startWaterfrontRace();
        } else if (
          zInfo.onBankRooftop &&
          nastya.isFollowing() &&
          distToNastya < 4.5 &&
          !fightActive
        ) {
          actionsRef.current?.kissNastya();
        } else if (landmarks.extras.getNearestBench(playerPos) !== null && !fightActive) {
          actionsRef.current?.toggleSitBench();
        } else {
          const distToWheel = Math.hypot(
            playerPos.x - landmarks.wheelBoardingPos.x,
            playerPos.z - landmarks.wheelBoardingPos.z,
          );
          const distToCar = Math.hypot(
            playerPos.x - car.position.x,
            playerPos.z - car.position.z,
          );
          const nearFunicular = funicular.getNearestCarAtStation(
            playerPos.x,
            playerPos.y,
            playerPos.z,
          );
          if (distToNastya < 4.5 && Math.abs(playerPos.y - nastya.position.y) < 2 && !fightActive) {
            actionsRef.current?.interactWithNastya();
          } else if (distToWheel < 7.2 && playerPos.y < 2) {
            actionsRef.current?.toggleRideWheel();
          } else if (nearFunicular !== null) {
            actionsRef.current?.toggleRideFunicular();
          } else if (distToCar < 5.2 && playerPos.y < 2) {
            actionsRef.current?.toggleDriveCar();
          }
        }
      } else if (e.code === 'KeyP') {
        actionsRef.current?.togglePhotoMode();
      } else if (e.code === 'KeyT') {
        actionsRef.current?.toggleHoldHands();
      } else if (e.code === 'KeyK') {
        actionsRef.current?.kissNastya();
      } else if (e.code === 'KeyG') {
        actionsRef.current?.toggleFollowNastya();
      } else if (e.code === 'KeyF') {
        if (fightActive) {
          actionsRef.current?.punchNastya();
        } else {
          const distToNastya = Math.hypot(
            playerPos.x - nastya.position.x,
            playerPos.z - nastya.position.z,
          );
          if (
            distToNastya < 4.5 &&
            Math.abs(playerPos.y - nastya.position.y) < 2 &&
            !isDrivingCar &&
            !isRidingFunicular &&
            !isRidingWheel &&
            !isRidingBike &&
            !isRidingSnowmobile
          ) {
            actionsRef.current?.startFightWithNastya();
          }
        }
      } else if (e.code === 'KeyR') {
        if (isDrivingCar) actionsRef.current?.cycleCarRadio();
        else if (isRidingBike) actionsRef.current?.ringBikeBell();
      } else if (e.code === 'KeyL' && isDrivingCar) {
        actionsRef.current?.cycleHeadlights();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      pointerDown = true;
      activePointerId = e.pointerId;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };
    const handlePointerMove = (e: PointerEvent) => {
      if (!pointerDown || e.pointerId !== activePointerId) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      if (isDrivingCar) {
        driveCamOrbit -= dx * 0.0045;
      } else {
        yaw -= dx * 0.0045;
      }
      pitch = THREE.MathUtils.clamp(pitch - dy * 0.0038, -0.75, 0.78);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerId === activePointerId) {
        pointerDown = false;
        activePointerId = null;
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      emitErrorHud();
    };

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('resize', handleResize);
    canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    canvas.addEventListener('webglcontextlost', handleContextLost);

    actionsRef.current = {
      teleportTo: (id: LocationId) => {
        const target = LANDMARKS.find((l) => l.id === id);
        if (!target) return;
        isRidingFunicular = false;
        isDrivingCar = false;
        radioStationIdx = 0;
        kyivAudio.stopCarRadio();
        kyivAudio.stopCinemaShow();
        isRidingWheel = false;
        isSkatingLoop = false;
        isRidingBike = false;
        activeSwingIndex = null;
        swingReturnPos = null;
        landmarks.setActiveSwingIndex(null, false);
        isRidingShip = false;
        shipReturnPos = null;
        isRidingSnowmobile = false;
        ridingBusIdx = null;
        busReturnPos = null;
        isRidingTram = false;
        tramReturnPos = null;
        sittingBenchSpot = null;
        benchReturnPos = null;
        isDancing = false;
        isRidingCarousel = false;
        carouselReturnPos = null;
        ziplineTimer = 0;
        skiJumpTimer = 0;
        landmarks.ext.setZiplineProgress(false, 0);
        isRidingSled = false;
        sledReturnPos = null;
        isRidingAirboat = false;
        holdingHands = false;
        slideTimer = 0;
        fishingTimer = 0;
        iceVx = 0;
        iceVz = 0;
        cinemaTimer = 0;
        cinemaReturnPos = null;
        fightActive = false;
        elevatorMoving = false;
        metroRideTimer = 0;
        metroRideTo = null;
        metroDestLabel = null;
        landmarks.setMetroRideVisuals(false, 0);
        landmarks.setMetroTrainOffset(null, 0);
        nastya.stopFight();
        playerPos.set(target.position[0], target.position[1], target.position[2]);
        yaw = target.yaw;
        pitch = -0.04;
        if (id === 'bank_rooftop') {
          elevatorCurrentFloor = 6;
          elevatorY = 27.6;
          elevatorTargetY = 27.6;
        } else if (id === 'ukrsibbank') {
          elevatorCurrentFloor = 1;
          elevatorY = 0;
          elevatorTargetY = 0;
        }
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(
            target.position[0] + 1.15,
            target.position[1],
            target.position[2] + 0.4,
          );
        }
      },
      toggleRideFunicular: () => {
        if (isDrivingCar || isRidingWheel || metroRideTimer > 0) return;
        if (isRidingFunicular) {
          if (funicular.phase === 'at_lower') {
            isRidingFunicular = false;
            playerPos.set(-10.2, 0, -4);
            yaw = -Math.PI * 0.5;
            if (nastya.isFollowing()) {
              nastya.setPositionImmediate(-9.4, 0, -3.2);
            }
          } else if (funicular.phase === 'at_upper') {
            isRidingFunicular = false;
            playerPos.set(-79.5, 26, -4);
            yaw = Math.PI * 0.5;
            if (nastya.isFollowing()) {
              nastya.setPositionImmediate(-80.2, 26, -3.2);
            }
          }
        } else {
          const nearbyCar = funicular.getNearestCarAtStation(
            playerPos.x,
            playerPos.y,
            playerPos.z,
          );
          if (nearbyCar !== null) {
            isRidingFunicular = true;
            ridingCarIndex = nearbyCar;
            yaw = Math.PI;
            pitch = -0.05;
            if (nastya.isFollowing()) completeQuest('q_companion');
            setTimeout(() => {
              if (funicular.triggerDeparture()) {
                kyivAudio.playFunicularBell();
              }
            }, 600);
          }
        }
      },
      triggerFunicularRun: () => {
        if (funicular.triggerDeparture()) {
          kyivAudio.playFunicularBell();
        }
      },
      toggleDriveCar: () => {
        if (isRidingFunicular || isRidingWheel || metroRideTimer > 0) return;
        if (isDrivingCar) {
          isDrivingCar = false;
          radioStationIdx = 0;
          kyivAudio.stopCarRadio();
          const lx = -Math.cos(car.heading) * 2.1;
          const lz = Math.sin(car.heading) * 2.1;
          const stepOut = resolvePlayerCollisions(
            car.position.x + lx,
            car.position.z + lz,
            0,
            landmarks.colliders,
            0.55,
            true,
          );
          playerPos.set(stepOut.x, 0, stepOut.z);
          yaw = car.heading;
          pitch = -0.03;
          driveCamOrbit = 0;
          if (nastya.isFollowing()) {
            const rx = Math.cos(car.heading) * 2.0;
            const rz = -Math.sin(car.heading) * 2.0;
            const nOut = resolvePlayerCollisions(
              car.position.x + rx,
              car.position.z + rz,
              0,
              landmarks.colliders,
              0.5,
              true,
            );
            nastya.setPositionImmediate(nOut.x, 0, nOut.z);
          }
        } else {
          isDrivingCar = true;
          holdingHands = false;
          fightActive = false;
          nastya.stopFight();
          driveCamOrbit = 0;
          pitch = -0.14;
          radioStationIdx = 1;
          kyivAudio.setCarRadioStation(1);
          if (nastya.isFollowing()) completeQuest('q_companion');
        }
      },
      cycleCarRadio: () => {
        if (!isDrivingCar) return;
        radioStationIdx = (radioStationIdx + 1) % RADIO_STATIONS.length;
        kyivAudio.setCarRadioStation(radioStationIdx);
      },
      cycleHeadlights: () => {
        if (!isDrivingCar) return;
        const mode = car.cycleHeadlights();
        kyivAudio.playHeadlightClick();
        showToast(
          mode === 0 ? 'Фары выключены' : mode === 1 ? 'Ближний свет включён' : 'Дальний свет включён!',
          2.0,
        );
      },
      refuelCar: () => {
        if (!landmarks.isNearGasStation(playerPos)) return;
        const cost = 80;
        if (money < cost) {
          showToast(`Не хватает гривен (${money} ₴). Зайдите в УкрСиббанк!`);
          return;
        }
        money -= cost;
        car.refuelFull();
        kyivAudio.playPurchaseSound();
        showToast(`Бак заправлен до 100%! (-${cost} ₴)`);
      },
      paintCar: (paintId: string) => {
        if (!landmarks.isNearGasStation(playerPos)) return;
        const paint = CAR_PAINTS.find((p) => p.id === paintId);
        if (!paint) return;
        const cost = 100;
        if (money < cost) {
          showToast(`Для покраски нужно ${cost} ₴!`);
          return;
        }
        money -= cost;
        car.setPaintColor(paint.id, paint.hex);
        kyivAudio.playPurchaseSound();
        showToast(`Машина перекрашена: ${paint.label} (-${cost} ₴)`);
      },
      setCarTuning: (next: CarTuningState) => {
        if (!landmarks.isNearGasStation(playerPos)) return;
        const cost = 60;
        if (money < cost) {
          showToast(`Тюнинг на СТО «Поділ» стоит ${cost} ₴!`);
          return;
        }
        money -= cost;
        car.setTuning(next);
        kyivAudio.playPurchaseSound();
        showToast(`Тюнинг установлен на СТО «Поділ»! (-${cost} ₴)`);
      },
      toggleRideWheel: () => {
        if (isDrivingCar || isRidingFunicular || metroRideTimer > 0) return;
        if (isRidingWheel) {
          isRidingWheel = false;
          playerPos.copy(landmarks.wheelBoardingPos);
          yaw = Math.PI;
          pitch = -0.05;
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(
              landmarks.wheelBoardingPos.x + 1.1,
              0,
              landmarks.wheelBoardingPos.z,
            );
          }
        } else {
          const distToWheel = Math.hypot(
            playerPos.x - landmarks.wheelBoardingPos.x,
            playerPos.z - landmarks.wheelBoardingPos.z,
          );
          if (distToWheel < 7.5 && playerPos.y < 2) {
            isRidingWheel = true;
            ridingGondolaIndex = landmarks.getLowestGondolaIndex();
            yaw = Math.PI * 0.85;
            pitch = -0.08;
            if (nastya.isFollowing()) completeQuest('q_companion');
          }
        }
      },
      rideMetroTrain: (dest?: MetroStationId) => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          elevatorMoving ||
          metroRideTimer > 0
        ) {
          return;
        }
        const station = landmarks.getNearMetroTrain(playerPos);
        if (!station) return;
        let resolvedDest: MetroStationId =
          station === 'poshtova' ? (dest === 'maidan' ? 'maidan' : 'kontraktova') : 'poshtova';
        if (resolvedDest === station) resolvedDest = 'poshtova';
        metroRideTo = resolvedDest;
        metroDestLabel =
          resolvedDest === 'kontraktova'
            ? 'Контрактовая площадь'
            : resolvedDest === 'maidan'
              ? 'Майдан Незалежності'
              : 'Почтовая площадь';
        metroRideTimer = 10.0;
        playerPos.set(0.4, -24, 0.25);
        yaw = 0;
        pitch = -0.02;
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(-0.85, -24, -0.65);
        }
        landmarks.setMetroRideVisuals(true, 0);
        kyivAudio.playMetroRideSound();
        showToast(`Осторожно, двери закрываются! Следующая станция: «${metroDestLabel}»`, 3.6);
      },
      selectBankElevatorFloor: (floor: 1 | 2 | 6) => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          metroRideTimer > 0 ||
          elevatorMoving ||
          fightActive
        ) {
          return;
        }
        if (!landmarks.isNearBankElevator(playerPos)) return;
        const targetY = floor === 1 ? 0 : floor === 2 ? 4.6 : 27.6;
        if (Math.abs(playerPos.y - targetY) < 1.2) {
          showToast(`Вы уже на ${floor} этаже!`);
          return;
        }
        elevatorCurrentFloor = floor;
        elevatorY = playerPos.y > 16 ? 27.6 : playerPos.y > 3.2 ? 4.6 : 0;
        elevatorTargetY = targetY;
        elevatorMoving = true;
        playerPos.set(8.1, elevatorY, 111.5);
        yaw = 0;
        pitch = -0.04;
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(8.7, elevatorY, 111.75);
        }
        kyivAudio.playElevatorChime(false);
        showToast(
          floor === 6
            ? 'Панорамный лифт: подъём на 6 этаж (Смотровая)...'
            : `Панорамный лифт: едем на ${floor} этаж...`,
          3.2,
        );
      },
      interactWithNastya: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || metroRideTimer > 0) return;
        fightActive = false;
        nastya.stopFight();
        const dx = nastya.position.x - playerPos.x;
        const dz = nastya.position.z - playerPos.z;
        yaw = Math.atan2(-dx, -dz);
        pitch = -0.02;
        _heartOrigin.set(
          (playerPos.x + nastya.position.x) * 0.5,
          playerPos.y + 0.3,
          (playerPos.z + nastya.position.z) * 0.5,
        );
        hearts.spawnBurst(_heartOrigin);
        romanceTimer = 14.0;
        kyivAudio.playRomanticSong();
      },
      toggleFollowNastya: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        if (nastya.isFollowing()) {
          nastya.setFollowing(false);
          holdingHands = false;
          showToast('Настя осталась гулять здесь.');
        } else {
          const dist = Math.hypot(
            playerPos.x - nastya.position.x,
            playerPos.z - nastya.position.z,
          );
          if (dist < 6.5 && Math.abs(playerPos.y - nastya.position.y) < 2.2) {
            nastya.setFollowing(true);
            kyivAudio.playPurchaseSound();
            showToast('Настя идёт с вами! Можно взять её за руку (T) или пойти на крышу.');
          }
        }
      },
      kissNastya: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        const zInfo = getZoneInfo(playerPos.x, playerPos.y, playerPos.z);
        if (!zInfo.onBankRooftop || !nastya.isFollowing()) return;
        const dist = Math.hypot(
          playerPos.x - nastya.position.x,
          playerPos.z - nastya.position.z,
        );
        if (dist > 5.5) return;

        // Place Nastya right in front of Nikita facing each other affectionately
        const fx = -Math.sin(yaw);
        const fz = -Math.cos(yaw);
        const targetNx = THREE.MathUtils.clamp(playerPos.x + fx * 0.72, 6.8, 20.2);
        const targetNz = THREE.MathUtils.clamp(playerPos.z + fz * 0.72, 97.2, 113.5);
        nastya.setPositionImmediate(targetNx, playerPos.y, targetNz);
        const dx = targetNx - playerPos.x;
        const dz = targetNz - playerPos.z;
        yaw = Math.atan2(-dx, -dz);
        pitch = -0.02;

        avatar.triggerKiss();
        nastya.triggerKiss();
        kissTimer = 4.5;
        romanceTimer = 12.0;
        _heartOrigin.set(
          (playerPos.x + targetNx) * 0.5,
          playerPos.y + 0.5,
          (playerPos.z + targetNz) * 0.5,
        );
        hearts.spawnBurst(_heartOrigin);
        kyivAudio.playRomanticSong();
        completeQuest('q_kiss_roof');
        showToast('Поцелуй на смотровой крыше УкрСиббанка с видом на зимний Подол!', 4.8);
      },
      dismissRomance: () => {
        romanceTimer = 0;
        kissTimer = 0;
        kyivAudio.stopRomanticSong();
      },
      startFightWithNastya: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel) return;
        holdingHands = false;
        romanceTimer = 0;
        kissTimer = 0;
        kyivAudio.stopRomanticSong();
        fightActive = true;
        nikitaHp = 100;
        fightOutcome = 'ongoing';
        fightResetTimer = 0;
        nastya.startFight();
        const dx = nastya.position.x - playerPos.x;
        const dz = nastya.position.z - playerPos.z;
        yaw = Math.atan2(-dx, -dz);
      },
      punchNastya: () => {
        if (!fightActive || fightOutcome !== 'ongoing' || punchCooldown > 0) return;
        punchCooldown = 0.34;
        avatar.triggerPunch();
        const dx = nastya.position.x - playerPos.x;
        const dz = nastya.position.z - playerPos.z;
        const dist = Math.hypot(dx, dz);
        yaw = Math.atan2(-dx, -dz);

        if (dist < 3.1 && Math.abs(playerPos.y - nastya.position.y) < 1.5) {
          const dmg = 14 + Math.floor(Math.random() * 6);
          const ko = nastya.takeHit(playerPos, dmg, landmarks.colliders);
          kyivAudio.playPunchSound(true);
          _impactOrigin.set(
            (playerPos.x + nastya.position.x) * 0.5,
            playerPos.y + 0.15,
            (playerPos.z + nastya.position.z) * 0.5,
          );
          impacts.spawnBurst(_impactOrigin);
          if (ko) {
            fightOutcome = 'nikita_won';
            fightResetTimer = 4.2;
          }
        } else {
          kyivAudio.playPunchSound(false);
        }
      },
      stopFightWithNastya: () => {
        fightActive = false;
        nikitaHp = 100;
        fightOutcome = 'ongoing';
        fightResetTimer = 0;
        nastya.stopFight();
      },
      buyShopItem: (itemId: string) => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        const shop = landmarks.getNearbyShop(playerPos);
        if (!shop) return;
        const item = shop.items.find((it) => it.id === itemId);
        if (!item) return;

        if (item.price > 0 && money < item.price) {
          showToast(`Не хватает гривен (${money} ₴). Поднимитесь в офис УкрСиббанка!`);
          return;
        }

        money -= item.price;
        if (item.hpRestore > 0) {
          nikitaHp = Math.min(100, nikitaHp + item.hpRestore);
          hungerPct = Math.min(100, hungerPct + item.hpRestore);
        }
        if (item.kind === 'drink' || item.kind === 'food') {
          avatar.triggerConsume(item.kind);
          kyivAudio.playConsumeSound(item.kind);
          consumeAnimTimer = 2.6;
          consumingKind = item.kind;
          consumingLabel = item.name;
        } else {
          kyivAudio.playPurchaseSound();
        }

        if (item.id === 'bank_shift') {
          completeQuest('q_bank_shift');
          showToast(`Рабочая смена закрыта: +${Math.abs(item.price)} ₴! Баланс: ${money} ₴`);
        } else if (item.id === 'car_sedan' || item.id === 'car_sport' || item.id === 'car_suv') {
          const modelId =
            item.id === 'car_sport' ? 'sport' : item.id === 'car_suv' ? 'suv' : 'sedan';
          car.setCarModel(modelId);
          car.spawnAt(0.4, -76, Math.PI);
          showToast(`${item.name} подан к выходу из автосалона!`, 4.0);
        } else if (item.id === 'museum_tour') {
          visitedMuseum = true;
          if (visitedRink) completeQuest('q_museum');
          showToast('Экскурсия в Музее Киева пройдена! Загляните на Зимнюю ковзанку рядом.');
        } else if (item.id === 'cinema_ticket') {
          actionsRef.current?.startCinemaShow();
        } else if (item.id === 'skate_rental') {
          visitedRink = true;
          if (visitedMuseum) completeQuest('q_museum');
          playerPos.set(-11.2, 0, 266);
          yaw = Math.PI * 0.5;
          isSkatingLoop = true;
          skateAngle = 0;
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(-11.8, 0, 267);
          }
          showToast('Коньки надеты! Вы катаетесь на Зимней ковзанке!');
        } else if (item.kind === 'gift' && item.giftId) {
          nastya.setGift(item.giftId);
          boughtNastyaGift = true;
          hearts.spawnBurst(_heartOrigin.set(playerPos.x, playerPos.y + 0.5, playerPos.z));
          if (climbedStAndrew) completeQuest('q_st_andrew');
          showToast(`Подарок Насте вручён: ${item.name}! Она носит его с радостью!`, 4.0);
        } else if (item.kind === 'outfit') {
          if (item.outfitTarget === 'nikita' && item.outfitId) {
            nikitaOutfit = item.outfitId as NikitaOutfitId;
            avatar.setOutfit(nikitaOutfit, wearingSunglasses);
            showToast(`Никита переоделся: ${item.name}!`, 3.6);
          } else if (item.outfitTarget === 'nastya' && item.outfitId) {
            nastyaOutfit = item.outfitId as NastyaOutfitId;
            nastya.setOutfit(nastyaOutfit, wearingSunglasses);
            hearts.spawnBurst(_heartOrigin.set(nastya.position.x, nastya.position.y + 0.5, nastya.position.z));
            showToast(`Настя примерила новинку: ${item.name}!`, 3.8);
          } else {
            wearingSunglasses = !wearingSunglasses;
            avatar.setOutfit(nikitaOutfit, wearingSunglasses);
            nastya.setOutfit(nastyaOutfit, wearingSunglasses);
            showToast(wearingSunglasses ? 'Стильные зимние очки надеты!' : 'Зимние очки сняты.', 3.2);
          }
        } else if (item.kind === 'postcard') {
          hearts.spawnBurst(_heartOrigin.set(playerPos.x, playerPos.y + 0.6, playerPos.z));
          showToast('Открытка Насте с Главпочтамта на Майдане отправлена!', 4.0);
        } else if (item.kind === 'salary') {
          showToast(`УкрСиббанк: начислено +${Math.abs(item.price)} ₴! Баланс: ${money} ₴`);
        } else if (item.kind === 'ticket') {
          showToast(`Куплен ${item.name} — спускайтесь к поезду на платформу!`);
        } else if (item.kind === 'drink') {
          showToast(`Пьём: ${item.name} (+${item.hpRestore}% сытость)`);
        } else {
          showToast(`Едим: ${item.name} (+${item.hpRestore}% сытость)`);
        }
      },
      toggleSkateLoop: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || metroRideTimer > 0 || fightActive) {
          return;
        }
        if (isSkatingLoop) {
          isSkatingLoop = false;
          iceVx = 0;
          iceVz = 0;
          showToast('Вы сошли со свободного круга на льду.');
        } else if (landmarks.isInsideIceRink(playerPos)) {
          isSkatingLoop = true;
          skateAngle = Math.atan2(playerPos.z - 266, playerPos.x + 14.5);
          visitedRink = true;
          if (visitedMuseum) completeQuest('q_museum');
          showToast('Фигурное катание по кругу на Зимней ковзанке!');
        }
      },
      startCinemaShow: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || metroRideTimer > 0 || fightActive) {
          return;
        }
        cinemaReturnPos = [playerPos.x, playerPos.y, playerPos.z];
        cinemaReturnYaw = yaw;
        cinemaTimer = 8.0;
        isSkatingLoop = false;
        playerPos.set(-38.6, 0, 266);
        yaw = Math.PI * 0.5; // Face West toward screen at x = -42
        pitch = 0.06;
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(-38.6, 0, 264.8);
        }
        landmarks.setCinemaFrame(0);
        kyivAudio.playCinemaShow();
        watchedCinema = true;
        if (visitedTrukhaniv) completeQuest('q_trukhaniv_cinema');
        showToast('Сеанс начался: «Зимняя сказка на Подоле» в «Жовтне»!', 3.6);
      },
      stopCinemaShow: () => {
        if (cinemaTimer <= 0) return;
        cinemaTimer = 0;
        kyivAudio.stopCinemaShow();
        if (cinemaReturnPos) {
          playerPos.set(cinemaReturnPos[0], cinemaReturnPos[1], cinemaReturnPos[2]);
          yaw = cinemaReturnYaw;
          cinemaReturnPos = null;
        }
        pitch = -0.03;
        showToast('Сеанс завершён! Теперь прогуляйтесь через Пешеходный мост на Труханов остров.');
      },
      startFishing: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          metroRideTimer > 0 ||
          elevatorMoving ||
          cinemaTimer > 0 ||
          fightActive ||
          isRidingBike ||
          fishingTimer > 0
        ) {
          return;
        }
        if (!landmarks.isNearFishingSpot(playerPos)) return;
        fishingTimer = 4.2;
        yaw = Math.PI * 0.5;
        kyivAudio.playFishingCast();
        showToast('Закинули удочку у проруби! Ждём клёва...', 3.8);
      },
      toggleRideBike: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          metroRideTimer > 0 ||
          elevatorMoving ||
          cinemaTimer > 0 ||
          fightActive
        ) {
          return;
        }
        if (isRidingBike) {
          isRidingBike = false;
          showToast('Вы слезли с велосипеда.');
          return;
        }
        if (landmarks.isNearBikeRack(playerPos) || playerPos.x >= 147.8) {
          isRidingBike = true;
          fishingTimer = 0;
          isSkatingLoop = false;
          rodeIslandBike = true;
          kyivAudio.playBikeBell();
          if (fishCaughtCount > 0) completeQuest('q_trukhaniv_fish_bike');
          showToast('Велосипед напрокат! W/S — ехать, R — звонок, E — слезть.', 4.0);
        }
      },
      ringBikeBell: () => {
        if (!isRidingBike) return;
        kyivAudio.playBikeBell();
      },
      warmAtCampfire: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          fightActive ||
          !landmarks.isNearCampfire(playerPos)
        ) {
          return;
        }
        hungerPct = Math.min(100, hungerPct + 15);
        nikitaHp = Math.min(100, nikitaHp + 15);
        kyivAudio.playCampfireWarmth();
        showToast('Погрелись у костра на Трухановом острове! (+15% энергии)', 3.2);
      },
      doIslandWorkout: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          fightActive ||
          !landmarks.isNearWorkout(playerPos)
        ) {
          return;
        }
        nikitaHp = Math.min(100, nikitaHp + 20);
        hungerPct = Math.max(15, hungerPct - 3);
        kyivAudio.playPurchaseSound();
        showToast('Отличная разминка на турнике и брусьях! (+20 HP)', 3.0);
      },
      toggleHoldHands: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || isRidingBike) return;
        if (holdingHands) {
          holdingHands = false;
          showToast('Вы отпустили руку Насти.');
          return;
        }
        const dist = Math.hypot(
          playerPos.x - nastya.position.x,
          playerPos.z - nastya.position.z,
        );
        if (nastya.isFollowing() || (dist < 6.5 && Math.abs(playerPos.y - nastya.position.y) < 2.2)) {
          nastya.setFollowing(true);
          holdingHands = true;
          kyivAudio.playPurchaseSound();
          showToast('Вы идёте за руки с Настей! Отправьтесь на Ярмарку или Скляний міст.', 3.8);
        }
      },
      startSnowSlide: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          fightActive ||
          isRidingBike ||
          slideTimer > 0 ||
          !landmarks.isNearSnowSlide(playerPos)
        ) {
          return;
        }
        holdingHands = false;
        slideTimer = 2.4;
        playerPos.set(-14.5, 4.6, -13.5);
        yaw = 0;
        pitch = -0.18;
        kyivAudio.playSnowSlideWhoosh();
        visitedFair = true;
        if (visitedShip) completeQuest('q_south_fair_port');
        showToast('Ура! Скатываемся с тюбинг-горки на Ярмарке!');
      },
      throwSnowball: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          fightActive ||
          snowballCooldown > 0 ||
          !landmarks.isNearSnowballBooth(playerPos)
        ) {
          return;
        }
        snowballCooldown = 0.5;
        const dx = -9.3 - playerPos.x;
        const dz = -35 - playerPos.z;
        yaw = Math.atan2(-dx, -dz);
        const hit = landmarks.throwSnowball(playerPos, yaw);
        kyivAudio.playSnowballThrow(hit);
        if (hit) {
          snowballScore += 1;
          const prize = 60;
          money += prize;
          showToast(`Точное попадание в снежном тире! (+${prize} ₴ · Очки: ${snowballScore})`, 2.6);
        } else {
          showToast('Мимо! Попробуйте прицелиться прямо в мишени на стойке.', 2.0);
        }
      },
      startWaterfrontRace: () => {
        if (fightActive || !landmarks.isNearRaceStart(playerPos)) return;
        if (!isDrivingCar) {
          isDrivingCar = true;
          holdingHands = false;
          car.spawnAt(27.5, -66, Math.PI);
          driveCamOrbit = 0;
          pitch = -0.14;
          radioStationIdx = 1;
          kyivAudio.setCarRadioStation(1);
        }
        raceActive = true;
        raceCheckpoint = 0;
        raceElapsedSec = 0;
        landmarks.setActiveRaceCheckpoint(0);
        kyivAudio.playRaceBeep(false);
        showToast('Гонка по Набережной началась! Гоните через золотые ворота на север!', 4.2);
      },
      toggleSwing: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          metroRideTimer > 0 ||
          elevatorMoving ||
          fightActive
        ) {
          return;
        }
        if (activeSwingIndex !== null) {
          activeSwingIndex = null;
          landmarks.setActiveSwingIndex(null, false);
          if (swingReturnPos) {
            playerPos.set(swingReturnPos[0], swingReturnPos[1], swingReturnPos[2]);
            swingReturnPos = null;
          } else {
            playerPos.y = groundHeightAt(playerPos.x, playerPos.z, playerPos.y);
          }
          showToast('Вы слезли с качелей.');
          return;
        }
        const idx = landmarks.getNearestSwingIndex(playerPos);
        if (idx === null) return;
        swingReturnPos = [playerPos.x, 0, playerPos.z];
        activeSwingIndex = idx;
        isRidingBike = false;
        isSkatingLoop = false;
        holdingHands = false;
        landmarks.setActiveSwingIndex(idx, false);
        yaw = landmarks.getSwingRiderSpot(idx, _riderPos);
        pitch = -0.05;
        kyivAudio.playPurchaseSound();
        showToast('Качаемся на качелях! W/S — раскачаться сильнее, E — слезть.', 4.0);
      },
      useHotTub: () => {
        if (
          isDrivingCar ||
          isRidingFunicular ||
          isRidingWheel ||
          fightActive ||
          !landmarks.isNearHotTub(playerPos)
        ) {
          return;
        }
        hungerPct = Math.min(100, hungerPct + 30);
        nikitaHp = Math.min(100, nikitaHp + 35);
        kyivAudio.playCampfireWarmth();
        showToast('Согрелись в карпатском чане на Трухановом острове! (+35 HP, +30% энергии)', 3.8);
      },
      toggleShipCruise: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || metroRideTimer > 0) return;
        if (isRidingShip) {
          isRidingShip = false;
          if (shipReturnPos) {
            playerPos.set(shipReturnPos[0], shipReturnPos[1], shipReturnPos[2]);
            shipReturnPos = null;
          } else {
            playerPos.set(52.0, 0, -18.0);
          }
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.0, playerPos.y, playerPos.z + 0.5);
          }
          showToast('Вы сошли с прогулочного теплохода «Каштан».');
          return;
        }
        if (!landmarks.extras.isNearShipWheel(playerPos)) return;
        shipReturnPos = [52.0, 0, -18.0];
        isRidingShip = true;
        holdingHands = false;
        sailedCruise = true;
        landmarks.extras.startShipCruise();
        kyivAudio.playShipHorn();
        if (rodeSnowmobileFlag) completeQuest('q_ship_snowmobile');
        showToast('Отплываем! Речной круиз по Днепру на теплоходе «Каштан» (16 сек)!', 4.2);
      },
      toggleSnowmobile: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || metroRideTimer > 0) return;
        if (isRidingSnowmobile) {
          isRidingSnowmobile = false;
          const sm = landmarks.extras.getSnowmobileState();
          playerPos.set(sm.x - 1.4, sm.y, sm.z);
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(sm.x - 1.4, sm.y, sm.z + 0.9);
          }
          showToast('Вы слезли со снегохода.');
          return;
        }
        if (!landmarks.extras.isNearSnowmobile(playerPos)) return;
        isRidingSnowmobile = true;
        holdingHands = false;
        rodeSnowmobileFlag = true;
        kyivAudio.playPurchaseSound();
        if (sailedCruise) completeQuest('q_ship_snowmobile');
        showToast('За рулём снегохода! Гоните по льду Днепра (W/A/S/D), E — слезть.', 4.0);
      },
      toggleBus: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || metroRideTimer > 0) return;
        if (ridingBusIdx !== null) {
          const bIdx = ridingBusIdx;
          ridingBusIdx = null;
          landmarks.extras.getBusSeatPos(bIdx, _playerSitVec, _nastyaSitVec);
          playerPos.set(_playerSitVec.x - 2.2, 0, _playerSitVec.z);
          const resolved = resolvePlayerCollisions(playerPos.x, playerPos.z, 0, landmarks.colliders);
          playerPos.set(resolved.x, 0, resolved.z);
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.0, 0, playerPos.z + 0.5);
          }
          busReturnPos = null;
          showToast('Вы вышли из городского автобуса № 62.');
          return;
        }
        const bIdx = landmarks.extras.getNearBusIndex(playerPos);
        if (bIdx === null) return;
        busReturnPos = [playerPos.x, 0, playerPos.z];
        ridingBusIdx = bIdx;
        holdingHands = false;
        kyivAudio.playPurchaseSound();
        showToast('Вы сели в автобус № 62! Едем вдоль Набережной с остановками. E — выйти.', 4.0);
      },
      toggleTram: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || metroRideTimer > 0) return;
        if (isRidingTram) {
          isRidingTram = false;
          landmarks.extras.getTramSeatPos(_playerSitVec, _nastyaSitVec);
          const resolved = resolvePlayerCollisions(_playerSitVec.x - 2.2, _playerSitVec.z, 0, landmarks.colliders);
          playerPos.set(resolved.x, 0, resolved.z);
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.0, 0, playerPos.z + 0.5);
          }
          tramReturnPos = null;
          showToast('Вы вышли из новогоднего трамвая № 14.');
          return;
        }
        if (!landmarks.extras.isNearTram(playerPos)) return;
        tramReturnPos = [playerPos.x, 0, playerPos.z];
        isRidingTram = true;
        holdingHands = false;
        kyivAudio.playTramBell();
        showToast('Новогодний трамвай № 14! Поездка по Сагайдачного. E — выйти.', 4.0);
      },
      launchFirework: () => {
        if (isDrivingCar || fightActive) return;
        if (!landmarks.extras.launchFireworkAtNearest(playerPos)) return;
        kyivAudio.playFireworkSound();
        launchedFireworkFlag = true;
        if (builtSnowmanFlag || completedDeliveryFlag) completeQuest('q_winter_life');
        showToast('Ба-бах! Праздничный салют в зимнем небе Киева!', 3.2);
      },
      toggleSitBench: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive || metroRideTimer > 0) return;
        if (sittingBenchSpot !== null) {
          sittingBenchSpot = null;
          if (benchReturnPos) {
            playerPos.set(benchReturnPos[0], benchReturnPos[1], benchReturnPos[2]);
            benchReturnPos = null;
          }
          showToast('Вы встали со скамейки.');
          return;
        }
        const bench = landmarks.extras.getNearestBench(playerPos);
        if (!bench) return;
        benchReturnPos = [playerPos.x, playerPos.y, playerPos.z];
        sittingBenchSpot = bench;
        holdingHands = false;
        yaw = bench.yaw + Math.PI;
        kyivAudio.playPurchaseSound();
        showToast(nastya.isFollowing() ? 'Отдыхаете на скамейке вместе с Настей!' : 'Вы присели на скамейку. E — встать.', 3.2);
      },
      buildSnowmanStep: () => {
        if (isDrivingCar || fightActive) return;
        const idx = landmarks.extras.getNearestSnowmanSpot(playerPos);
        if (idx === null) return;
        const st = landmarks.extras.advanceSnowman(idx);
        kyivAudio.playSnowmanPat();
        if (st === 4) {
          money += 120;
          builtSnowmanFlag = true;
          kyivAudio.playPurchaseSound();
          if (launchedFireworkFlag || completedDeliveryFlag) completeQuest('q_winter_life');
          showToast('Снеговик готов с ведром, морковкой и шарфом! (+120 ₴)', 4.0);
        } else {
          showToast(`Лепим снеговика: этап ${st}/4! Нажмите E ещё раз.`, 2.4);
        }
      },
      ringMemorialBell: () => {
        if (isDrivingCar || fightActive || !landmarks.isNearMemorialBell(playerPos)) return;
        landmarks.ringMemorialBell();
        kyivAudio.playMemorialBell();
        rangBell = true;
        if (visitedMaidan) completeQuest('q_maidan_heroes');
        showToast('Прозвучал Дзвін Пам’яті на Алеї Героїв Небесної Сотні.', 4.0);
      },
      triggerStarShow: () => {
        if (isDrivingCar || fightActive || !landmarks.isNearPlanetarium(playerPos)) return;
        landmarks.triggerStarShow();
        starShowUiTimer = 12.0;
        kyivAudio.playStarShowChime();
        hungerPct = Math.min(100, hungerPct + 12);
        nikitaHp = Math.min(100, nikitaHp + 12);
        triggeredStarShow = true;
        if (visitedConservatory) completeQuest('q_city_gems');
        showToast('Зоряне шоу в Київському Планетарії! (+12% енергії)', 4.2);
      },
      acceptDelivery: () => {
        if (deliveryActive) return;
        const picked = DELIVERY_TARGETS[deliveryCursor % DELIVERY_TARGETS.length];
        deliveryCursor++;
        deliveryActive = true;
        deliveryLabel = picked.label;
        deliveryDropoff = picked.pos;
        deliveryReward = picked.reward;
        deliveryTimer = 75.0;
        kyivAudio.playPurchaseSound();
        showToast(`Заказ принят! Доставьте в «${picked.label}» за 75 сек (+${picked.reward} ₴).`, 4.2);
      },
      completeDelivery: () => {
        if (!deliveryActive) return;
        const dist = Math.hypot(playerPos.x - deliveryDropoff[0], playerPos.z - deliveryDropoff[2]);
        if (dist > 5.0) return;
        deliveryActive = false;
        deliveryTimer = 0;
        money += deliveryReward;
        completedDeliveryFlag = true;
        kyivAudio.playDeliveryComplete();
        if (launchedFireworkFlag || builtSnowmanFlag) completeQuest('q_winter_life');
        showToast(`Заказ доставлен в «${deliveryLabel}»! (+${deliveryReward} ₴)`, 4.2);
        deliveryLabel = null;
      },
      toggleHotelLift: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearHotelLift(playerPos)) return;
        const goingUp = playerPos.y < 10.0;
        hotelBalconyFloor = goingUp ? 5 : 1;
        const targetY = goingUp ? 14.5 : 4.2;
        playerPos.set(-8.0, targetY, goingUp ? -233.2 : -234.6);
        yaw = goingUp ? Math.PI : 0;
        if (nastya.isFollowing()) {
          nastya.setPositionImmediate(-7.0, targetY, goingUp ? -233.2 : -234.6);
        }
        kyivAudio.playElevatorChime(true);
        if (goingUp) completeQuest('q_taxi_pro');
        showToast(goingUp ? 'Панорамный балкон отеля «Україна» (5 эт.)!' : 'Спустились на террасу отеля «Україна».', 3.6);
      },
      toggleConcert: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearMaidanStage(playerPos)) return;
        concertPlaying = !concertPlaying;
        landmarks.ext.setConcertActive(concertPlaying);
        if (concertPlaying) {
          kyivAudio.startConcertMusic();
          completeQuest('q_maidan_fun');
          showToast('Живой концерт на сцене Майдана! Вставайте танцевать с Настей!', 4.0);
        } else {
          isDancing = false;
          kyivAudio.stopConcertMusic();
          showToast('Концерт на сцене приостановлен.');
        }
      },
      toggleDance: () => {
        if (isDrivingCar || fightActive || isRidingBike) return;
        isDancing = !isDancing;
        if (isDancing) {
          holdingHands = false;
          showToast(nastya.isFollowing() ? 'Танцуем вместе с Настей под музыку Майдана!' : 'Зажигательный танец!', 3.2);
        } else {
          showToast('Танец завершён.');
        }
      },
      toggleFountain: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearFountainToggle(playerPos)) return;
        const mode = landmarks.ext.cycleFountainMode();
        kyivAudio.playFountainSwitch();
        showToast(`Подсветка фонтанов Майдана: «${mode}»!`, 2.8);
      },
      toggleCarousel: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        if (isRidingCarousel) {
          isRidingCarousel = false;
          if (carouselReturnPos) {
            playerPos.set(carouselReturnPos[0], carouselReturnPos[1], carouselReturnPos[2]);
            carouselReturnPos = null;
          } else {
            playerPos.set(-26.0, 0, -228.0);
          }
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.0, 0, playerPos.z + 0.5);
          }
          showToast('Вы сошли с праздничной карусели.');
          return;
        }
        if (!landmarks.ext.isNearCarousel(playerPos)) return;
        carouselReturnPos = [playerPos.x, playerPos.y, playerPos.z];
        isRidingCarousel = true;
        holdingHands = false;
        isDancing = false;
        kyivAudio.playPurchaseSound();
        completeQuest('q_maidan_fun');
        showToast('Праздничная карусель на Майдані! E — сойти.', 3.6);
      },
      takeBoothPhoto: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearPhotoBooth(playerPos)) return;
        landmarks.ext.triggerPhotoFlash();
        kyivAudio.playCameraShutter();
        hearts.spawnBurst(_heartOrigin.set(playerPos.x, playerPos.y + 0.5, playerPos.z));
        showToast('Вспышка! Полоска ретро-фото из фотобудки на Майдане готова!', 3.6);
      },
      throwDart: () => {
        if (isDrivingCar || fightActive || dartCooldown > 0 || !landmarks.ext.isNearDartBooth(playerPos)) return;
        dartCooldown = 0.45;
        const hit = landmarks.ext.throwDart();
        kyivAudio.playDartPop();
        if (hit) {
          dartScore += 1;
          money += 70;
          showToast(`Бах! Лопнул шарик в тире Майдана! (+70 ₴ · Счёт: ${dartScore})`, 2.6);
        } else {
          showToast('Шарики перезаряжаются — подождите секунду!', 1.8);
        }
      },
      startZipline: () => {
        if (isDrivingCar || fightActive || ziplineTimer > 0 || !landmarks.ext.isNearZipline(playerPos)) return;
        holdingHands = false;
        isDancing = false;
        ziplineTimer = 3.2;
        yaw = 0;
        kyivAudio.playSkiWhoosh();
        showToast('Полетели на зиплайне через Труханів острів!', 3.4);
      },
      startSkiJump: () => {
        if (isDrivingCar || fightActive || skiJumpTimer > 0 || !landmarks.ext.isNearSkiJump(playerPos)) return;
        holdingHands = false;
        isDancing = false;
        skiJumpTimer = 2.6;
        yaw = Math.PI * 0.5;
        kyivAudio.playSkiWhoosh();
        showToast('Прыжок со снежного трамплина!', 3.0);
      },
      petHuskies: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearHuskyPaddock(playerPos)) return;
        landmarks.ext.triggerHuskyPet();
        kyivAudio.playHuskyBark();
        hungerPct = Math.min(100, hungerPct + 10);
        nikitaHp = Math.min(100, nikitaHp + 10);
        completeQuest('q_trukhaniv_wild');
        showToast('Хаски радостно виляют хвостами! (+10% энергии)', 3.2);
      },
      toggleSled: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        if (isRidingSled) {
          isRidingSled = false;
          if (sledReturnPos) {
            playerPos.set(sledReturnPos[0], sledReturnPos[1], sledReturnPos[2]);
            sledReturnPos = null;
          } else {
            playerPos.set(170, 0, 34);
          }
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.0, 0, playerPos.z + 0.5);
          }
          showToast('Вы сошли с собачьей упряжки.');
          return;
        }
        if (!landmarks.ext.isNearSled(playerPos)) return;
        sledReturnPos = [playerPos.x, playerPos.y, playerPos.z];
        isRidingSled = true;
        holdingHands = false;
        kyivAudio.playHuskyBark();
        completeQuest('q_trukhaniv_wild');
        showToast('Мчимся в упряжке с хаски по Труханову парку! E — сойти.', 3.8);
      },
      toggleAirboat: () => {
        if (isDrivingCar || isRidingFunicular || isRidingWheel || fightActive) return;
        if (isRidingAirboat) {
          isRidingAirboat = false;
          airboatSpeed = 0;
          const ap = landmarks.ext.getAirboatPosition();
          playerPos.set(THREE.MathUtils.clamp(ap.x - 1.8, 39, 145), -2.14, ap.z);
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(playerPos.x + 1.0, -2.14, playerPos.z + 0.6);
          }
          showToast('Вы вышли из аэроглиссера на лёд Днепра.');
          return;
        }
        if (!landmarks.ext.isNearAirboat(playerPos)) return;
        isRidingAirboat = true;
        holdingHands = false;
        airboatSpeed = 0;
        kyivAudio.playShipHorn();
        showToast('За штурвалом аэроглиссера! Гоните по льду Днепра (W/A/S/D), E — выйти.', 4.0);
      },
      feedDeer: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearDeerFeeder(playerPos)) return;
        landmarks.ext.triggerDeerFeed();
        kyivAudio.playPurchaseSound();
        hungerPct = Math.min(100, hungerPct + 15);
        nikitaHp = Math.min(100, nikitaHp + 15);
        showToast('Покормили лесных оленей и белок на Трухановом! (+15% энергии)', 3.6);
      },
      shootPuck: () => {
        if (isDrivingCar || fightActive || !landmarks.ext.isNearHockeyPuck(playerPos)) return;
        landmarks.ext.shootHockeyPuck(playerPos, yaw);
        kyivAudio.playHockeySlapshot();
      },
      openMazeChest: () => {
        if (isDrivingCar || fightActive || mazeChestOpened || !landmarks.ext.isNearMazeChest(playerPos)) return;
        mazeChestOpened = true;
        landmarks.ext.openMazeChest();
        money += 200;
        kyivAudio.playChestOpen();
        completeQuest('q_trukhaniv_wild');
        showToast('Найден золотой сундук в Снежном лабиринте! (+200 ₴)', 4.2);
      },
      toggleTaxiJob: () => {
        if (!isDrivingCar || taxiActive) return;
        const here = TAXI_STOPS.find((s) => Math.hypot(car.position.x - s.pos[0], car.position.z - s.pos[1]) < 8.5);
        if (!here) return;
        taxiCursor = (taxiCursor + 1) % TAXI_STOPS.length;
        let dest = TAXI_STOPS[taxiCursor];
        if (dest.label === here.label) {
          taxiCursor = (taxiCursor + 1) % TAXI_STOPS.length;
          dest = TAXI_STOPS[taxiCursor];
        }
        taxiActive = true;
        taxiDestLabel = dest.label;
        taxiDestPos = dest.pos;
        taxiTimer = 65.0;
        taxiReward = 220;
        kyivAudio.playPurchaseSound();
        showToast(`Пассажир в авто! Довезите до «${dest.label}» за 65 сек (+${taxiReward} ₴).`, 4.2);
      },
      togglePhotoMode: () => {
        photoMode = !photoMode;
        showToast(photoMode ? 'Фоторежим (P) — выберите фильтр и нажмите «Снимок»!' : 'Фоторежим выключен.', 2.4);
      },
      setPhotoFilter: (filter: PhotoFilterId) => {
        photoFilter = filter;
      },
      setPhotoFov: (fov: number) => {
        photoFov = THREE.MathUtils.clamp(fov, 32, 88);
      },
      capturePostcard: () => {
        kyivAudio.playCameraShutter();
        renderer.render(scene, camera);
        const snap = document.createElement('canvas');
        snap.width = canvas.width;
        snap.height = canvas.height;
        const ctx = snap.getContext('2d');
        if (ctx) {
          ctx.filter =
            photoFilter === 'film'
              ? 'contrast(1.1) saturate(1.22)'
              : photoFilter === 'golden'
                ? 'sepia(0.24) saturate(1.35) brightness(1.06)'
                : photoFilter === 'vintage'
                  ? 'sepia(0.45) contrast(1.12) brightness(0.95)'
                  : 'none';
          ctx.drawImage(canvas, 0, 0);
          ctx.filter = 'none';
          ctx.fillStyle = 'rgba(11, 19, 34, 0.72)';
          ctx.fillRect(24, snap.height - 62, 340, 40);
          ctx.fillStyle = '#fde68a';
          ctx.font = 'bold 20px sans-serif';
          ctx.fillText('Зимний Киев · Поділ та Майдан', 38, snap.height - 35);
          const link = document.createElement('a');
          link.download = `kyiv-winter-${Date.now()}.png`;
          link.href = snap.toDataURL('image/png');
          link.click();
        }
        showToast('Открытка сохранена! Фото готово.', 3.0);
      },
    };

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let lastHudEmit = 0;
    let elapsedTotal = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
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

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      elapsedTotal += dt;
      if (punchCooldown > 0) punchCooldown = Math.max(0, punchCooldown - dt);
      if (kissTimer > 0) kissTimer = Math.max(0, kissTimer - dt);
      if (consumeMsgTimer > 0) {
        consumeMsgTimer = Math.max(0, consumeMsgTimer - dt);
        if (consumeMsgTimer === 0) lastConsumeMessage = null;
      }
      if (consumeAnimTimer > 0) {
        consumeAnimTimer = Math.max(0, consumeAnimTimer - dt);
        if (consumeAnimTimer === 0) {
          consumingKind = null;
          consumingLabel = null;
        }
      }
      hungerPct = Math.max(15, hungerPct - dt * 0.12);

      // 0A. UKRSIBBANK Glass Elevator Movement (1F <-> 2F <-> 6F)
      if (elevatorMoving) {
        const diff = elevatorTargetY - elevatorY;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 8.5);
        elevatorY += step;
        playerPos.set(8.1, elevatorY, 111.5);
        if (Math.abs(elevatorTargetY - elevatorY) < 0.04) {
          elevatorY = elevatorTargetY;
          elevatorMoving = false;
          kyivAudio.playElevatorChime(true);
          // Step cleanly onto the destination floor just south of the cabin door
          playerPos.set(8.1, elevatorY, 108.9);
          yaw = Math.PI;
          if (nastya.isFollowing()) {
            nastya.setPositionImmediate(9.1, elevatorY, 109.1);
          }
          showToast(`Прибыли на ${elevatorCurrentFloor} этаж!`);
        }
      }
      landmarks.setElevatorHeight(elevatorY, elevatorMoving);

      // 0B. 10-Second Underground Tunnel Metro Ride (3 Stations)
      if (metroRideTimer > 0 && metroRideTo) {
        metroRideTimer = Math.max(0, metroRideTimer - dt);
        const progress = 1 - metroRideTimer / 10.0;
        landmarks.setMetroRideVisuals(true, progress);

        if (metroRideTimer === 0) {
          const arrival = metroRideTo;
          metroRideTo = null;
          metroDestLabel = null;
          landmarks.setMetroRideVisuals(false, 0);
          if (arrival === 'kontraktova') {
            playerPos.set(6.5, -5.8, 165.5);
            yaw = 0;
            if (nastya.isFollowing()) {
              nastya.setPositionImmediate(5.4, -5.8, 165.5);
            }
            showToast('Станция «Контрактовая площадь»!');
          } else if (arrival === 'maidan') {
            playerPos.set(6.5, -5.8, -144.5);
            yaw = Math.PI;
            if (nastya.isFollowing()) {
              nastya.setPositionImmediate(5.4, -5.8, -144.5);
            }
            visitedMaidan = true;
            if (rangBell) completeQuest('q_maidan_heroes');
            showToast('Станция «Майдан Незалежності»!');
          } else {
            playerPos.set(6.5, -5.8, 36.5);
            yaw = Math.PI;
            if (nastya.isFollowing()) {
              nastya.setPositionImmediate(5.4, -5.8, 36.5);
            }
            showToast('Станция «Почтовая площадь»!');
          }
          completeQuest('q_metro');
        }
      }

      // 0B2. Delivery & Taxi Countdown + Beacon Sync
      if (deliveryActive) {
        deliveryTimer = Math.max(0, deliveryTimer - dt);
        destRing.position.set(deliveryDropoff[0], deliveryDropoff[1] + 0.08, deliveryDropoff[2]);
        destRingMat.color.setHex(0xfacc15);
        if (deliveryTimer === 0) {
          deliveryActive = false;
          deliveryLabel = null;
          showToast('Время доставки истекло! Возьмите новый заказ у кассы.', 3.4);
        }
      } else if (taxiActive) {
        taxiTimer = Math.max(0, taxiTimer - dt);
        destRing.position.set(taxiDestPos[0], 0.08, taxiDestPos[1]);
        destRingMat.color.setHex(0x38bdf8);
        if (Math.hypot(car.position.x - taxiDestPos[0], car.position.z - taxiDestPos[1]) < 8.0) {
          taxiActive = false;
          money += taxiReward;
          kyivAudio.playDeliveryComplete();
          completeQuest('q_taxi_pro');
          showToast(`Такси прибыло в «${taxiDestLabel}»! (+${taxiReward} ₴)`, 4.2);
          taxiDestLabel = null;
        } else if (taxiTimer === 0) {
          taxiActive = false;
          taxiDestLabel = null;
          showToast('Пассажир вышел — время поездки истекло.', 3.0);
        }
      } else {
        destRing.position.set(13.5, 0.06, 91.5);
        destRingMat.color.setHex(0x10b981);
      }

      // 0C. Cinema Screening Timer & Animated Movie Frames
      if (cinemaTimer > 0) {
        cinemaTimer = Math.max(0, cinemaTimer - dt);
        const frameIdx = Math.min(3, Math.floor(((8.0 - cinemaTimer) / 8.0) * 4));
        landmarks.setCinemaFrame(frameIdx);
        if (cinemaTimer === 0) {
          actionsRef.current?.stopCinemaShow();
        }
      }

      // 0D. Winter Fishing Countdown & Catch Reward
      if (fishingTimer > 0) {
        fishingTimer = Math.max(0, fishingTimer - dt);
        if (fishingTimer === 0) {
          const fishes = [
            { name: 'Днепровский окунь', prize: 65 },
            { name: 'Зимний судак', prize: 110 },
            { name: 'Крупный лещ', prize: 90 },
            { name: 'Трофейная щука', prize: 140 },
          ];
          const caught = fishes[Math.floor(Math.random() * fishes.length)];
          money += caught.prize;
          fishCaughtCount += 1;
          kyivAudio.playFishingCatch();
          if (rodeIslandBike) completeQuest('q_trukhaniv_fish_bike');
          showToast(`Клёв! Пойман ${caught.name}! (+${caught.prize} ₴)`, 4.0);
        }
      }

      if (snowballCooldown > 0) snowballCooldown = Math.max(0, snowballCooldown - dt);
      if (dartCooldown > 0) dartCooldown = Math.max(0, dartCooldown - dt);

      if (landmarks.ext.consumeGoalScored()) {
        hockeyGoals += 1;
        money += 80;
        kyivAudio.playPurchaseSound();
        completeQuest('q_trukhaniv_wild');
        showToast(`ГОООЛ! Шайба в воротах на Днепре! (+80 ₴ · Голів: ${hockeyGoals})`, 3.6);
      }

      // 0E. Snow Tubing Slide, Zipline & Ski Jump Trajectories
      if (slideTimer > 0) {
        slideTimer = Math.max(0, slideTimer - dt);
        const p = 1 - slideTimer / 2.4;
        const eased = p * p * (1.5 - 0.5 * p);
        playerPos.set(-14.5, THREE.MathUtils.lerp(4.65, 0.14, eased), THREE.MathUtils.lerp(-13.5, -31.0, eased));
        yaw = 0;
        if (slideTimer === 0) {
          playerPos.set(-14.5, 0, -31.6);
          showToast('Финиш на тюбинг-горке! Можно прокатиться ещё или зайти на Речной вокзал.');
        }
      }

      if (ziplineTimer > 0) {
        ziplineTimer = Math.max(0, ziplineTimer - dt);
        const p = 1 - ziplineTimer / 3.2;
        landmarks.ext.setZiplineProgress(true, p);
        playerPos.set(153, THREE.MathUtils.lerp(5.2, 0.2, p), THREE.MathUtils.lerp(86, 14, p));
        yaw = 0;
        if (ziplineTimer === 0) {
          landmarks.ext.setZiplineProgress(false, 0);
          playerPos.set(153, 0, 14);
          showToast('Приземление на зиплайне Труханова острова!', 3.2);
        }
      }

      if (skiJumpTimer > 0) {
        skiJumpTimer = Math.max(0, skiJumpTimer - dt);
        const p = 1 - skiJumpTimer / 2.6;
        const arc = Math.sin(p * Math.PI) * 1.9;
        playerPos.set(
          THREE.MathUtils.lerp(203.2, 179.0, p),
          7.5 * (1 - p) * (1 - p) + arc,
          96.0,
        );
        yaw = Math.PI * 0.5;
        if (skiJumpTimer === 0) {
          playerPos.set(179.0, 0, 96.0);
          showToast('Отличный прыжок со снежного трамплина!', 3.2);
        }
      }

      // 0F. Waterfront Sprint Race Checkpoints along Naberezhna (x = 27.5)
      if (raceActive) {
        raceElapsedSec += dt;
        const targetZ = RACE_GATES_Z[raceCheckpoint];
        if (Math.hypot(car.position.x - 27.5, car.position.z - targetZ) < 6.8) {
          raceCheckpoint += 1;
          if (raceCheckpoint >= RACE_GATES_Z.length) {
            raceActive = false;
            landmarks.setActiveRaceCheckpoint(null);
            const prize = 300;
            money += prize;
            kyivAudio.playRaceBeep(true);
            showToast(
              `Финиш на Контрактовой Набережной за ${raceElapsedSec.toFixed(1)} сек! (+${prize} ₴)`,
              4.8,
            );
          } else {
            landmarks.setActiveRaceCheckpoint(raceCheckpoint);
            kyivAudio.playRaceBeep(false);
            showToast(`Чекпоинт ${raceCheckpoint}/${RACE_GATES_Z.length}! Жмите на газ!`, 1.8);
          }
        }
      }

      // Check Museum + Ice Rink, Trukhaniv + Cinema, South Fair + Ship & Holding-Hands Glass Arch Quests
      if (!quests[4]?.completed && playerPos.y < 3) {
        if (playerPos.x > 6.5 && playerPos.x < 20.5 && playerPos.z > 256.5 && playerPos.z < 275.5) {
          visitedMuseum = true;
        }
        if (landmarks.isInsideIceRink(playerPos)) {
          visitedRink = true;
        }
        if (visitedMuseum && visitedRink) {
          completeQuest('q_museum');
        }
      }
      if (!quests[5]?.completed && playerPos.x >= 148.0 && playerPos.y < 3) {
        visitedTrukhaniv = true;
        if (watchedCinema) {
          completeQuest('q_trukhaniv_cinema');
        }
      }
      if (!quests[7]?.completed) {
        if (playerPos.x >= 52.4 && playerPos.x <= 63.4 && playerPos.z >= -28.0 && playerPos.z <= -8.0) {
          visitedShip = true;
          if (visitedFair) completeQuest('q_south_fair_port');
        }
      }
      if (!quests[8]?.completed) {
        if (
          playerPos.y >= 24.0 &&
          playerPos.z <= -62.0 &&
          holdingHands &&
          nastya.isFollowing()
        ) {
          completeQuest('q_hands_arch');
        }
      }
      if (!quests[9]?.completed) {
        if (playerPos.z <= -175.0 && playerPos.x >= -36.0 && playerPos.x <= 20.0 && playerPos.y > -2) {
          visitedMaidan = true;
          if (rangBell) completeQuest('q_maidan_heroes');
        }
      }
      if (starShowUiTimer > 0) {
        starShowUiTimer = Math.max(0, starShowUiTimer - dt);
      }
      if (!quests[10]?.completed) {
        if (playerPos.x <= -86.0 && playerPos.y >= 16.5 && playerPos.z >= 54.0 && playerPos.z <= 82.0) {
          climbedStAndrew = true;
          if (boughtNastyaGift) completeQuest('q_st_andrew');
        }
      }
      if (!quests[13]?.completed) {
        if (playerPos.x > 10.6 && playerPos.x < 21.4 && playerPos.z > -233.6 && playerPos.z < -218.4 && playerPos.y < 3.0) {
          visitedConservatory = true;
          if (triggeredStarShow) completeQuest('q_city_gems');
        }
      }
      if (!quests[15]?.completed) {
        if (playerPos.x >= -32.0 && playerPos.x <= -14.0 && playerPos.z >= -204.0 && playerPos.z <= -182.0 && playerPos.y < -2.0) {
          completeQuest('q_maidan_fun');
        }
      }
      if (!quests[16]?.completed) {
        if (playerPos.x <= -171.0 && playerPos.y >= 16.5 && playerPos.z >= 58.0 && playerPos.z <= 78.0) {
          completeQuest('q_upper_kyiv');
        }
      }
      if (!quests[17]?.completed) {
        if (playerPos.y >= 13.5 && playerPos.z <= -228.0) {
          completeQuest('q_taxi_pro');
        }
      }

      // 1. Funicular physics & sound
      const funEvents = funicular.update(dt);
      if (funEvents.departed || funEvents.arrived) {
        kyivAudio.playFunicularBell();
      }
      kyivAudio.updateFunicularHum(funicular.speedFactor, isRidingFunicular);

      // 2. Time-of-day atmosphere transitions & Sky Dome + Snapped Directional Shadow Frustum
      const isDay = timeOfDayRef.current === 'day';
      terrain.updateSky(isDay, dt);
      const targetSky = isDay ? _daySky : _duskSky;
      _currentSky.lerp(targetSky, 1 - Math.exp(-3.5 * dt));
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_currentSky);
        scene.fog.density = THREE.MathUtils.damp(
          scene.fog.density,
          isDay ? 0.0044 : 0.0052,
          3.5,
          dt,
        );
      }
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, isDay ? 1.45 : 0.95, 3.5, dt);
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, isDay ? 2.35 : 1.42, 3.5, dt);

      if (metroRideTimer <= 0 && playerPos.y > -2) {
        const snapX = Math.round(playerPos.x * 0.5) * 2;
        const snapZ = Math.round(playerPos.z * 0.5) * 2;
        keyLight.target.position.set(snapX, 0, snapZ);
        keyLight.target.updateMatrixWorld();
        keyLight.position.set(snapX + 70, 92, snapZ + 5);
      }

      // 3. Driving vs Funicular vs Ferris Wheel vs Metro Ride vs Walking
      let walkSpeed = 0;
      const joy = joystickRef.current;

      if (isDrivingCar) {
        let throttle = joy.pedalThrottle !== 0 ? joy.pedalThrottle : joy.y;
        let steer = -joy.x;
        if (keys['KeyW'] || keys['ArrowUp']) throttle += 1;
        if (keys['KeyS'] || keys['ArrowDown']) throttle -= 1;
        if (keys['KeyA'] || keys['ArrowLeft']) steer += 1;
        if (keys['KeyD'] || keys['ArrowRight']) steer -= 1;

        throttle = THREE.MathUtils.clamp(throttle, -1, 1);
        steer = THREE.MathUtils.clamp(steer, -1, 1);
        const handbrake = Boolean(keys['Space']);

        car.update(dt, throttle, steer, handbrake, landmarks.colliders);
        car.setCompanionVisible(nastya.isFollowing());
        playerPos.copy(car.position);
        avatar.group.visible = false;
        kyivAudio.updateCarEngine(true, Math.abs(car.speed));

        if (!pointerDown && Math.abs(car.speed) > 1.2) {
          driveCamOrbit = THREE.MathUtils.damp(driveCamOrbit, 0, 2.2, dt);
        }
      } else {
        car.setCompanionVisible(false);
        car.update(dt, 0, 0, true, landmarks.colliders);
        kyivAudio.updateCarEngine(false, 0);

        if (slideTimer > 0) {
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, true);
        } else if (ziplineTimer > 0 || skiJumpTimer > 0) {
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, false, false, false, false, false, true);
        } else if (isRidingCarousel) {
          yaw = landmarks.ext.getCarouselRiderSpot(elapsedTotal, _riderPos);
          playerPos.copy(_riderPos);
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, false, true);
        } else if (isRidingSled) {
          yaw = landmarks.ext.getSledRiderSpot(elapsedTotal, _riderPos);
          playerPos.copy(_riderPos);
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, false, false, true);
        } else if (isRidingAirboat) {
          let throttle = joy.y;
          let steer = -joy.x;
          if (keys['KeyW'] || keys['ArrowUp']) throttle += 1;
          if (keys['KeyS'] || keys['ArrowDown']) throttle -= 1;
          if (keys['KeyA'] || keys['ArrowLeft']) steer += 1;
          if (keys['KeyD'] || keys['ArrowRight']) steer -= 1;
          throttle = THREE.MathUtils.clamp(throttle, -1, 1);
          steer = THREE.MathUtils.clamp(steer, -1, 1);
          airboatSpeed = THREE.MathUtils.damp(airboatSpeed, throttle * 16.5, throttle !== 0 ? 4.2 : 2.2, dt);
          airboatYaw += steer * 2.1 * dt * (0.4 + Math.min(1, Math.abs(airboatSpeed) / 6));
          const ap = landmarks.ext.getAirboatPosition();
          const nx = THREE.MathUtils.clamp(ap.x - Math.sin(airboatYaw) * airboatSpeed * dt, 38.0, 145.5);
          const nz = THREE.MathUtils.clamp(ap.z - Math.cos(airboatYaw) * airboatSpeed * dt, -240.0, 248.0);
          landmarks.ext.setAirboatTransform(nx, nz, airboatYaw, airboatSpeed, dt);
          playerPos.set(nx, -2.14, nz);
          yaw = airboatYaw;
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.set(nx, -1.78, nz);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, false, false, true);
        } else if (isRidingShip) {
          if (!landmarks.extras.isSailingShip()) {
            isRidingShip = false;
            playerPos.set(52.0, 0, -18.0);
            if (nastya.isFollowing()) nastya.setPositionImmediate(53.0, 0, -17.5);
            showToast('Теплоход «Каштан» причалил обратно к Речвокзалу!');
          } else {
            yaw = landmarks.extras.getShipDeckSeatPos(_playerSitVec, _nastyaSitVec);
            playerPos.copy(_playerSitVec);
            avatar.group.visible = perspectiveRef.current === 'third';
            avatar.group.position.copy(playerPos);
            avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false);
          }
        } else if (isRidingSnowmobile) {
          let moveForward = joy.y;
          let moveStrafe = joy.x;
          if (keys['KeyW'] || keys['ArrowUp']) moveForward += 1;
          if (keys['KeyS'] || keys['ArrowDown']) moveForward -= 1;
          if (keys['KeyD'] || keys['ArrowRight']) moveStrafe += 1;
          if (keys['KeyA'] || keys['ArrowLeft']) moveStrafe -= 1;
          landmarks.extras.updateSnowmobile(dt, moveForward, moveStrafe, true);
          const sm = landmarks.extras.getSnowmobileState();
          playerPos.set(sm.x, sm.y + 0.12, sm.z);
          yaw = sm.yaw;
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, Math.abs(sm.speed), yaw, false, false, false, false, false, false, false, false, true);
        } else if (ridingBusIdx !== null) {
          yaw = landmarks.extras.getBusSeatPos(ridingBusIdx, _playerSitVec, _nastyaSitVec);
          playerPos.copy(_playerSitVec);
          avatar.group.visible = false;
        } else if (isRidingTram) {
          yaw = landmarks.extras.getTramSeatPos(_playerSitVec, _nastyaSitVec);
          playerPos.copy(_playerSitVec);
          avatar.group.visible = false;
        } else if (sittingBenchSpot !== null) {
          const b = sittingBenchSpot;
          const sitOffX = nastya.isFollowing() ? Math.cos(b.yaw) * 0.44 : 0;
          const sitOffZ = nastya.isFollowing() ? -Math.sin(b.yaw) * 0.44 : 0;
          playerPos.set(b.x + sitOffX + Math.sin(b.yaw) * 0.08, b.y + 0.04, b.z + sitOffZ + Math.cos(b.yaw) * 0.08);
          yaw = b.yaw + Math.PI;
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false, false, false, false, true);
        } else if (activeSwingIndex !== null) {
          const pumping = Boolean(
            keys['KeyW'] || keys['ArrowUp'] || keys['KeyS'] || keys['ArrowDown'] || Math.abs(joy.y) > 0.25,
          );
          landmarks.setActiveSwingIndex(activeSwingIndex, pumping);
          const riderYaw = landmarks.getSwingRiderSpot(activeSwingIndex, _riderPos);
          playerPos.set(_riderPos.x, Math.max(0.05, _riderPos.y - 0.14), _riderPos.z);
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, riderYaw, false, false, false, false, false, false, true);
        } else if (metroRideTimer > 0 || cinemaTimer > 0) {
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false);
        } else if (elevatorMoving) {
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, false, false);
        } else if (fishingTimer > 0) {
          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          avatar.updateWalkAnimation(dt, 0, yaw, false, false, true, false);
        } else if (isRidingFunicular) {
          funicular.getRiderStandPosition(ridingCarIndex, _riderPos);
          playerPos.copy(_riderPos);
          avatar.group.visible = false;
        } else if (isRidingWheel) {
          landmarks.getGondolaRiderPosition(ridingGondolaIndex, _riderPos);
          playerPos.copy(_riderPos);
          avatar.group.visible = false;
        } else if (isSkatingLoop) {
          if (!landmarks.isInsideIceRink(playerPos)) {
            isSkatingLoop = false;
          } else {
            skateAngle += dt * 0.72;
            const nx = -14.5 + Math.cos(skateAngle) * 3.4;
            const nz = 266 + Math.sin(skateAngle) * 7.2;
            const dx = -Math.sin(skateAngle) * 3.4 * 0.72;
            const dz = Math.cos(skateAngle) * 7.2 * 0.72;
            playerPos.set(nx, 0.04, nz);
            yaw = Math.atan2(-dx, -dz);
            walkSpeed = Math.hypot(dx, dz);
            kyivAudio.playIceSkateGlide();
            avatar.group.visible = perspectiveRef.current === 'third';
            avatar.group.position.copy(playerPos);
            avatar.updateWalkAnimation(dt, walkSpeed, yaw, false, true, false, false);
          }
        } else {
          landmarks.extras.updateSnowmobile(dt, 0, 0, false);
          let moveForward = joy.y;
          let moveStrafe = joy.x;
          if (keys['KeyW'] || keys['ArrowUp']) moveForward += 1;
          if (keys['KeyS'] || keys['ArrowDown']) moveForward -= 1;
          if (keys['KeyD'] || keys['ArrowRight']) moveStrafe += 1;
          if (keys['KeyA'] || keys['ArrowLeft']) moveStrafe -= 1;

          const len = Math.hypot(moveForward, moveStrafe);
          if (len > 1) {
            moveForward /= len;
            moveStrafe /= len;
          }

          const sprinting = Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || joy.sprint);
          const onIce = !isRidingBike && landmarks.isInsideIceRink(playerPos);
          const maxSpeed = isRidingBike
            ? sprinting
              ? 12.2
              : 9.2
            : onIce
              ? sprinting
                ? 9.4
                : 6.4
              : sprinting
                ? 8.2
                : 4.8;

          _forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
          _right.set(Math.cos(yaw), 0, -Math.sin(yaw));

          const targetVx = (_forward.x * moveForward + _right.x * moveStrafe) * maxSpeed;
          const targetVz = (_forward.z * moveForward + _right.z * moveStrafe) * maxSpeed;

          let vx = targetVx;
          let vz = targetVz;
          if (onIce) {
            // Smooth low-friction ice skating glide inertia!
            iceVx = THREE.MathUtils.damp(iceVx, targetVx, len > 0.1 ? 3.5 : 1.4, dt);
            iceVz = THREE.MathUtils.damp(iceVz, targetVz, len > 0.1 ? 3.5 : 1.4, dt);
            vx = iceVx;
            vz = iceVz;
          } else {
            iceVx = 0;
            iceVz = 0;
          }
          walkSpeed = Math.hypot(vx, vz);

          if (walkSpeed > 0.08) {
            const nextX = playerPos.x + vx * dt;
            const nextZ = playerPos.z + vz * dt;
            const resolved = resolvePlayerCollisions(
              nextX,
              nextZ,
              playerPos.y,
              landmarks.colliders,
            );
            playerPos.x = resolved.x;
            playerPos.z = resolved.z;
            if (isRidingBike) {
              // Quiet bike coasting sound handled on bell / mount
            } else if (onIce) kyivAudio.playIceSkateGlide();
            else kyivAudio.playFootstep(sprinting);
          }

          // Dynamic soft separation with Nastya so Nikita never clips through her
          if (Math.abs(playerPos.y - nastya.position.y) < 1.5 && kissTimer <= 0 && !holdingHands) {
            const ndx = playerPos.x - nastya.position.x;
            const ndz = playerPos.z - nastya.position.z;
            const nDist = Math.hypot(ndx, ndz);
            if (nDist > 0.001 && nDist < 0.78) {
              const push = (0.78 - nDist) * 0.55;
              playerPos.x += (ndx / nDist) * push;
              playerPos.z += (ndz / nDist) * push;
            }
          }

          const targetGroundY = groundHeightAt(playerPos.x, playerPos.z, playerPos.y);
          playerPos.y = THREE.MathUtils.damp(playerPos.y, targetGroundY, 14, dt);

          avatar.group.visible = perspectiveRef.current === 'third';
          avatar.group.position.copy(playerPos);
          const moveAngle = walkSpeed > 0.2 ? Math.atan2(-vx, -vz) : yaw;
          const activeHandHold =
            holdingHands &&
            nastya.isFollowing() &&
            !isRidingBike &&
            !onIce &&
            !fightActive &&
            slideTimer <= 0;
          avatar.updateWalkAnimation(
            dt,
            walkSpeed,
            moveAngle,
            fightActive,
            onIce,
            false,
            isRidingBike,
            activeHandHold,
            false,
            false,
            false,
            false,
            isDancing,
            false,
          );
        }
      }

      // 4. Nastya NPC (Companion Follow, Ride Along, Kiss, Romance & Fight AI)
      const distToNastya = Math.hypot(
        playerPos.x - nastya.position.x,
        playerPos.z - nastya.position.z,
      );
      if (fightActive && distToNastya > 20) {
        fightActive = false;
        nikitaHp = 100;
        fightOutcome = 'ongoing';
        nastya.stopFight();
      }

      let rideSpot: THREE.Vector3 | null = null;
      let benchSitData: { x: number; y: number; z: number; yaw: number } | null = null;
      if (nastya.isFollowing() && sittingBenchSpot !== null) {
        const b = sittingBenchSpot;
        benchSitData = {
          x: b.x - Math.cos(b.yaw) * 0.44 + Math.sin(b.yaw) * 0.08,
          y: b.y + 0.04,
          z: b.z + Math.sin(b.yaw) * 0.44 + Math.cos(b.yaw) * 0.08,
          yaw: b.yaw + Math.PI,
        };
      } else if (
        nastya.isFollowing() &&
        (isRidingFunicular ||
          isRidingWheel ||
          elevatorMoving ||
          metroRideTimer > 0 ||
          isSkatingLoop ||
          cinemaTimer > 0 ||
          activeSwingIndex !== null ||
          isRidingShip ||
          isRidingSnowmobile ||
          ridingBusIdx !== null ||
          isRidingTram)
      ) {
        _nastyaRidePos.copy(playerPos);
        if (metroRideTimer > 0) {
          _nastyaRidePos.set(-0.9, -24, -0.7);
        } else if (isRidingShip) {
          _nastyaRidePos.copy(_nastyaSitVec);
        } else if (isRidingSnowmobile) {
          _nastyaRidePos.set(
            playerPos.x + Math.sin(yaw) * 0.55,
            playerPos.y + 0.08,
            playerPos.z + Math.cos(yaw) * 0.55,
          );
        } else if (ridingBusIdx !== null || isRidingTram) {
          _nastyaRidePos.copy(_nastyaSitVec);
        } else if (activeSwingIndex !== null) {
          _nastyaRidePos.set(playerPos.x - 1.9, 0, playerPos.z - 1.3);
        } else if (cinemaTimer > 0) {
          _nastyaRidePos.set(-38.6, 0, 264.8);
        } else if (isSkatingLoop) {
          _nastyaRidePos.set(
            -14.5 + Math.cos(skateAngle - 0.35) * 4.2,
            0.04,
            266 + Math.sin(skateAngle - 0.35) * 8.1,
          );
        } else if (elevatorMoving) {
          _nastyaRidePos.set(8.7, elevatorY, 111.75);
        } else {
          _nastyaRidePos.x += isRidingWheel ? -0.35 : 0.45;
          _nastyaRidePos.z += isRidingWheel ? 0.25 : 0.35;
        }
        rideSpot = _nastyaRidePos;
      }

          rideSpot =
            isRidingCarousel || isRidingSled || isRidingAirboat
              ? _nastyaRidePos.set(playerPos.x + 0.85, playerPos.y, playerPos.z + 0.65)
              : rideSpot;

      nastya.update(
        dt,
        elapsedTotal,
        playerPos,
        distToNastya < 5.5 && Math.abs(playerPos.y - nastya.position.y) < 2,
        fightActive && fightOutcome === 'ongoing',
        landmarks.colliders,
        () => {
          if (!fightActive || fightOutcome !== 'ongoing') return;
          const dmg = 9 + Math.floor(Math.random() * 5);
          nikitaHp = Math.max(0, nikitaHp - dmg);
          avatar.triggerHitRecoil();
          kyivAudio.playPunchSound(true);
          _impactOrigin.set(
            (playerPos.x + nastya.position.x) * 0.5,
            playerPos.y + 0.15,
            (playerPos.z + nastya.position.z) * 0.5,
          );
          impacts.spawnBurst(_impactOrigin);
          if (nikitaHp <= 0) {
            fightOutcome = 'nastya_won';
            fightResetTimer = 3.8;
          }
        },
        {
          hiddenInCar: (isDrivingCar || ridingBusIdx !== null || isRidingTram) && nastya.isFollowing(),
          rideSpot,
          sittingBench: benchSitData,
          holdingHands:
            holdingHands &&
            nastya.isFollowing() &&
            !rideSpot &&
            !benchSitData &&
            !isRidingBike &&
            !isSkatingLoop &&
            slideTimer <= 0,
          playerYaw: yaw,
          isDancing,
        },
      );

      if (fightResetTimer > 0) {
        fightResetTimer -= dt;
        if (fightResetTimer <= 0) {
          fightActive = false;
          nikitaHp = 100;
          fightOutcome = 'ongoing';
          nastya.stopFight();
        }
      }

      if (romanceTimer > 0) {
        const prevTimer = romanceTimer;
        romanceTimer = Math.max(0, romanceTimer - dt);
        if (romanceTimer > 2 && Math.floor(prevTimer / 3.2) !== Math.floor(romanceTimer / 3.2)) {
          _heartOrigin.set(
            (playerPos.x + nastya.position.x) * 0.5,
            playerPos.y + 0.35,
            (playerPos.z + nastya.position.z) * 0.5,
          );
          hearts.spawnBurst(_heartOrigin);
        }
      }
      hearts.update(dt);
      impacts.update(dt);

      // 4b. Animated Landmarks & NPC Traffic / Pedestrians
      landmarks.updateAnimatedLandmarks(dt, playerPos, isDay);
      population.update(dt, playerPos, car.position);

      const zone = getZoneInfo(playerPos.x, playerPos.y, playerPos.z);
      if (isRidingBike && zone.inInterior) {
        isRidingBike = false;
      }

      // 5. Camera Choreography
      if (isDrivingCar) {
        const camYaw = car.heading + driveCamOrbit;
        const chaseDist = 7.4;
        const fx = -Math.sin(camYaw);
        const fz = -Math.cos(camYaw);
        _desiredCamPos.set(
          car.position.x - fx * chaseDist,
          car.position.y + 3.05 - Math.sin(pitch) * 2.5,
          car.position.z - fz * chaseDist,
        );
        _desiredLookAt.set(
          car.position.x + fx * 4.5,
          car.position.y + 1.25,
          car.position.z + fz * 4.5,
        );
      } else if (ridingBusIdx !== null || isRidingTram) {
        const chaseDist = 11.2;
        const fx = -Math.sin(yaw + driveCamOrbit);
        const fz = -Math.cos(yaw + driveCamOrbit);
        _desiredCamPos.set(
          playerPos.x - fx * chaseDist,
          3.95 - Math.sin(pitch) * 2.5,
          playerPos.z - fz * chaseDist,
        );
        _desiredLookAt.set(playerPos.x + fx * 4.0, 1.85, playerPos.z + fz * 4.0);
      } else {
        const lookDirX = -Math.sin(yaw) * Math.cos(pitch);
        const lookDirY = Math.sin(pitch);
        const lookDirZ = -Math.cos(yaw) * Math.cos(pitch);

        if (perspectiveRef.current === 'first' || isRidingFunicular || isRidingWheel) {
          const eyeY =
            playerPos.y + (isRidingWheel ? 1.05 : activeSwingIndex !== null || sittingBenchSpot !== null ? 1.18 : 1.65);
          _desiredCamPos.set(playerPos.x, eyeY, playerPos.z);
          _desiredLookAt.set(
            playerPos.x + lookDirX * 10,
            eyeY + lookDirY * 10,
            playerPos.z + lookDirZ * 10,
          );
        } else {
          const camDist =
            metroRideTimer > 0
              ? 2.15
              : elevatorMoving
                ? 2.4
                : isRidingShip
                  ? 8.5
                  : zone.inInterior
                    ? 2.55
                    : zone.onBankRooftop
                      ? 4.3
                      : 5.2;
          const camBaseHeight = metroRideTimer > 0 ? 1.68 : isRidingShip ? 3.4 : zone.inInterior ? 1.88 : 2.2;
          const rawCamX = playerPos.x - lookDirX * camDist;
          const rawCamZ = playerPos.z - lookDirZ * camDist;
          const camGround =
            metroRideTimer > 0 || elevatorMoving || isRidingShip
              ? playerPos.y - 0.5
              : groundHeightAt(rawCamX, rawCamZ, playerPos.y);
          const rawCamY = Math.max(
            camGround + 0.85,
            playerPos.y + camBaseHeight - lookDirY * camDist * 0.65,
          );
          _desiredCamPos.set(rawCamX, rawCamY, rawCamZ);
          _desiredLookAt.set(playerPos.x, playerPos.y + 1.45, playerPos.z);
        }
      }

      const camLambda = isRidingFunicular || isRidingWheel || ridingBusIdx !== null || isRidingTram ? 20 : isDrivingCar ? 10 : 14;
      _smoothCamPos.x = THREE.MathUtils.damp(_smoothCamPos.x, _desiredCamPos.x, camLambda, dt);
      _smoothCamPos.y = THREE.MathUtils.damp(_smoothCamPos.y, _desiredCamPos.y, camLambda, dt);
      _smoothCamPos.z = THREE.MathUtils.damp(_smoothCamPos.z, _desiredCamPos.z, camLambda, dt);

      _smoothLookAt.x = THREE.MathUtils.damp(_smoothLookAt.x, _desiredLookAt.x, camLambda, dt);
      _smoothLookAt.y = THREE.MathUtils.damp(_smoothLookAt.y, _desiredLookAt.y, camLambda, dt);
      _smoothLookAt.z = THREE.MathUtils.damp(_smoothLookAt.z, _desiredLookAt.z, camLambda, dt);

      camera.position.copy(_smoothCamPos);
      camera.lookAt(_smoothLookAt);

      const targetFov = photoMode ? photoFov : isDrivingCar ? 62 + Math.min(8, Math.abs(car.speed) * 0.45) : 62;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 8, dt);
        camera.updateProjectionMatrix();
      }

      // 6. Snowfall
      snowfall.update(dt, playerPos);

      // 7. Render
      renderer.render(scene, camera);

      // 8. Throttled HUD updates (125ms)
      const now = performance.now();
      if (now - lastHudEmit > 125) {
        lastHudEmit = now;
        const nearCar =
          isRidingFunicular || isDrivingCar || isRidingWheel || metroRideTimer > 0
            ? null
            : funicular.getNearestCarAtStation(playerPos.x, playerPos.y, playerPos.z);
        const distMetro = Math.hypot(playerPos.x - 6, playerPos.z - 9.5);
        const distAuto = Math.hypot(
          playerPos.x - car.position.x,
          playerPos.z - car.position.z,
        );
        const distWheel = Math.hypot(
          playerPos.x - landmarks.wheelBoardingPos.x,
          playerPos.z - landmarks.wheelBoardingPos.z,
        );
        const activeShop =
          !isDrivingCar && !isRidingFunicular && !isRidingWheel && !fightActive
            ? landmarks.getNearbyShop(playerPos)
            : null;
        const nearTrain =
          !isDrivingCar && !isRidingFunicular && !isRidingWheel && metroRideTimer <= 0
            ? landmarks.getNearMetroTrain(playerPos)
            : null;
        const nearNastyaNow =
          !isDrivingCar &&
          !isRidingFunicular &&
          !isRidingWheel &&
          distToNastya < 4.5 &&
          Math.abs(playerPos.y - nastya.position.y) < 2;
        const canKiss =
          zone.onBankRooftop &&
          nastya.isFollowing() &&
          nearNastyaNow &&
          !fightActive;

        const nextQuest = quests.find((q) => !q.completed);
        let activeQuestTarget: [number, number] | null = nextQuest ? nextQuest.target : null;
        if (nextQuest?.id === 'q_companion' && nastya.isFollowing()) {
          activeQuestTarget = [car.position.x, car.position.z];
        } else if (nextQuest?.id === 'q_trukhaniv_cinema' && watchedCinema) {
          activeQuestTarget = [182, 14];
        } else if (nextQuest?.id === 'q_trukhaniv_fish_bike' && fishCaughtCount > 0) {
          activeQuestTarget = [173.5, 8.2];
        } else if (nextQuest?.id === 'q_south_fair_port' && visitedFair) {
          activeQuestTarget = [57.0, -18];
        } else if (nextQuest?.id === 'q_hands_arch') {
          activeQuestTarget = holdingHands ? [-89, -86] : [nastya.position.x, nastya.position.z];
        } else if (nextQuest?.id === 'q_city_gems' && visitedConservatory) {
          activeQuestTarget = [-37, 219];
        }

        const nearBankElevator =
          !isDrivingCar &&
          !isRidingFunicular &&
          !isRidingWheel &&
          metroRideTimer <= 0 &&
          landmarks.isNearBankElevator(playerPos);

        const onIceRinkNow = !isDrivingCar && !isRidingBike && landmarks.isInsideIceRink(playerPos);
        const nearCinemaNow = !isDrivingCar && landmarks.isNearCinemaScreen(playerPos);
        const nearFishingNow = !isDrivingCar && !isRidingBike && landmarks.isNearFishingSpot(playerPos);
        const nearBikeRackNow = !isDrivingCar && landmarks.isNearBikeRack(playerPos);
        const nearCampfireNow = !isDrivingCar && landmarks.isNearCampfire(playerPos);
        const nearWorkoutNow = !isDrivingCar && !isRidingBike && landmarks.isNearWorkout(playerPos);
        const nearSwingNow =
          !isDrivingCar &&
          !isRidingFunicular &&
          !isRidingWheel &&
          !isRidingBike &&
          activeSwingIndex === null &&
          landmarks.getNearestSwingIndex(playerPos) !== null;
        const nearHotTubNow = !isDrivingCar && !isRidingBike && landmarks.isNearHotTub(playerPos);
        const nearSnowSlideNow = !isDrivingCar && !isRidingBike && landmarks.isNearSnowSlide(playerPos);
        const nearSnowballNow = !isDrivingCar && !isRidingBike && landmarks.isNearSnowballBooth(playerPos);
        const nearRaceNow = landmarks.isNearRaceStart(playerPos);

        const nearShipWheelNow = !isDrivingCar && landmarks.extras.isNearShipWheel(playerPos);
        const nearSnowmobileNow = !isDrivingCar && !isRidingSnowmobile && landmarks.extras.isNearSnowmobile(playerPos);
        const nearBusIdx = !isDrivingCar && ridingBusIdx === null ? landmarks.extras.getNearBusIndex(playerPos) : null;
        const nearTramNow = !isDrivingCar && !isRidingTram && landmarks.extras.isNearTram(playerPos);
        const nearFireworksNow = !isDrivingCar && landmarks.extras.isNearFireworks(playerPos);
        const nearBenchNow = !isDrivingCar && sittingBenchSpot === null && landmarks.extras.getNearestBench(playerPos) !== null;
        const snowmanSpotIdx = !isDrivingCar ? landmarks.extras.getNearestSnowmanSpot(playerPos) : null;
        const nearMemorialBellNow = !isDrivingCar && landmarks.isNearMemorialBell(playerPos);
        const nearPlanetariumNow = !isDrivingCar && landmarks.isNearPlanetarium(playerPos);
        const nearDeliveryCounterNow =
          !deliveryActive &&
          activeShop !== null &&
          (activeShop.shopId === 'podil_kava' || activeShop.shopId === 'bakery' || activeShop.shopId === 'maidan_gifts' || activeShop.shopId === 'conservatory_cafe');
        const nearDeliveryDropoffNow =
          deliveryActive &&
          Math.hypot(playerPos.x - deliveryDropoff[0], playerPos.z - deliveryDropoff[2]) < 4.8 &&
          Math.abs(playerPos.y - deliveryDropoff[1]) < 2.2;

        landmarks.extras.getShipWorldCenter(_shipWorld);

        if (deliveryActive) {
          activeQuestTarget = [deliveryDropoff[0], deliveryDropoff[2]];
        } else if (taxiActive) {
          activeQuestTarget = taxiDestPos;
        }

        const nearHotelLiftNow = !isDrivingCar && landmarks.ext.isNearHotelLift(playerPos);
        const nearMaidanStageNow = !isDrivingCar && landmarks.ext.isNearMaidanStage(playerPos);
        const nearFountainToggleNow = !isDrivingCar && landmarks.ext.isNearFountainToggle(playerPos);
        const nearCarouselNow = !isDrivingCar && !isRidingCarousel && landmarks.ext.isNearCarousel(playerPos);
        const nearPhotoBoothNow = !isDrivingCar && landmarks.ext.isNearPhotoBooth(playerPos);
        const nearDartBoothNow = !isDrivingCar && landmarks.ext.isNearDartBooth(playerPos);
        const nearZiplineNow = !isDrivingCar && ziplineTimer <= 0 && landmarks.ext.isNearZipline(playerPos);
        const nearSkiJumpNow = !isDrivingCar && skiJumpTimer <= 0 && landmarks.ext.isNearSkiJump(playerPos);
        const nearHuskyPaddockNow = !isDrivingCar && landmarks.ext.isNearHuskyPaddock(playerPos);
        const nearSledNow = !isDrivingCar && !isRidingSled && landmarks.ext.isNearSled(playerPos);
        const nearAirboatNow = !isDrivingCar && !isRidingAirboat && landmarks.ext.isNearAirboat(playerPos);
        const nearDeerFeederNow = !isDrivingCar && landmarks.ext.isNearDeerFeeder(playerPos);
        const nearHockeyPuckNow = !isDrivingCar && landmarks.ext.isNearHockeyPuck(playerPos);
        const nearMazeChestNow = !isDrivingCar && !mazeChestOpened && landmarks.ext.isNearMazeChest(playerPos);
        const taxiAvailableNow =
          isDrivingCar &&
          !taxiActive &&
          TAXI_STOPS.some((s) => Math.hypot(car.position.x - s.pos[0], car.position.z - s.pos[1]) < 8.5);

        hudCallbackRef.current({
          zoneName:
            isRidingAirboat
              ? 'Аэроглиссер · Замёрзший Днепр'
              : isRidingSled
                ? 'Упряжка хаски · Труханів'
                : isRidingCarousel
                  ? 'Карусель · Майдан Незалежності'
                  : ziplineTimer > 0
                    ? 'Зиплайн · Труханів острів'
                    : skiJumpTimer > 0
                      ? 'Снежный трамплин · Труханів'
                      : isRidingShip
                        ? 'Круиз · Теплоход «Каштан»'
                        : isRidingSnowmobile
                          ? 'Снегоход · Замёрзший Днепр'
                          : ridingBusIdx !== null
                            ? landmarks.extras.getBusRouteLabel(ridingBusIdx)
                            : isRidingTram
                              ? 'Новогодний трамвай № 14'
                              : sittingBenchSpot !== null
                                ? 'На скамейке · Отдых'
                                : activeSwingIndex !== null
                                  ? 'На качелях · Отдых'
                                  : slideTimer > 0
                                    ? 'Тюбинг-горка · Різдвяний ярмарок'
                                    : cinemaTimer > 0
                                      ? 'Киносеанс · Кінотеатр «Жовтень»'
                                      : metroRideTimer > 0
                                        ? `Метро в пути → ${metroDestLabel ?? ''}`
                                        : elevatorMoving
                                          ? `Лифт УкрСиббанка → ${elevatorCurrentFloor} эт.`
                                          : isRidingWheel
                                            ? 'На колесе обозрения'
                                            : isRidingFunicular
                                              ? 'В вагоне фуникулёра'
                                              : isRidingBike
                                                ? 'На велосипеде · Труханів острів'
                                                : zone.name,
          elevationMeters: zone.elevation,
          funicularT: funicular.t,
          funicularPhase: funicular.phase,
          isRidingFunicular,
          ridingCarIndex,
          canBoardCar: nearCar,
          isDrivingCar,
          canEnterCar:
            !isDrivingCar &&
            !isRidingFunicular &&
            !isRidingWheel &&
            !isRidingBike &&
            !isRidingSnowmobile &&
            !isRidingShip &&
            ridingBusIdx === null &&
            !isRidingTram &&
            activeSwingIndex === null &&
            !elevatorMoving &&
            metroRideTimer <= 0 &&
            cinemaTimer <= 0 &&
            distAuto < 5.2 &&
            playerPos.y < 2,
          carSpeedKmh: Math.round(Math.abs(car.speed) * 3.6),
          radioStationIdx,
          radioStationName: RADIO_STATIONS[radioStationIdx],
          headlightMode: car.getHeadlightMode(),
          fuelPct: Math.round(car.getFuelPct()),
          carPaintId: car.getPaintId(),
          carModel: car.getCarModel(),
          carTuning: car.getTuning(),
          nearGasStation: landmarks.isNearGasStation(playerPos),
          arrivedAtWork: zone.atWork,
          nearBankElevator,
          elevatorFloor: playerPos.y > 24 ? 6 : playerPos.y > 3.2 ? 2 : 1,
          elevatorMoving,
          nearMetro: distMetro < 6.5,
          nearMetroTrain: nearTrain,
          isRidingMetro: metroRideTimer > 0,
          metroSecondsLeft: Math.ceil(metroRideTimer),
          metroDestLabel,
          nearNastya: nearNastyaNow,
          nastyaFollowing: nastya.isFollowing(),
          holdingHands: holdingHands && nastya.isFollowing(),
          nastyaGift: nastya.getGift(),
          onBankRooftop: zone.onBankRooftop,
          canKissNastya: canKiss,
          kissActive: kissTimer > 0,
          romanceActive: romanceTimer > 0,
          fightActive,
          nikitaHp,
          nastyaHp: nastya.getHp(),
          fightOutcome,
          nearWheel:
            !isDrivingCar &&
            !isRidingFunicular &&
            !isRidingWheel &&
            distWheel < 7.5 &&
            playerPos.y < 2,
          isRidingWheel,
          onIceRink: onIceRinkNow,
          isSkatingLoop,
          nearCinemaScreen: nearCinemaNow,
          watchingCinema: cinemaTimer > 0,
          cinemaSecondsLeft: Math.ceil(cinemaTimer),
          nearFishingSpot: nearFishingNow,
          isFishing: fishingTimer > 0,
          fishingSecondsLeft: Math.ceil(fishingTimer),
          fishCaughtCount,
          nearBikeRack: nearBikeRackNow,
          isRidingBike,
          nearCampfire: nearCampfireNow,
          nearWorkout: nearWorkoutNow,
          nearSwing: nearSwingNow,
          isSwinging: activeSwingIndex !== null,
          nearHotTub: nearHotTubNow,
          nearSnowSlide: nearSnowSlideNow,
          isSlidingTube: slideTimer > 0,
          nearSnowballBooth: nearSnowballNow,
          snowballScore,
          nearRaceStart: nearRaceNow,
          raceActive,
          raceCheckpoint,
          raceTotalCheckpoints: RACE_GATES_Z.length,
          raceElapsedSec: Number(raceElapsedSec.toFixed(1)),
          nearShipWheel: nearShipWheelNow,
          isSailingShip: landmarks.extras.isSailingShip(),
          shipVoyageSecLeft: landmarks.extras.getShipVoyageSecLeft(),
          nearSnowmobile: nearSnowmobileNow,
          isRidingSnowmobile,
          nearBus: nearBusIdx !== null,
          isRidingBus: ridingBusIdx !== null,
          busRouteLabel:
            ridingBusIdx !== null
              ? landmarks.extras.getBusRouteLabel(ridingBusIdx)
              : nearBusIdx !== null
                ? landmarks.extras.getBusRouteLabel(nearBusIdx)
                : null,
          nearTram: nearTramNow,
          isRidingTram,
          nearFireworks: nearFireworksNow,
          nearBench: nearBenchNow,
          isSittingBench: sittingBenchSpot !== null,
          nearSnowmanSpot: snowmanSpotIdx !== null,
          snowmanStage: snowmanSpotIdx !== null ? landmarks.extras.getSnowmanStage(snowmanSpotIdx) : 0,
          nearMemorialBell: nearMemorialBellNow,
          nearPlanetarium: nearPlanetariumNow,
          starShowActive: starShowUiTimer > 0,
          nearDeliveryCounter: nearDeliveryCounterNow,
          deliveryActive,
          deliveryLabel,
          deliverySecondsLeft: Math.ceil(deliveryTimer),
          nearDeliveryDropoff: nearDeliveryDropoffNow,
          nearHotelLift: nearHotelLiftNow,
          hotelBalconyFloor,
          nearMaidanStage: nearMaidanStageNow,
          concertPlaying,
          isDancing,
          nearFountainToggle: nearFountainToggleNow,
          fountainModeLabel: landmarks.ext.getFountainModeLabel(),
          nearCarousel: nearCarouselNow,
          isRidingCarousel,
          nearPhotoBooth: nearPhotoBoothNow,
          nearDartBooth: nearDartBoothNow,
          dartScore,
          nearZipline: nearZiplineNow,
          isZiplining: ziplineTimer > 0,
          nearSkiJump: nearSkiJumpNow,
          isSkiJumping: skiJumpTimer > 0,
          nearHuskyPaddock: nearHuskyPaddockNow,
          nearSled: nearSledNow,
          isRidingSled,
          nearAirboat: nearAirboatNow,
          isRidingAirboat,
          nearDeerFeeder: nearDeerFeederNow,
          nearHockeyPuck: nearHockeyPuckNow,
          hockeyGoals,
          nearMazeChest: nearMazeChestNow,
          mazeChestOpened,
          taxiAvailable: taxiAvailableNow,
          taxiActive,
          taxiDestLabel,
          taxiSecondsLeft: Math.ceil(taxiTimer),
          nikitaOutfit,
          nastyaOutfit,
          wearingSunglasses,
          photoMode,
          photoFilter,
          photoFov,
          inInterior: zone.inInterior || metroRideTimer > 0,
          money,
          hungerPct: Math.round(hungerPct),
          consumingKind,
          consumingLabel,
          activeShop,
          lastConsumeMessage,
          playerX: playerPos.x,
          playerZ: playerPos.z,
          playerYaw: isDrivingCar ? car.heading : yaw,
          carX: car.position.x,
          carZ: car.position.z,
          nastyaX: nastya.position.x,
          nastyaZ: nastya.position.z,
          shipX: _shipWorld.x,
          shipZ: _shipWorld.z,
          quests: quests.map((q) => ({
            id: q.id,
            title: q.title,
            reward: q.reward,
            completed: q.completed,
          })),
          activeQuestTarget,
          webglError: false,
        });
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      actionsRef.current = null;
      kyivAudio.updateFunicularHum(0, false);
      kyivAudio.updateCarEngine(false, 0);
      kyivAudio.stopRomanticSong();
      kyivAudio.stopCarRadio();
      kyivAudio.stopCinemaShow();
      kyivAudio.stopConcertMusic();

      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      scene.remove(destRing);
      destRingGeo.dispose();
      destRingMat.dispose();
      population.dispose();
      impacts.dispose();
      hearts.dispose();
      nastya.dispose();
      car.dispose();
      snowfall.dispose();
      avatar.dispose();
      funicular.dispose();
      landmarks.dispose();
      terrain.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [actionsRef, joystickRef]);

  return <div ref={mountRef} className="w-full h-full relative cursor-grab active:cursor-grabbing" />;
}
