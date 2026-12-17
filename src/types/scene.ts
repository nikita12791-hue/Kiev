export type TimeOfDay = 'dusk' | 'day';
export type CameraPerspective = 'first' | 'third';

export type LocationId =
  | 'metro'
  | 'plaza'
  | 'nastya'
  | 'xmas_fair'
  | 'river_port'
  | 'auto_salon'
  | 'glass_bridge'
  | 'cafe'
  | 'market'
  | 'bakery'
  | 'sahaidachnoho'
  | 'lower_funicular'
  | 'upper_viewpoint'
  | 'ukrsibbank'
  | 'bank_rooftop'
  | 'gas_station'
  | 'kontraktova'
  | 'ferris'
  | 'museum'
  | 'ice_rink'
  | 'cinema'
  | 'pedestrian_bridge'
  | 'trukhaniv'
  | 'fishing_pier'
  | 'trukhaniv_sport'
  | 'maidan'
  | 'alley_heroes'
  | 'andriivskyi'
  | 'st_andrew'
  | 'conservatory'
  | 'planetarium'
  | 'glavposhtamt'
  | 'hotel_ukraine'
  | 'globus_mall'
  | 'sofia_square'
  | 'golden_gate'
  | 'trukhaniv_husky'
  | 'trukhaniv_hockey';

export type CarModelId = 'sedan' | 'sport' | 'suv';
export type MetroStationId = 'poshtova' | 'kontraktova' | 'maidan';
export type NeonColorId = 'none' | 'cyan' | 'rose' | 'amber' | 'emerald';
export type NastyaGiftId = 'roses' | 'bear' | 'scarf';
export type PhotoFilterId = 'clean' | 'film' | 'golden' | 'vintage';
export type NikitaOutfitId = 'navy' | 'burgundy' | 'emerald' | 'gold_parka' | 'emerald_parka' | 'festive_crimson';
export type NastyaOutfitId = 'cream' | 'ruby' | 'emerald' | 'violet' | 'champagne_coat' | 'ruby_velvet';

export interface CarTuningState {
  neonColor: NeonColorId;
  tintedWindows: boolean;
  sportRims: boolean;
  roofTree: boolean;
}

export interface LandmarkPoint {
  id: LocationId;
  label: string;
  position: [number, number, number];
  yaw: number;
}

export type FunicularPhase =
  | 'at_lower'
  | 'ascending'
  | 'at_upper'
  | 'descending';

export type FightOutcome = 'ongoing' | 'nikita_won' | 'nastya_won';

export interface ShopItem {
  id: string;
  name: string;
  price: number; // negative = earn money (e.g. bank salary)
  hpRestore: number;
  kind: 'food' | 'drink' | 'salary' | 'ticket' | 'car_model' | 'gift' | 'outfit' | 'postcard';
  giftId?: NastyaGiftId;
  outfitTarget?: 'nikita' | 'nastya' | 'glasses' | 'both';
  outfitId?: string;
}

export interface ActiveShopInfo {
  shopId: string;
  title: string;
  cashierName: string;
  items: ShopItem[];
}

export interface CarPaintOption {
  id: string;
  label: string;
  hex: number;
  css: string;
}

export const CAR_PAINTS: CarPaintOption[] = [
  { id: 'navy', label: 'Полночный синий', hex: 0x1e3a5f, css: '#1e3a5f' },
  { id: 'cherry', label: 'Вишнёвый спорт', hex: 0x991b1b, css: '#991b1b' },
  { id: 'pearl', label: 'Белый перламутр', hex: 0xe2e8f0, css: '#e2e8f0' },
  { id: 'emerald', label: 'Изумруд УкрСиб', hex: 0x047857, css: '#047857' },
  { id: 'amber', label: 'Киевский янтарь', hex: 0xd97706, css: '#d97706' },
  { id: 'graphite', label: 'Графит металлик', hex: 0x334155, css: '#334155' },
];

export interface QuestHudItem {
  id: string;
  title: string;
  reward: number;
  completed: boolean;
}

export interface SceneHudState {
  zoneName: string;
  elevationMeters: number;
  funicularT: number;
  funicularPhase: FunicularPhase;
  isRidingFunicular: boolean;
  ridingCarIndex: 0 | 1;
  canBoardCar: 0 | 1 | null;
  isDrivingCar: boolean;
  canEnterCar: boolean;
  carSpeedKmh: number;
  carModel: CarModelId;
  carTuning: CarTuningState;
  radioStationIdx: number;
  radioStationName: string;
  headlightMode: 0 | 1 | 2;
  fuelPct: number;
  carPaintId: string;
  nearGasStation: boolean;
  arrivedAtWork: boolean;
  nearBankElevator: boolean;
  elevatorFloor: 1 | 2 | 6;
  elevatorMoving: boolean;
  nearMetro: boolean;
  nearMetroTrain: MetroStationId | null;
  isRidingMetro: boolean;
  metroSecondsLeft: number;
  metroDestLabel: string | null;
  nearNastya: boolean;
  nastyaFollowing: boolean;
  holdingHands: boolean;
  nastyaGift: NastyaGiftId | null;
  onBankRooftop: boolean;
  canKissNastya: boolean;
  kissActive: boolean;
  romanceActive: boolean;
  fightActive: boolean;
  nikitaHp: number;
  nastyaHp: number;
  fightOutcome: FightOutcome;
  nearWheel: boolean;
  isRidingWheel: boolean;
  onIceRink: boolean;
  isSkatingLoop: boolean;
  nearCinemaScreen: boolean;
  watchingCinema: boolean;
  cinemaSecondsLeft: number;
  nearFishingSpot: boolean;
  isFishing: boolean;
  fishingSecondsLeft: number;
  fishCaughtCount: number;
  nearBikeRack: boolean;
  isRidingBike: boolean;
  nearCampfire: boolean;
  nearWorkout: boolean;
  nearSwing: boolean;
  isSwinging: boolean;
  nearHotTub: boolean;
  nearSnowSlide: boolean;
  isSlidingTube: boolean;
  nearSnowballBooth: boolean;
  snowballScore: number;
  nearRaceStart: boolean;
  raceActive: boolean;
  raceCheckpoint: number;
  raceTotalCheckpoints: number;
  raceElapsedSec: number;
  // New interactive systems
  nearShipWheel: boolean;
  isSailingShip: boolean;
  shipVoyageSecLeft: number;
  nearSnowmobile: boolean;
  isRidingSnowmobile: boolean;
  nearBus: boolean;
  isRidingBus: boolean;
  busRouteLabel: string | null;
  nearTram: boolean;
  isRidingTram: boolean;
  nearFireworks: boolean;
  nearBench: boolean;
  isSittingBench: boolean;
  nearSnowmanSpot: boolean;
  snowmanStage: number;
  nearMemorialBell: boolean;
  nearPlanetarium: boolean;
  starShowActive: boolean;
  nearDeliveryCounter: boolean;
  deliveryActive: boolean;
  deliveryLabel: string | null;
  deliverySecondsLeft: number;
  nearDeliveryDropoff: boolean;
  // Extended Maidan, Trukhaniv, Upper Kyiv & citywide features
  nearHotelLift: boolean;
  hotelBalconyFloor: 1 | 5;
  nearMaidanStage: boolean;
  concertPlaying: boolean;
  isDancing: boolean;
  nearFountainToggle: boolean;
  fountainModeLabel: string;
  nearCarousel: boolean;
  isRidingCarousel: boolean;
  nearPhotoBooth: boolean;
  nearDartBooth: boolean;
  dartScore: number;
  nearZipline: boolean;
  isZiplining: boolean;
  nearSkiJump: boolean;
  isSkiJumping: boolean;
  nearHuskyPaddock: boolean;
  nearSled: boolean;
  isRidingSled: boolean;
  nearAirboat: boolean;
  isRidingAirboat: boolean;
  nearDeerFeeder: boolean;
  nearHockeyPuck: boolean;
  hockeyGoals: number;
  nearMazeChest: boolean;
  mazeChestOpened: boolean;
  taxiAvailable: boolean;
  taxiActive: boolean;
  taxiDestLabel: string | null;
  taxiSecondsLeft: number;
  nikitaOutfit: NikitaOutfitId;
  nastyaOutfit: NastyaOutfitId;
  wearingSunglasses: boolean;
  photoMode: boolean;
  photoFilter: PhotoFilterId;
  photoFov: number;
  inInterior: boolean;
  money: number;
  hungerPct: number;
  consumingKind: 'food' | 'drink' | null;
  consumingLabel: string | null;
  activeShop: ActiveShopInfo | null;
  lastConsumeMessage: string | null;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  carX: number;
  carZ: number;
  nastyaX: number;
  nastyaZ: number;
  shipX: number;
  shipZ: number;
  quests: QuestHudItem[];
  activeQuestTarget: [number, number] | null;
  webglError: boolean;
}

export interface PlayerInputState {
  forward: number;
  strafe: number;
  sprint: boolean;
  yawDelta: number;
  pitchDelta: number;
}
