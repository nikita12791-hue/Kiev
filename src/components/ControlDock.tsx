import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Bell,
  Bike,
  Bus,
  Camera,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coffee,
  Download,
  Dumbbell,
  Eye,
  FerrisWheel,
  Film,
  Fish,
  Flame,
  Fuel,
  Heart,
  Lightbulb,
  ListTodo,
  Moon,
  Package,
  Paintbrush,
  Radio,
  Ship,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  TrainFront,
  UserPlus,
  Utensils,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { LANDMARKS } from '../three/worldTerrain';
import { MinimapRadar } from './MinimapRadar';
import {
  CAR_PAINTS,
  type CameraPerspective,
  type CarTuningState,
  type LocationId,
  type MetroStationId,
  type NeonColorId,
  type PhotoFilterId,
  type SceneHudState,
  type TimeOfDay,
} from '../types/scene';

interface ControlDockProps {
  hud: SceneHudState;
  timeOfDay: TimeOfDay;
  perspective: CameraPerspective;
  soundEnabled: boolean;
  joystickRef: React.MutableRefObject<{
    x: number;
    y: number;
    sprint: boolean;
    pedalThrottle: number;
  }>;
  onToggleTimeOfDay: () => void;
  onTogglePerspective: () => void;
  onToggleSound: () => void;
  onTeleport: (id: LocationId) => void;
  onToggleRide: () => void;
  onCallFunicular: () => void;
  onToggleCar: () => void;
  onCycleRadio: () => void;
  onCycleHeadlights: () => void;
  onRefuelCar: () => void;
  onPaintCar: (paintId: string) => void;
  onSetCarTuning: (next: CarTuningState) => void;
  onToggleWheel: () => void;
  onRideMetroTrain: (dest?: MetroStationId) => void;
  onSelectElevatorFloor: (floor: 1 | 2 | 6) => void;
  onInteractNastya: () => void;
  onToggleFollowNastya: () => void;
  onKissNastya: () => void;
  onDismissRomance: () => void;
  onStartFight: () => void;
  onPunchNastya: () => void;
  onStopFight: () => void;
  onBuyShopItem: (itemId: string) => void;
  onToggleSkateLoop: () => void;
  onStartCinemaShow: () => void;
  onStopCinemaShow: () => void;
  onStartFishing: () => void;
  onToggleRideBike: () => void;
  onRingBikeBell: () => void;
  onWarmAtCampfire: () => void;
  onDoIslandWorkout: () => void;
  onToggleHoldHands: () => void;
  onStartSnowSlide: () => void;
  onThrowSnowball: () => void;
  onStartWaterfrontRace: () => void;
  onToggleSwing: () => void;
  onUseHotTub: () => void;
  onToggleShipCruise: () => void;
  onToggleSnowmobile: () => void;
  onToggleBus: () => void;
  onToggleTram: () => void;
  onLaunchFirework: () => void;
  onToggleSitBench: () => void;
  onBuildSnowmanStep: () => void;
  onRingMemorialBell: () => void;
  onTriggerStarShow: () => void;
  onAcceptDelivery: () => void;
  onCompleteDelivery: () => void;
  onToggleHotelLift: () => void;
  onToggleConcert: () => void;
  onToggleDance: () => void;
  onToggleFountain: () => void;
  onToggleCarousel: () => void;
  onTakeBoothPhoto: () => void;
  onThrowDart: () => void;
  onStartZipline: () => void;
  onStartSkiJump: () => void;
  onPetHuskies: () => void;
  onToggleSled: () => void;
  onToggleAirboat: () => void;
  onFeedDeer: () => void;
  onShootPuck: () => void;
  onOpenMazeChest: () => void;
  onToggleTaxiJob: () => void;
  onTogglePhotoMode: () => void;
  onSetPhotoFilter: (filter: PhotoFilterId) => void;
  onSetPhotoFov: (fov: number) => void;
  onCapturePostcard: () => void;
}

export function ControlDock({
  hud,
  timeOfDay,
  perspective,
  soundEnabled,
  joystickRef,
  onToggleTimeOfDay,
  onTogglePerspective,
  onToggleSound,
  onTeleport,
  onToggleRide,
  onCallFunicular,
  onToggleCar,
  onCycleRadio,
  onCycleHeadlights,
  onRefuelCar,
  onPaintCar,
  onSetCarTuning,
  onToggleWheel,
  onRideMetroTrain,
  onSelectElevatorFloor,
  onInteractNastya,
  onToggleFollowNastya,
  onKissNastya,
  onDismissRomance,
  onStartFight,
  onPunchNastya,
  onStopFight,
  onBuyShopItem,
  onToggleSkateLoop,
  onStartCinemaShow,
  onStopCinemaShow,
  onStartFishing,
  onToggleRideBike,
  onRingBikeBell,
  onWarmAtCampfire,
  onDoIslandWorkout,
  onToggleHoldHands,
  onStartSnowSlide,
  onThrowSnowball,
  onStartWaterfrontRace,
  onToggleSwing,
  onUseHotTub,
  onToggleShipCruise,
  onToggleSnowmobile,
  onToggleBus,
  onToggleTram,
  onLaunchFirework,
  onToggleSitBench,
  onBuildSnowmanStep,
  onRingMemorialBell,
  onTriggerStarShow,
  onAcceptDelivery,
  onCompleteDelivery,
  onToggleHotelLift,
  onToggleConcert,
  onToggleDance,
  onToggleFountain,
  onToggleCarousel,
  onTakeBoothPhoto,
  onThrowDart,
  onStartZipline,
  onStartSkiJump,
  onPetHuskies,
  onToggleSled,
  onToggleAirboat,
  onFeedDeer,
  onShootPuck,
  onOpenMazeChest,
  onToggleTaxiJob,
  onTogglePhotoMode,
  onSetPhotoFilter,
  onSetPhotoFov,
  onCapturePostcard,
}: ControlDockProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [showQuests, setShowQuests] = useState(false);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const padRef = useRef<HTMLDivElement>(null);
  const joyPointerId = useRef<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyH') {
        setCollapsed((c) => !c);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const updateJoystick = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnobOffset({ x: dx, y: dy });
    joystickRef.current.x = dx / maxR;
    joystickRef.current.y = -dy / maxR;
    joystickRef.current.sprint = dist > maxR * 0.92;
  };

  const resetJoystick = () => {
    joyPointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    joystickRef.current.x = 0;
    joystickRef.current.y = 0;
    joystickRef.current.sprint = false;
  };

  const phaseLabel =
    hud.funicularPhase === 'at_lower'
      ? 'Вагон А внизу'
      : hud.funicularPhase === 'at_upper'
        ? 'Вагон А наверху'
        : hud.funicularPhase === 'ascending'
          ? 'Подъём на гору'
          : 'Спуск к площади';

  const canExitFunicular =
    hud.isRidingFunicular &&
    (hud.funicularPhase === 'at_lower' || hud.funicularPhase === 'at_upper');

  const headlightLabel =
    hud.headlightMode === 0
      ? 'Фары: Выкл'
      : hud.headlightMode === 1
        ? 'Фары: Ближ.'
        : 'Фары: Дальн.';

  const completedQuests = hud.quests.filter((q) => q.completed).length;
  const activeQuest = hud.quests.find((q) => !q.completed);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Row: Left Status & Quests + Right GTA Minimap Radar */}
      <div className="flex items-start justify-between gap-2 sm:gap-4">
        <div className="flex flex-col gap-2 max-w-[58vw] sm:max-w-lg">
          <div className="pointer-events-auto bg-[#0b1322]/90 border border-white/15 rounded-xl px-3.5 py-2 shadow-lg">
            <h1 className="font-display text-sm sm:text-lg font-bold tracking-wide text-slate-50 leading-tight truncate">
              Зимний Киев · Почтовая — Андреевская 2/12
            </h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-300 tabular-nums">
              <span>Никита</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-300 font-semibold">{hud.money} ₴</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-200 font-medium">Сытость {hud.hungerPct}%</span>
              {hud.isDrivingCar && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-300 font-semibold">{hud.carSpeedKmh} км/ч</span>
                  <span aria-hidden="true">·</span>
                  <span className={hud.fuelPct < 20 ? 'text-rose-400 font-semibold' : 'text-sky-300'}>
                    Бак {hud.fuelPct}%
                  </span>
                </>
              )}
              {hud.fishCaughtCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-sky-300 font-semibold">Улов: {hud.fishCaughtCount}</span>
                </>
              )}
              {hud.nastyaFollowing && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-rose-300 font-semibold">
                    {hud.holdingHands ? 'За руки с Настей' : 'С Настей'}
                  </span>
                </>
              )}
              {hud.snowballScore > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-cyan-300 font-semibold">Тир: {hud.snowballScore}</span>
                </>
              )}
              {hud.hockeyGoals > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-sky-300 font-semibold">Голи: {hud.hockeyGoals}</span>
                </>
              )}
              {hud.dartScore > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-300 font-semibold">Дартс: {hud.dartScore}</span>
                </>
              )}
            </div>
          </div>

          {/* Compact Quest Strip / Expandable Missions */}
          <div className="pointer-events-auto flex flex-col items-start gap-1.5">
            <button
              type="button"
              onClick={() => setShowQuests((s) => !s)}
              className="flex items-center gap-1.5 bg-[#0b1322]/88 border border-amber-400/35 hover:border-amber-300/65 rounded-lg px-2.5 py-1 text-[11px] sm:text-xs text-amber-200 font-medium shadow cursor-pointer max-w-full"
            >
              <ListTodo className="w-3.5 h-3.5 shrink-0 text-amber-300" />
              <span className="truncate">
                {activeQuest
                  ? `Цель (${completedQuests}/${hud.quests.length}): ${activeQuest.title}`
                  : `Все задания выполнены (${completedQuests}/${hud.quests.length})`}
              </span>
            </button>

            {showQuests && hud.quests.length > 0 && (
              <div className="bg-[#0b1322]/95 border border-white/15 rounded-xl p-2.5 shadow-xl w-72 sm:w-80 flex flex-col gap-1.5">
                {hud.quests.map((q) => (
                  <div
                    key={q.id}
                    className={`flex items-center justify-between gap-2 text-xs ${
                      q.completed ? 'text-emerald-300 line-through opacity-75' : 'text-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          q.completed ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      />
                      <span className="truncate">{q.title}</span>
                    </div>
                    <span className="text-amber-300 font-semibold shrink-0 tabular-nums">
                      +{q.reward} ₴
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* GTA-Style Minimap Radar */}
        <MinimapRadar
          playerX={hud.playerX}
          playerZ={hud.playerZ}
          playerYaw={hud.playerYaw}
          carX={hud.carX}
          carZ={hud.carZ}
          nastyaX={hud.nastyaX}
          nastyaZ={hud.nastyaZ}
          shipX={hud.shipX}
          shipZ={hud.shipZ}
          questTarget={hud.activeQuestTarget}
          zoneName={hud.zoneName}
        />
      </div>

      {/* Photo Mode Viewfinder Controls */}
      {hud.photoMode && (
        <div className="pointer-events-auto self-center bg-[#0b1322]/90 border border-amber-300/45 rounded-2xl px-4 py-2.5 shadow-2xl flex flex-wrap items-center justify-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
            <Camera className="w-4 h-4" />
            <span>Фоторежим</span>
          </div>
          <div className="flex items-center gap-1">
            {([
              { id: 'clean', label: 'Чёткий' },
              { id: 'film', label: 'Плёнка' },
              { id: 'golden', label: 'Золотой' },
              { id: 'vintage', label: 'Винтаж' },
            ] as const).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onSetPhotoFilter(f.id)}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  hud.photoFilter === f.id
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-200">
            <button
              type="button"
              onClick={() => onSetPhotoFov(hud.photoFov - 6)}
              className="px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 font-bold cursor-pointer"
            >
              +Зум
            </button>
            <button
              type="button"
              onClick={() => onSetPhotoFov(hud.photoFov + 6)}
              className="px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 font-bold cursor-pointer"
            >
              -Зум
            </button>
          </div>
          <button
            type="button"
            onClick={onCapturePostcard}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Снимок (PNG)</span>
          </button>
          <button
            type="button"
            onClick={onTogglePhotoMode}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-slate-200 cursor-pointer"
          >
            Выйти (P)
          </button>
        </div>
      )}

      {/* Bottom Interactive Layer */}
      <div className="relative flex flex-col items-center gap-2.5">
        {/* Active Cruise Ship & Delivery Banners */}
        {hud.isSailingShip && (
          <div className="pointer-events-auto bg-[#0b1b30]/95 border border-sky-400/55 rounded-2xl px-5 py-2 shadow-2xl flex items-center gap-3 text-sky-100">
            <Ship className="w-5 h-5 text-sky-300 shrink-0" />
            <div className="text-xs sm:text-sm font-semibold tabular-nums">
              Круиз по Днепру · «Каштан» ·{' '}
              <span className="text-amber-300 font-bold">{hud.shipVoyageSecLeft} сек</span>
            </div>
          </div>
        )}

        {hud.deliveryActive && (
          <div className="pointer-events-auto bg-[#1b1408]/95 border border-amber-400/60 rounded-2xl px-4 py-2 shadow-2xl flex items-center gap-2.5 text-amber-100">
            <Package className="w-4 h-4 text-amber-300 shrink-0" />
            <div className="text-xs sm:text-sm font-semibold tabular-nums">
              Доставка: {hud.deliveryLabel} ·{' '}
              <span className="text-amber-300 font-bold">{hud.deliverySecondsLeft} сек</span>
            </div>
          </div>
        )}

        {hud.taxiActive && (
          <div className="pointer-events-auto bg-[#0b1b30]/95 border border-sky-400/60 rounded-2xl px-4 py-2 shadow-2xl flex items-center gap-2.5 text-sky-100">
            <Car className="w-4 h-4 text-sky-300 shrink-0" />
            <div className="text-xs sm:text-sm font-semibold tabular-nums">
              Такси → {hud.taxiDestLabel} ·{' '}
              <span className="text-amber-300 font-bold">{hud.taxiSecondsLeft} сек</span>
            </div>
          </div>
        )}
        {/* Cinema Zhovten Movie Screening Status Banner */}
        {hud.watchingCinema && (
          <div className="pointer-events-auto bg-[#1f0c18]/95 border border-purple-400/55 rounded-2xl px-4 py-2.5 shadow-2xl flex items-center gap-3 text-purple-100">
            <Film className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="text-xs sm:text-sm font-semibold tabular-nums">
              Киносеанс в «Жовтне» ·{' '}
              <span className="text-amber-300 font-bold">{hud.cinemaSecondsLeft} сек</span>
            </div>
            <button
              type="button"
              onClick={onStopCinemaShow}
              className="px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white cursor-pointer"
            >
              Выйти (E)
            </button>
          </div>
        )}

        {/* 10-Second Underground Metro Ride Status Banner */}
        {hud.isRidingMetro && (
          <div className="pointer-events-auto bg-[#0b1b30]/95 border border-sky-400/55 rounded-2xl px-5 py-2.5 shadow-2xl flex items-center gap-3 text-sky-100">
            <TrainFront className="w-5 h-5 text-sky-300 shrink-0" />
            <div className="text-xs sm:text-sm font-semibold tabular-nums">
              В пути: метро до «{hud.metroDestLabel ?? ''}» ·{' '}
              <span className="text-amber-300 font-bold">{hud.metroSecondsLeft} сек</span>
            </div>
          </div>
        )}

        {/* Dnieper Ice Fishing Status Banner */}
        {hud.isFishing && (
          <div className="pointer-events-auto bg-[#0a1d2c]/95 border border-sky-400/55 rounded-2xl px-5 py-2.5 shadow-2xl flex items-center gap-3 text-sky-100">
            <Fish className="w-5 h-5 text-sky-300 shrink-0" />
            <div className="text-xs sm:text-sm font-semibold tabular-nums">
              Зимняя рыбалка на Днепре ·{' '}
              <span className="text-amber-300 font-bold">{hud.fishingSecondsLeft} сек</span>
            </div>
          </div>
        )}

        {/* Waterfront Sprint Race Status Banner */}
        {hud.raceActive && (
          <div className="pointer-events-auto bg-[#1b120a]/95 border border-amber-400/65 rounded-2xl px-5 py-2.5 shadow-2xl flex items-center gap-3 text-amber-100">
            <Car className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="text-xs sm:text-sm font-semibold tabular-nums">
              Спринт по Набережной · Ворота {hud.raceCheckpoint + 1}/{hud.raceTotalCheckpoints} ·{' '}
              <span className="text-amber-300 font-bold">{hud.raceElapsedSec.toFixed(1)} с</span>
            </div>
          </div>
        )}

        {/* Eating / Drinking Animation Pill */}
        {hud.consumingKind && hud.consumingLabel && (
          <div className="pointer-events-auto bg-[#1b160c]/95 border border-amber-400/50 rounded-xl px-4 py-1.5 shadow-xl flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-100">
            {hud.consumingKind === 'drink' ? (
              <Coffee className="w-4 h-4 text-amber-300 shrink-0" />
            ) : (
              <Utensils className="w-4 h-4 text-amber-300 shrink-0" />
            )}
            <span>
              {hud.consumingKind === 'drink' ? 'Никита пьёт: ' : 'Никита ест: '}
              {hud.consumingLabel}
            </span>
          </div>
        )}

        {/* Toast message */}
        {hud.lastConsumeMessage && (
          <div className="pointer-events-auto bg-[#0f221b]/95 border border-emerald-400/50 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium text-emerald-100 shadow-xl max-w-md text-center">
            {hud.lastConsumeMessage}
          </div>
        )}

        {/* UKRSIBBANK Glass Elevator Panel */}
        {hud.nearBankElevator && !hud.fightActive && !hud.romanceActive && (
          <div className="pointer-events-auto bg-[#0b1824]/95 border border-emerald-400/50 rounded-2xl px-4 py-3 shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-emerald-300 text-xs sm:text-sm font-semibold">
                <ArrowUpDown className="w-4 h-4 shrink-0" />
                <span>Лифт УкрСиббанка</span>
              </div>
              <span className="text-xs text-slate-300 tabular-nums">
                {hud.elevatorMoving ? 'Едет...' : `Этаж ${hud.elevatorFloor}`}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {([
                { floor: 1 as const, label: '1 эт. Холл' },
                { floor: 2 as const, label: '2 эт. Офис' },
                { floor: 6 as const, label: '6 эт. Смотровая' },
              ]).map((f) => {
                const isCurrent = hud.elevatorFloor === f.floor && !hud.elevatorMoving;
                return (
                  <button
                    key={f.floor}
                    type="button"
                    disabled={hud.elevatorMoving}
                    onClick={() => onSelectElevatorFloor(f.floor)}
                    className={`px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-emerald-500 text-slate-950 border-emerald-200'
                        : f.floor === 6
                          ? 'bg-rose-500/25 border-rose-400/45 text-rose-100 hover:bg-rose-500/40'
                          : 'bg-white/10 border-white/20 text-slate-100 hover:bg-emerald-500/25 hover:border-emerald-300/60'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Gas Station & Auto Paint Panel */}
        {hud.nearGasStation && !hud.fightActive && !hud.romanceActive && (
          <div className="pointer-events-auto bg-[#0c1628]/95 border border-sky-400/50 rounded-2xl px-4 py-3 shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sky-300 text-xs sm:text-sm font-semibold">
                <Paintbrush className="w-4 h-4 shrink-0" />
                <span>АЗС и СТО «Поділ»</span>
              </div>
              <span className="text-xs text-slate-300 tabular-nums">Бак: {hud.fuelPct}%</span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRefuelCar}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                <Fuel className="w-3.5 h-3.5" />
                <span>Полный бак · 80 ₴</span>
              </button>
              <span className="text-[11px] text-slate-300">Покраска (100 ₴):</span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {CAR_PAINTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onPaintCar(p.id)}
                  title={p.label}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
                    hud.carPaintId === p.id
                      ? 'border-amber-300 bg-white/15 text-white'
                      : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                    style={{ backgroundColor: p.css }}
                  />
                  <span>{p.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>

            <div className="mt-2.5 pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-300 mr-1">Неон (60 ₴):</span>
              {([
                { id: 'none' as NeonColorId, label: 'Выкл' },
                { id: 'cyan' as NeonColorId, label: 'Циан' },
                { id: 'rose' as NeonColorId, label: 'Роза' },
                { id: 'amber' as NeonColorId, label: 'Янтарь' },
                { id: 'emerald' as NeonColorId, label: 'Изумруд' },
              ]).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onSetCarTuning({ ...hud.carTuning, neonColor: n.id })}
                  className={`px-2 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                    hud.carTuning.neonColor === n.id
                      ? 'border-sky-300 bg-sky-500/30 text-white'
                      : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {n.label}
                </button>
              ))}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onSetCarTuning({ ...hud.carTuning, tintedWindows: !hud.carTuning.tintedWindows })
                }
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                  hud.carTuning.tintedWindows
                    ? 'border-amber-300 bg-amber-500/30 text-white'
                    : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/15'
                }`}
              >
                Тонировка {hud.carTuning.tintedWindows ? '✓' : ''}
              </button>
              <button
                type="button"
                onClick={() =>
                  onSetCarTuning({ ...hud.carTuning, sportRims: !hud.carTuning.sportRims })
                }
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                  hud.carTuning.sportRims
                    ? 'border-amber-300 bg-amber-500/30 text-white'
                    : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/15'
                }`}
              >
                Золотые диски {hud.carTuning.sportRims ? '✓' : ''}
              </button>
              <button
                type="button"
                onClick={() =>
                  onSetCarTuning({ ...hud.carTuning, roofTree: !hud.carTuning.roofTree })
                }
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer ${
                  hud.carTuning.roofTree
                    ? 'border-emerald-300 bg-emerald-500/30 text-white'
                    : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/15'
                }`}
              >
                Ёлка на крыше {hud.carTuning.roofTree ? '✓' : ''}
              </button>
            </div>
          </div>
        )}

        {/* Interactive Shop / Bank Shift Card */}
        {hud.activeShop && !hud.fightActive && !hud.romanceActive && (
          <div className="pointer-events-auto bg-[#0c1628]/95 border border-amber-400/45 rounded-2xl px-4 py-3 shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-300 text-xs sm:text-sm font-semibold">
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>{hud.activeShop.title}</span>
              </div>
              <span className="text-[11px] text-slate-300">
                Касса: {hud.activeShop.cashierName}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {hud.activeShop.items.map((item) => {
                const isSalary = item.price < 0;
                const cantAfford = item.price > 0 && hud.money < item.price;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onBuyShopItem(item.id)}
                    className={`flex flex-col items-start justify-between p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      isSalary
                        ? 'bg-emerald-600/30 border-emerald-400/45 hover:bg-emerald-600/45 text-emerald-100'
                        : cantAfford
                          ? 'bg-white/5 border-white/10 text-slate-400'
                          : 'bg-white/10 border-white/20 hover:bg-amber-400/20 hover:border-amber-300/60 text-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold leading-snug">
                      {item.kind === 'drink' ? (
                        <Coffee className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      ) : item.kind === 'food' ? (
                        <Utensils className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      ) : null}
                      <span>{item.name}</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between w-full text-[11px] font-bold tabular-nums">
                      <span className={isSalary ? 'text-emerald-300' : 'text-amber-300'}>
                        {isSalary
                          ? `+${Math.abs(item.price)} ₴`
                          : item.price === 0
                            ? 'Бесплатно'
                            : `${item.price} ₴`}
                      </span>
                      {item.hpRestore > 0 && (
                        <span className="text-sky-300">+{item.hpRestore}%</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Fight HUD Card */}
        {hud.fightActive && (
          <div className="pointer-events-auto bg-[#1b0f14]/95 border border-amber-400/50 rounded-2xl px-4 py-3 shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
                <Swords className="w-4 h-4 shrink-0" />
                <span>Поединок с Настей</span>
              </div>
              <button
                type="button"
                onClick={onStopFight}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-slate-200 cursor-pointer"
              >
                Помириться
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-3 text-xs tabular-nums">
              <div>
                <div className="flex justify-between text-sky-200 mb-1 font-medium">
                  <span>Никита</span>
                  <span>{hud.nikitaHp} HP</span>
                </div>
                <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-sky-400 transition-all duration-150"
                    style={{ width: `${hud.nikitaHp}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-rose-200 mb-1 font-medium">
                  <span>Настя</span>
                  <span>{hud.nastyaHp} HP</span>
                </div>
                <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-rose-500 transition-all duration-150"
                    style={{ width: `${hud.nastyaHp}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2">
              <p className="text-xs text-slate-200">
                {hud.fightOutcome === 'nikita_won'
                  ? 'Настя: «Всё-всё, сдаюсь, Никита!»'
                  : hud.fightOutcome === 'nastya_won'
                    ? 'Настя победила: «Ха, не зли меня!»'
                    : 'Подходите ближе и бейте (F)!'}
              </p>
              {hud.fightOutcome === 'ongoing' && (
                <button
                  type="button"
                  onClick={onPunchNastya}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 active:scale-95 transition-all whitespace-nowrap cursor-pointer shadow-md"
                >
                  Ударить (F)
                </button>
              )}
            </div>
          </div>
        )}

        {/* Romantic Dialogue / Kiss Card */}
        {(hud.romanceActive || hud.kissActive) && !hud.fightActive && (
          <div className="pointer-events-auto bg-[#1a0d16]/95 border border-rose-400/45 rounded-2xl px-4 py-3 shadow-2xl max-w-sm w-full">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-rose-300 text-xs font-semibold">
                <Heart className="w-4 h-4 fill-rose-500 text-rose-500 shrink-0" />
                <span>
                  {hud.kissActive
                    ? 'Никита и Настя · Смотровая крыша УкрСиббанка'
                    : 'Никита и Настя · Зимний Киев'}
                </span>
              </div>
              <button
                type="button"
                onClick={onDismissRomance}
                aria-label="Закрыть"
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-2 text-sm sm:text-base font-semibold text-white">
              {hud.kissActive
                ? 'Никита нежно целует Настю на крыше!'
                : 'Никита: «Я тебя люблю!»'}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-rose-200">
              {hud.kissActive
                ? 'Настя обнимает Никиту: «Какой красивый вид на Подол…»'
                : 'Настя улыбается: «И я тебя люблю, Никита!»'}
            </p>
          </div>
        )}

        {/* Contextual Action Prompts */}
        {(hud.nearNastya ||
          hud.nastyaFollowing ||
          hud.nearMetroTrain !== null ||
          hud.onIceRink ||
          hud.nearCinemaScreen ||
          hud.nearFishingSpot ||
          hud.nearBikeRack ||
          hud.isRidingBike ||
          hud.nearCampfire ||
          hud.nearWorkout ||
          hud.nearSwing ||
          hud.isSwinging ||
          hud.nearHotTub ||
          hud.nearSnowSlide ||
          hud.nearSnowballBooth ||
          hud.nearRaceStart ||
          hud.nearShipWheel ||
          hud.isSailingShip ||
          hud.nearSnowmobile ||
          hud.isRidingSnowmobile ||
          hud.nearBus ||
          hud.isRidingBus ||
          hud.nearTram ||
          hud.isRidingTram ||
          hud.nearFireworks ||
          hud.nearBench ||
          hud.isSittingBench ||
          hud.nearSnowmanSpot ||
          hud.nearMemorialBell ||
          hud.nearPlanetarium ||
          hud.nearDeliveryCounter ||
          hud.nearDeliveryDropoff ||
          hud.nearHotelLift ||
          hud.nearMaidanStage ||
          hud.concertPlaying ||
          hud.nearFountainToggle ||
          hud.nearCarousel ||
          hud.isRidingCarousel ||
          hud.nearPhotoBooth ||
          hud.nearDartBooth ||
          hud.nearZipline ||
          hud.nearSkiJump ||
          hud.nearHuskyPaddock ||
          hud.nearSled ||
          hud.isRidingSled ||
          hud.nearAirboat ||
          hud.isRidingAirboat ||
          hud.nearDeerFeeder ||
          hud.nearHockeyPuck ||
          hud.nearMazeChest ||
          hud.taxiAvailable ||
          hud.nearWheel ||
          hud.isRidingWheel ||
          hud.canBoardCar !== null ||
          hud.isRidingFunicular ||
          hud.canEnterCar ||
          hud.isDrivingCar) && (
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
            {hud.nearHotelLift && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleHotelLift}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-500 text-slate-950 border border-amber-200 hover:bg-amber-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <ArrowUpDown className="w-4 h-4 shrink-0" />
                <span>
                  {hud.hotelBalconyFloor === 5
                    ? 'Спуститься с балкона «Україна» (E)'
                    : 'Лифт на балкон «Україна» 5 эт. (E)'}
                </span>
              </button>
            )}

            {hud.nearMaidanStage && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleConcert}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                  hud.concertPlaying
                    ? 'bg-rose-500 text-white border-rose-200 hover:bg-rose-400'
                    : 'bg-indigo-600 text-white border-indigo-300 hover:bg-indigo-500'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{hud.concertPlaying ? 'Остановить концерт (E)' : 'Включить концерт на Майдані (E)'}</span>
              </button>
            )}

            {hud.concertPlaying && !hud.isDrivingCar && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleDance}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                  hud.isDancing
                    ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                    : 'bg-pink-600 text-white border-pink-300 hover:bg-pink-500'
                }`}
              >
                <Heart className="w-4 h-4 shrink-0" />
                <span>{hud.isDancing ? 'Закончить танец' : 'Танцевать с Настей'}</span>
              </button>
            )}

            {hud.nearFountainToggle && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleFountain}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cyan-500 text-slate-950 border border-cyan-200 hover:bg-cyan-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Подсветка фонтана: {hud.fountainModeLabel} (E)</span>
              </button>
            )}

            {(hud.nearCarousel || hud.isRidingCarousel) && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleCarousel}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                  hud.isRidingCarousel
                    ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                    : 'bg-rose-600 text-white border-rose-300 hover:bg-rose-500'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{hud.isRidingCarousel ? 'Сойти с карусели (E)' : 'Прокатиться на карусели (E)'}</span>
              </button>
            )}

            {hud.nearPhotoBooth && !hud.fightActive && (
              <button
                type="button"
                onClick={onTakeBoothPhoto}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-rose-500 text-white border border-rose-200 hover:bg-rose-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span>Сделать ретро-фото в будке (E)</span>
              </button>
            )}

            {hud.nearDartBooth && !hud.fightActive && (
              <button
                type="button"
                onClick={onThrowDart}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-500 text-slate-950 border border-amber-200 hover:bg-amber-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Бросить дротик по шарикам (E)</span>
              </button>
            )}

            {hud.nearZipline && !hud.fightActive && (
              <button
                type="button"
                onClick={onStartZipline}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-500 text-slate-950 border border-emerald-200 hover:bg-emerald-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Прыгнуть на зиплайн (E)</span>
              </button>
            )}

            {hud.nearSkiJump && !hud.fightActive && (
              <button
                type="button"
                onClick={onStartSkiJump}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-sky-500 text-white border border-sky-200 hover:bg-sky-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Snowflake className="w-4 h-4 shrink-0" />
                <span>Прыжок с лыжного трамплина (E)</span>
              </button>
            )}

            {hud.nearHuskyPaddock && !hud.fightActive && (
              <button
                type="button"
                onClick={onPetHuskies}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-sky-600 text-white border border-sky-300 hover:bg-sky-500 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Heart className="w-4 h-4 shrink-0" />
                <span>Погладить хаски (E)</span>
              </button>
            )}

            {(hud.nearSled || hud.isRidingSled) && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleSled}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                  hud.isRidingSled
                    ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                    : 'bg-emerald-600 text-white border-emerald-300 hover:bg-emerald-500'
                }`}
              >
                <Snowflake className="w-4 h-4 shrink-0" />
                <span>{hud.isRidingSled ? 'Сойти с упряжки хаски (E)' : 'Упряжка с хаски (E)'}</span>
              </button>
            )}

            {(hud.nearAirboat || hud.isRidingAirboat) && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleAirboat}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                  hud.isRidingAirboat
                    ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                    : 'bg-cyan-600 text-white border-cyan-300 hover:bg-cyan-500'
                }`}
              >
                <Ship className="w-4 h-4 shrink-0" />
                <span>{hud.isRidingAirboat ? 'Выйти из аэроглиссера (E)' : 'Сесть в аэроглиссер (E)'}</span>
              </button>
            )}

            {hud.nearDeerFeeder && !hud.fightActive && (
              <button
                type="button"
                onClick={onFeedDeer}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-600 text-white border border-amber-300 hover:bg-amber-500 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Heart className="w-4 h-4 shrink-0" />
                <span>Покормить оленей и белок (E)</span>
              </button>
            )}

            {hud.nearHockeyPuck && !hud.fightActive && (
              <button
                type="button"
                onClick={onShootPuck}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-sky-500 text-white border border-sky-200 hover:bg-sky-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Snowflake className="w-4 h-4 shrink-0" />
                <span>Бросок шайбы по воротам (E)</span>
              </button>
            )}

            {hud.nearMazeChest && !hud.mazeChestOpened && !hud.fightActive && (
              <button
                type="button"
                onClick={onOpenMazeChest}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-400 text-slate-950 border border-amber-200 hover:bg-amber-300 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Открыть сундук лабиринта +200₴ (E)</span>
              </button>
            )}

            {hud.taxiAvailable && hud.isDrivingCar && !hud.taxiActive && (
              <button
                type="button"
                onClick={onToggleTaxiJob}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-400 text-slate-950 border border-amber-200 hover:bg-amber-300 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Car className="w-4 h-4 shrink-0" />
                <span>Взять пассажира в такси +220₴ (E)</span>
              </button>
            )}
            {hud.nearDeliveryCounter && !hud.deliveryActive && !hud.fightActive && (
              <button
                type="button"
                onClick={onAcceptDelivery}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-500 text-slate-950 border border-amber-200 hover:bg-amber-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Package className="w-4 h-4 shrink-0" />
                <span>Взять заказ на доставку (+₴)</span>
              </button>
            )}

            {hud.nearDeliveryDropoff && !hud.fightActive && (
              <button
                type="button"
                onClick={onCompleteDelivery}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-400 text-slate-950 border border-emerald-200 hover:bg-emerald-300 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Package className="w-4 h-4 shrink-0" />
                <span>Отдать доставку (E)</span>
              </button>
            )}

            {(hud.nearShipWheel || hud.isSailingShip) && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleShipCruise}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                  hud.isSailingShip
                    ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                    : 'bg-sky-600 text-white border-sky-300 hover:bg-sky-500'
                }`}
              >
                <Ship className="w-4 h-4 shrink-0" />
                <span>{hud.isSailingShip ? 'Выйти на причал (E)' : 'Круиз на теплоходе «Каштан» (E)'}</span>
              </button>
            )}

            {(hud.nearSnowmobile || hud.isRidingSnowmobile) && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleSnowmobile}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                  hud.isRidingSnowmobile
                    ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                    : 'bg-rose-600 text-white border-rose-300 hover:bg-rose-500'
                }`}
              >
                <Snowflake className="w-4 h-4 shrink-0" />
                <span>{hud.isRidingSnowmobile ? 'Слезть со снегохода (E)' : 'Сесть на снегоход (E)'}</span>
              </button>
            )}

            {(hud.nearBus || hud.isRidingBus) && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleBus}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                  hud.isRidingBus
                    ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                    : 'bg-sky-500 text-white border-sky-200 hover:bg-sky-400'
                }`}
              >
                <Bus className="w-4 h-4 shrink-0" />
                <span>{hud.isRidingBus ? 'Выйти из автобуса №62 (E)' : 'Сесть в автобус №62 (E)'}</span>
              </button>
            )}

            {(hud.nearTram || hud.isRidingTram) && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleTram}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                  hud.isRidingTram
                    ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                    : 'bg-red-600 text-white border-amber-300 hover:bg-red-500'
                }`}
              >
                <TrainFront className="w-4 h-4 shrink-0" />
                <span>{hud.isRidingTram ? 'Выйти из трамвая №14 (E)' : 'Новогодний трамвай №14 (E)'}</span>
              </button>
            )}

            {hud.nearFireworks && !hud.fightActive && (
              <button
                type="button"
                onClick={onLaunchFirework}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-500 text-slate-950 border border-amber-200 hover:bg-amber-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Запустить салют (E)</span>
              </button>
            )}

            {hud.nearSnowmanSpot && !hud.fightActive && (
              <button
                type="button"
                onClick={onBuildSnowmanStep}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cyan-500 text-slate-950 border border-cyan-200 hover:bg-cyan-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Snowflake className="w-4 h-4 shrink-0" />
                <span>Лепить снеговика ({hud.snowmanStage}/4) (E)</span>
              </button>
            )}

            {hud.nearMemorialBell && !hud.fightActive && (
              <button
                type="button"
                onClick={onRingMemorialBell}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-600 text-white border border-amber-300 hover:bg-amber-500 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Bell className="w-4 h-4 shrink-0" />
                <span>Ударить в Дзвін Пам’яті (E)</span>
              </button>
            )}

            {hud.nearPlanetarium && !hud.fightActive && (
              <button
                type="button"
                onClick={onTriggerStarShow}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 text-white border border-indigo-300 hover:bg-indigo-500 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{hud.starShowActive ? 'Зоряне шоу триває ✨ (E)' : 'Запустити Зоряне шоу (E)'}</span>
              </button>
            )}

            {(hud.nearBench || hud.isSittingBench) && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleSitBench}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                  hud.isSittingBench
                    ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                    : 'bg-emerald-600 text-white border-emerald-300 hover:bg-emerald-500'
                }`}
              >
                <Heart className="w-4 h-4 shrink-0" />
                <span>{hud.isSittingBench ? 'Встать со скамейки (E)' : 'Присесть на скамейку (E)'}</span>
              </button>
            )}
            {hud.nearSnowSlide && !hud.isSlidingTube && !hud.fightActive && (
              <button
                type="button"
                onClick={onStartSnowSlide}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cyan-500 text-slate-950 border border-cyan-200 hover:bg-cyan-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Snowflake className="w-4 h-4 shrink-0" />
                <span>Скатиться с тюбинг-горки (E)</span>
              </button>
            )}

            {hud.nearSnowballBooth && !hud.fightActive && (
              <button
                type="button"
                onClick={onThrowSnowball}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-rose-500 text-white border border-rose-200 hover:bg-rose-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Snowflake className="w-4 h-4 shrink-0" />
                <span>Бросить снежок в тире (E)</span>
              </button>
            )}

            {hud.nearRaceStart && !hud.raceActive && !hud.fightActive && (
              <button
                type="button"
                onClick={onStartWaterfrontRace}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-400 text-slate-950 border border-amber-200 hover:bg-amber-300 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Car className="w-4 h-4 shrink-0" />
                <span>Старт гонки по Набережной (E)</span>
              </button>
            )}
            {hud.nearFishingSpot && !hud.isFishing && !hud.fightActive && (
              <button
                type="button"
                onClick={onStartFishing}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-sky-600 text-white border border-sky-300 hover:bg-sky-500 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Fish className="w-4 h-4 shrink-0" />
                <span>Порыбачить у лунки (E)</span>
              </button>
            )}

            {hud.isRidingBike ? (
              <>
                <button
                  type="button"
                  onClick={onRingBikeBell}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-sky-500 text-white border border-sky-300 hover:bg-sky-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>Звонок (R)</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleRideBike}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-400 text-slate-950 border border-amber-200 hover:bg-amber-300 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
                >
                  <Bike className="w-4 h-4 shrink-0" />
                  <span>Слезть с велика (E)</span>
                </button>
              </>
            ) : (
              hud.nearBikeRack &&
              !hud.fightActive &&
              !hud.isDrivingCar && (
                <button
                  type="button"
                  onClick={onToggleRideBike}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-500 text-slate-950 border border-emerald-200 hover:bg-emerald-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
                >
                  <Bike className="w-4 h-4 shrink-0" />
                  <span>Взять велосипед (E)</span>
                </button>
              )
            )}

            {hud.nearCampfire && !hud.fightActive && (
              <button
                type="button"
                onClick={onWarmAtCampfire}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-orange-500 text-white border border-orange-300 hover:bg-orange-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Flame className="w-4 h-4 shrink-0" />
                <span>Погреться у костра (E)</span>
              </button>
            )}

            {hud.nearWorkout && !hud.fightActive && !hud.isSwinging && (
              <button
                type="button"
                onClick={onDoIslandWorkout}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-teal-600 text-white border border-teal-300 hover:bg-teal-500 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Dumbbell className="w-4 h-4 shrink-0" />
                <span>Разминка / Турник (E)</span>
              </button>
            )}

            {(hud.nearSwing || hud.isSwinging) && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleSwing}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                  hud.isSwinging
                    ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                    : 'bg-indigo-600 text-white border-indigo-300 hover:bg-indigo-500'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{hud.isSwinging ? 'Слезть с качелей (E)' : 'Качаться на качелях (E)'}</span>
              </button>
            )}

            {hud.nearHotTub && !hud.fightActive && (
              <button
                type="button"
                onClick={onUseHotTub}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cyan-600 text-white border border-cyan-300 hover:bg-cyan-500 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Flame className="w-4 h-4 shrink-0" />
                <span>Попариться в чане (E)</span>
              </button>
            )}

            {hud.onIceRink && !hud.fightActive && (
              <button
                type="button"
                onClick={onToggleSkateLoop}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                  hud.isSkatingLoop
                    ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                    : 'bg-sky-500 text-white border-sky-300 hover:bg-sky-400'
                }`}
              >
                <Snowflake className="w-4 h-4 shrink-0" />
                <span>{hud.isSkatingLoop ? 'Остановиться на льду (E)' : 'Кататься по кругу (E)'}</span>
              </button>
            )}

            {hud.nearCinemaScreen && !hud.watchingCinema && !hud.fightActive && (
              <button
                type="button"
                onClick={onStartCinemaShow}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-purple-600 text-white border border-purple-300 hover:bg-purple-500 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Film className="w-4 h-4 shrink-0" />
                <span>Смотреть фильм в зале (E)</span>
              </button>
            )}

            {hud.canKissNastya && (
              <button
                type="button"
                onClick={onKissNastya}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-rose-500 text-white border border-rose-200 hover:bg-rose-400 transition-colors whitespace-nowrap shadow-xl cursor-pointer"
              >
                <Heart className="w-4 h-4 fill-white shrink-0" />
                <span>Поцеловать Настю (K / E)</span>
              </button>
            )}

            {hud.nearNastya && !hud.romanceActive && !hud.fightActive && !hud.canKissNastya && (
              <>
                <button
                  type="button"
                  onClick={onInteractNastya}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-rose-500 text-white border border-rose-300 hover:bg-rose-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-white shrink-0" />
                  <span>Я тебя люблю (E)</span>
                </button>
                <button
                  type="button"
                  onClick={onStartFight}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-500 text-slate-950 border border-amber-300 hover:bg-amber-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
                >
                  <Swords className="w-4 h-4 shrink-0" />
                  <span>Подраться (F)</span>
                </button>
              </>
            )}

            {(hud.nearNastya || hud.nastyaFollowing) &&
              !hud.fightActive &&
              !hud.isDrivingCar &&
              !hud.isRidingFunicular &&
              !hud.isRidingWheel && (
                <>
                  <button
                    type="button"
                    onClick={onToggleHoldHands}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                      hud.holdingHands
                        ? 'bg-rose-500 text-white border-rose-200 hover:bg-rose-400'
                        : 'bg-pink-600/90 text-white border-pink-300 hover:bg-pink-500'
                    }`}
                  >
                    <Heart className="w-4 h-4 shrink-0" />
                    <span>{hud.holdingHands ? 'Отпустить руку (T)' : 'Взять за руку (T)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleFollowNastya}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                      hud.nastyaFollowing
                        ? 'bg-emerald-600 text-white border-emerald-300 hover:bg-emerald-500'
                        : 'bg-indigo-600 text-white border-indigo-300 hover:bg-indigo-500'
                    }`}
                  >
                    <UserPlus className="w-4 h-4 shrink-0" />
                    <span>{hud.nastyaFollowing ? 'Отпустить Настю (G)' : 'Позвать с собой (G)'}</span>
                  </button>
                </>
              )}

            {hud.nearMetroTrain === 'poshtova' && !hud.isRidingMetro && (
              <>
                <button
                  type="button"
                  onClick={() => onRideMetroTrain('kontraktova')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500 text-slate-950 border border-emerald-200 hover:bg-emerald-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
                >
                  <TrainFront className="w-4 h-4 shrink-0" />
                  <span>До Контрактовой (E)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRideMetroTrain('maidan')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-sky-500 text-white border border-sky-200 hover:bg-sky-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
                >
                  <TrainFront className="w-4 h-4 shrink-0" />
                  <span>До Майдана Незалежності</span>
                </button>
              </>
            )}

            {(hud.nearMetroTrain === 'kontraktova' || hud.nearMetroTrain === 'maidan') &&
              !hud.isRidingMetro && (
                <button
                  type="button"
                  onClick={() => onRideMetroTrain('poshtova')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500 text-slate-950 border border-emerald-200 hover:bg-emerald-400 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
                >
                  <TrainFront className="w-4 h-4 shrink-0" />
                  <span>Ехать до Почтовой площади (E)</span>
                </button>
              )}

            {hud.isRidingWheel ? (
              <button
                type="button"
                onClick={onToggleWheel}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-amber-400 text-slate-950 border border-amber-300 hover:bg-amber-300 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <FerrisWheel className="w-4 h-4 shrink-0" />
                <span>Слезть с колеса (E)</span>
              </button>
            ) : hud.nearWheel ? (
              <button
                type="button"
                onClick={onToggleWheel}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-amber-400 text-slate-950 border border-amber-300 hover:bg-amber-300 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <FerrisWheel className="w-4 h-4 shrink-0" />
                <span>Сесть на колесо (E)</span>
              </button>
            ) : null}

            {hud.isDrivingCar ? (
              <>
                <button
                  type="button"
                  onClick={onCycleRadio}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                    hud.radioStationIdx > 0
                      ? 'bg-sky-500 text-white border-sky-300 hover:bg-sky-400'
                      : 'bg-[#0b1322]/90 text-slate-200 border-white/25 hover:bg-white/15'
                  }`}
                >
                  <Radio className="w-4 h-4 shrink-0" />
                  <span>{hud.radioStationName} (R)</span>
                </button>
                <button
                  type="button"
                  onClick={onCycleHeadlights}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg cursor-pointer ${
                    hud.headlightMode === 2
                      ? 'bg-amber-300 text-slate-950 border-white'
                      : hud.headlightMode === 1
                        ? 'bg-amber-500/30 text-amber-100 border-amber-300/50'
                        : 'bg-[#0b1322]/90 text-slate-300 border-white/25'
                  }`}
                >
                  <Lightbulb className="w-4 h-4 shrink-0" />
                  <span>{headlightLabel} (L)</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleCar}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-400 text-slate-950 border border-amber-300 hover:bg-amber-300 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
                >
                  <Car className="w-4 h-4 shrink-0" />
                  <span>Выйти из авто (E)</span>
                </button>
              </>
            ) : hud.canEnterCar ? (
              <button
                type="button"
                onClick={onToggleCar}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-400 text-slate-950 border border-emerald-300 hover:bg-emerald-300 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <Car className="w-4 h-4 shrink-0" />
                <span>Сесть в машину (E)</span>
              </button>
            ) : hud.isRidingFunicular ? (
              <button
                type="button"
                onClick={onToggleRide}
                disabled={!canExitFunicular}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap shadow-lg ${
                  canExitFunicular
                    ? 'bg-amber-400 text-slate-950 border-amber-300 hover:bg-amber-300 cursor-pointer'
                    : 'bg-[#0b1322]/90 text-slate-200 border-white/20 cursor-default'
                }`}
              >
                {canExitFunicular ? 'Выйти на станции (E)' : `В пути · ${phaseLabel}`}
              </button>
            ) : hud.canBoardCar !== null ? (
              <button
                type="button"
                onClick={onToggleRide}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-amber-400 text-slate-950 border border-amber-300 hover:bg-amber-300 transition-colors whitespace-nowrap shadow-lg cursor-pointer"
              >
                <TrainFront className="w-4 h-4 shrink-0" />
                <span>Сесть в фуникулёр (E)</span>
              </button>
            ) : null}
          </div>
        )}

        {/* Mobile / Touch Virtual Thumbstick */}
        <div
          ref={padRef}
          onPointerDown={(e) => {
            e.stopPropagation();
            joyPointerId.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateJoystick(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (joyPointerId.current !== e.pointerId) return;
            e.stopPropagation();
            updateJoystick(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            if (joyPointerId.current === e.pointerId) {
              e.stopPropagation();
              resetJoystick();
            }
          }}
          onPointerCancel={resetJoystick}
          aria-label={hud.isDrivingCar ? 'Руль и газ' : 'Джойстик ходьбы'}
          className="pointer-events-auto fixed left-4 bottom-28 sm:bottom-32 w-24 h-24 rounded-full bg-[#0b1322]/75 border border-white/20 flex items-center justify-center touch-none cursor-grab active:cursor-grabbing md:opacity-75 hover:opacity-100 transition-opacity"
        >
          <div
            className="w-10 h-10 rounded-full bg-slate-100/90 border border-white shadow-md pointer-events-none"
            style={{
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
          />
        </div>

        {/* Mobile / Touch Gas & Brake Pedals */}
        {hud.isDrivingCar && (
          <div className="pointer-events-auto fixed right-4 bottom-28 sm:bottom-32 flex items-center gap-2.5">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                joystickRef.current.pedalThrottle = -1;
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                joystickRef.current.pedalThrottle = 0;
              }}
              onPointerCancel={() => {
                joystickRef.current.pedalThrottle = 0;
              }}
              className="w-14 h-16 rounded-xl bg-rose-600/85 border border-rose-300/40 text-xs font-bold text-white active:bg-rose-500 touch-none cursor-pointer shadow-lg"
            >
              Тормоз
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                joystickRef.current.pedalThrottle = 1;
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                joystickRef.current.pedalThrottle = 0;
              }}
              onPointerCancel={() => {
                joystickRef.current.pedalThrottle = 0;
              }}
              className="w-14 h-20 rounded-xl bg-emerald-600/90 border border-emerald-300/40 text-xs font-bold text-white active:bg-emerald-500 touch-none cursor-pointer shadow-lg"
            >
              Газ
            </button>
          </div>
        )}

        {/* Collapsible Bottom Control Dock */}
        <div className="pointer-events-auto flex flex-col items-center w-full max-w-[980px]">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="mb-1.5 flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0b1322]/90 border border-white/15 text-xs font-medium text-slate-200 hover:text-white hover:bg-[#142036] transition-colors cursor-pointer whitespace-nowrap"
          >
            {collapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Показать панель</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Скрыть панель (H)</span>
              </>
            )}
          </button>

          {!collapsed && (
            <div className="w-full bg-[#0b1322]/90 border border-white/15 rounded-2xl p-2.5 sm:p-3 shadow-2xl flex flex-col gap-2">
              {/* Row 1: Landmark Quick Destinations */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <span className="text-xs text-slate-400 px-1.5 whitespace-nowrap shrink-0">
                  Локации:
                </span>
                {LANDMARKS.map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => onTeleport(lm.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      lm.id === 'ukrsibbank' ||
                      lm.id === 'bank_rooftop' ||
                      lm.id === 'trukhaniv' ||
                      lm.id === 'trukhaniv_sport' ||
                      lm.id === 'trukhaniv_husky' ||
                      lm.id === 'sofia_square'
                        ? 'bg-emerald-600/30 text-emerald-200 border border-emerald-400/35 hover:bg-emerald-600/45'
                        : lm.id === 'nastya'
                          ? 'bg-rose-600/35 text-rose-200 border border-rose-400/35 hover:bg-rose-600/50'
                          : lm.id === 'gas_station' ||
                              lm.id === 'ice_rink' ||
                              lm.id === 'pedestrian_bridge' ||
                              lm.id === 'fishing_pier' ||
                              lm.id === 'river_port' ||
                              lm.id === 'glass_bridge' ||
                              lm.id === 'globus_mall' ||
                              lm.id === 'trukhaniv_hockey'
                            ? 'bg-sky-600/30 text-sky-200 border border-sky-400/35 hover:bg-sky-600/45'
                            : lm.id === 'museum' || lm.id === 'cinema' || lm.id === 'auto_salon' || lm.id === 'glavposhtamt'
                              ? 'bg-indigo-600/30 text-indigo-200 border border-indigo-400/35 hover:bg-indigo-600/45'
                              : lm.id === 'ferris' || lm.id === 'cafe' || lm.id === 'xmas_fair' || lm.id === 'hotel_ukraine' || lm.id === 'golden_gate'
                                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/35 hover:bg-amber-500/40'
                                : 'bg-white/10 text-slate-100 hover:bg-white/20'
                    }`}
                  >
                    {lm.label}
                  </button>
                ))}
              </div>

              {/* Row 2: Car, Funicular & Environment Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleCar}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      hud.isDrivingCar
                        ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                        : 'bg-emerald-600 text-white hover:bg-emerald-500'
                    }`}
                  >
                    <Car className="w-3.5 h-3.5 shrink-0" />
                    <span>{hud.isDrivingCar ? 'Выйти из авто' : 'Сесть в авто'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onCallFunicular}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <TrainFront className="w-3.5 h-3.5 shrink-0" />
                    <span>Фуникулёр</span>
                  </button>

                  <div className="hidden md:flex items-center gap-2 text-xs text-slate-300 tabular-nums">
                    <span className="whitespace-nowrap">{phaseLabel}</span>
                    <div className="w-16 h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full bg-amber-400 transition-transform duration-150"
                        style={{
                          width: '100%',
                          transform: `translateX(${(hud.funicularT - 1) * 100}%)`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onTogglePhotoMode}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      hud.photoMode
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white/10 text-slate-100 hover:bg-white/20'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5 shrink-0" />
                    <span>Фото (P)</span>
                  </button>

                  <button
                    type="button"
                    onClick={onTogglePerspective}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 text-slate-100 hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>{perspective === 'first' ? '1-е лицо' : '3-е лицо'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleTimeOfDay}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 text-slate-100 hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {timeOfDay === 'dusk' ? (
                      <>
                        <Moon className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                        <span>Сумерки</span>
                      </>
                    ) : (
                      <>
                        <Sun className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                        <span>День</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleSound}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      soundEnabled
                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    {soundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{soundEnabled ? 'Звук вкл' : 'Звук'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
