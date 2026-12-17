import * as THREE from 'three';
import type { KyivTextureLibrary } from './textures';
import type { LandmarkPoint } from '../types/scene';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY?: number;
  maxY?: number;
}

export const LANDMARKS: LandmarkPoint[] = [
  { id: 'metro', label: 'Метро', position: [6, 0, 7.5], yaw: 0 },
  { id: 'plaza', label: 'Площадь', position: [14, 0, 2], yaw: Math.PI * 0.6 },
  { id: 'nastya', label: 'Настя', position: [12.8, 0, 4.2], yaw: -Math.PI * 0.72 },
  { id: 'xmas_fair', label: 'Ярмарка', position: [4.5, 0, -14], yaw: 0 },
  { id: 'river_port', label: 'Річ. вокзал', position: [33.2, 0, -18], yaw: -Math.PI * 0.5 },
  { id: 'auto_salon', label: 'Автосалон', position: [3.6, 0, -76], yaw: -Math.PI * 0.5 },
  { id: 'glass_bridge', label: 'Скл. міст', position: [-74.5, 26, -20], yaw: 0 },
  { id: 'cafe', label: 'Кофейня', position: [-7.5, 0, 29], yaw: Math.PI * 0.5 },
  { id: 'market', label: 'Маркет', position: [-7.5, 0, 65.5], yaw: Math.PI * 0.5 },
  { id: 'bakery', label: 'Пекарня', position: [4.5, 0, 65.5], yaw: -Math.PI * 0.5 },
  { id: 'sahaidachnoho', label: 'Сагайдачного', position: [-2, 0, 34], yaw: Math.PI },
  { id: 'lower_funicular', label: 'Фуникулёр', position: [-12.5, 0, -4], yaw: Math.PI * 0.5 },
  { id: 'upper_viewpoint', label: 'Смотровая', position: [-75, 26, -12], yaw: -Math.PI * 0.5 },
  { id: 'ukrsibbank', label: 'Андріївська 2/12', position: [13.5, 0, 88.5], yaw: Math.PI },
  { id: 'bank_rooftop', label: '6 эт. Крыша', position: [13.5, 27.6, 108.5], yaw: 0 },
  { id: 'gas_station', label: 'АЗС / СТО', position: [4.2, 0, 136], yaw: -Math.PI * 0.5 },
  { id: 'kontraktova', label: 'Контрактовая', position: [-2, 0, 198], yaw: Math.PI },
  { id: 'ferris', label: 'Колесо', position: [-14.5, 0, 217.5], yaw: Math.PI },
  { id: 'museum', label: 'Музей Києва', position: [4.8, 0, 266], yaw: -Math.PI * 0.5 },
  { id: 'ice_rink', label: 'Ковзанка', position: [-7.2, 0, 266], yaw: Math.PI * 0.5 },
  { id: 'cinema', label: 'Кінотеатр', position: [-29.0, 0, 266], yaw: Math.PI * 0.5 },
  { id: 'pedestrian_bridge', label: 'Міст Дніпро', position: [31.5, 0, 5.0], yaw: -Math.PI * 0.5 },
  { id: 'trukhaniv', label: 'Труханів острів', position: [154, 0, 5.0], yaw: -Math.PI * 0.5 },
  { id: 'fishing_pier', label: 'Рыбалка', position: [148.5, 0.1, 42], yaw: Math.PI * 0.5 },
  { id: 'trukhaniv_sport', label: 'Спортпарк', position: [162, 0, 56], yaw: -Math.PI * 0.5 },
  { id: 'maidan', label: 'Майдан Незалежності', position: [-8, 0, -184], yaw: Math.PI },
  { id: 'alley_heroes', label: 'Алея Героїв', position: [-88, 12, -215], yaw: Math.PI * 0.5 },
  { id: 'andriivskyi', label: 'Андріївський узвіз', position: [-30.5, 0.05, 68], yaw: Math.PI * 0.5 },
  { id: 'st_andrew', label: 'Андріївська церква', position: [-86, 18, 68], yaw: Math.PI * 0.5 },
  { id: 'conservatory', label: 'Оранжерея', position: [8.5, 0, -226], yaw: -Math.PI * 0.5 },
  { id: 'planetarium', label: 'Планетарій', position: [-29.0, 0, 219], yaw: Math.PI * 0.5 },
  { id: 'glavposhtamt', label: 'Головпоштамт', position: [9.5, 0, -180.5], yaw: -Math.PI * 0.5 },
  { id: 'hotel_ukraine', label: 'Готель Україна', position: [-8.0, 4.2, -234.0], yaw: Math.PI },
  { id: 'globus_mall', label: 'ТЦ Глобус', position: [-23.0, 0, -171.0], yaw: 0 },
  { id: 'sofia_square', label: 'Софійська пл.', position: [-132.0, 18.0, 68.0], yaw: Math.PI * 0.5 },
  { id: 'golden_gate', label: 'Золоті Ворота', position: [-164.0, 18.0, 68.0], yaw: Math.PI * 0.5 },
  { id: 'trukhaniv_husky', label: 'Хаскі-парк', position: [164.0, 0, 34.0], yaw: -Math.PI * 0.5 },
  { id: 'trukhaniv_hockey', label: 'Хокей Дніпро', position: [145.5, -0.5, 17.5], yaw: Math.PI * 0.5 },
];

export function bridgeHeightAt(x: number): number {
  const t = THREE.MathUtils.clamp((x - 33.0) / 116.2, 0, 1);
  return Math.sin(t * Math.PI) * 5.2;
}

export function groundHeightAt(x: number, z: number, currentY = 0): number {
  // Pedestrian Bridge across the Dnieper (x: 33.0..149.2, z: 2.0..8.0)
  if (x >= 33.0 && x <= 149.2 && z >= 2.0 && z <= 8.0 && currentY > -1.0) {
    return bridgeHeightAt(x);
  }

  // Winter Cruise Ship "Каштан" & Boarding Gangway off River Port Waterfront Pier (x: 45.0..63.2, z: -28..-8)
  if (x >= 45.0 && x <= 52.8 && z >= -20.2 && z <= -15.8 && currentY > -1.3) {
    const gt = THREE.MathUtils.clamp((x - 45.0) / 7.8, 0, 1);
    return -0.5 * gt;
  }
  if (x >= 52.8 && x <= 63.2 && z >= -28.0 && z <= -8.0 && currentY > -1.6) {
    return -0.5;
  }

  // Trukhaniv Island Wooden Fishing Piers extending over the frozen Dnieper
  if (
    x >= 138.0 &&
    x <= 149.2 &&
    ((z >= 39.2 && z <= 44.8) || (z >= -30.8 && z <= -25.2))
  ) {
    return 0.1;
  }

  // Trukhaniv Island Wooden Lookout Tower Stairs & Viewing Deck (x: 150.6..155.4, z: 85.6..98.4, top y = 5.4)
  if (x >= 150.6 && x <= 155.4 && z >= 85.6 && z <= 98.4) {
    if (z <= 90.2) return 5.4;
    return THREE.MathUtils.clamp((98.2 - z) / 8.0, 0, 1) * 5.4;
  }

  // Trukhaniv Shore-to-Ice Wooden Stair Ramp -> Ice Hockey Rink & Airboat Dock
  if (x >= 138.0 && x <= 148.2 && z >= 15.0 && z <= 20.0 && currentY > -2.35) {
    const rt = THREE.MathUtils.clamp((148.0 - x) / 10.0, 0, 1);
    return -2.14 * rt;
  }

  // Frozen Dnieper Ice Snowmobile Ramp (x: 33.4..46.0, z: -36.5..-29.5) + Frozen Ice Plain
  if (x >= 33.4 && x <= 46.0 && z >= -36.5 && z <= -29.5 && currentY > -2.35) {
    const rt = THREE.MathUtils.clamp((x - 33.4) / 12.6, 0, 1);
    return -2.14 * rt;
  }
  if (x >= 36.2 && x <= 146.8 && z >= -245.0 && z <= 255.0 && currentY < -1.15) {
    return -2.14;
  }

  // Globus Underground Mall ("ТЦ Глобус", dome #1 stairs at x: -25.4..-20.6, z: -183.5..-171.5 -> hall y = -5.8)
  if (x >= -25.4 && x <= -20.6 && z >= -183.5 && z <= -171.5 && currentY > -5.5) {
    if (z >= -172.5) return 0;
    if (z > -182.8) {
      return -((-172.5 - z) / 10.3) * 5.8;
    }
    return -5.8;
  }
  if (currentY < -1.5 && x >= -32.2 && x <= -13.8 && z >= -204.2 && z <= -182.2) {
    return -5.8;
  }

  // Hotel "Україна" Snowy Hill Terrace & Panoramic Balcony (x: -17..1, z: -241.5..-227.0)
  if (x >= -15.5 && x <= -0.5 && z >= -236.5 && z <= -229.5 && currentY >= 11.5) {
    return 14.5;
  }
  if (x >= -17.0 && x <= 1.0 && z >= -241.5 && z <= -227.0) {
    if (z >= -232.8 && z <= -227.0 && x >= -12.5 && x <= -3.5) {
      const ht = THREE.MathUtils.clamp((-227.0 - z) / 5.8, 0, 1);
      return ht * 4.2;
    }
    if (z < -232.8 && (currentY >= 1.2 || (x >= -12.5 && x <= -3.5))) {
      return 4.2;
    }
  }

  // Maidan Nezalezhnosti Underground Metro Station #3 escalator & hall (y = -5.8)
  if (x >= 3.5 && x <= 9.6 && z >= -169.5 && z <= -160.8 && currentY > -5.5) {
    if (z <= -168.5) return 0;
    if (z < -161.1) {
      return -((z + 168.5) / 7.4) * 5.8;
    }
    return -5.8;
  }
  if (currentY < -1.4 && x >= -1.6 && x <= 13.6 && z >= -161.5 && z <= -137.5) {
    return -5.8;
  }

  // Alley of the Heavenly Hundred Heroes ("Алея Героїв Небесної Сотні", x: -44..-104, z: -226..-204, y: 0..12)
  if (x >= -104 && x <= -44 && z >= -226 && z <= -204) {
    if (x >= -47) return 0;
    if (x <= -83 && (currentY >= 1.2 || (z >= -222 && z <= -208))) return 12.0;
    if (z >= -222.5 && z <= -207.5 && (currentY >= 1.2 || x >= -54)) {
      const tAlley = (-47 - x) / 36;
      return tAlley * tAlley * (3 - 2 * tAlley) * 12.0;
    }
  }

  // Andriivskyi Descent -> St. Andrew's Church -> Sofia Square -> Golden Gate Upper Plateau (y: 18)
  if (x >= -184 && x <= -32 && z >= 52 && z <= 82) {
    if (x <= -84 && (currentY >= 12.0 || (x >= -108 && (currentY >= 1.2 || (z >= 58 && z <= 78))))) {
      return 18.0;
    }
    if (x > -84 && z >= 58 && z <= 78 && (currentY >= 1.2 || x >= -42)) {
      const tAndr = THREE.MathUtils.clamp((-32 - x) / 52, 0, 1);
      return tAndr * tAndr * (3 - 2 * tAndr) * 18.0;
    }
  }

  // Trukhaniv Ski Jump Mountain Hill ("Лижний трамплін", summit x: 202..207, slope x: 185..202, stairs z: 99..102)
  if (x >= 185.0 && x <= 207.5 && z >= 93.2 && z <= 102.2) {
    if (x >= 202.0 && (currentY >= 1.5 || z >= 99.0)) return 7.5;
    if (z >= 99.0 && x >= 192.0) {
      return THREE.MathUtils.clamp((x - 192.0) / 10.0, 0, 1) * 7.5;
    }
    if (z <= 98.8 && currentY >= 1.0) {
      const tSki = THREE.MathUtils.clamp((x - 185.0) / 17.0, 0, 1);
      return tSki * tSki * (3 - 2 * tSki) * 7.5;
    }
  }

  // Trukhaniv Rope Canopy Walk ("Мотузковий парк", x: 173..201, z: 121.8..126.2, deck y = 2.8)
  if (x >= 173.0 && x <= 201.0 && z >= 121.8 && z <= 126.2) {
    if (x <= 179.0) return THREE.MathUtils.clamp((x - 173.0) / 6.0, 0, 1) * 2.8;
    if (x >= 195.0) return THREE.MathUtils.clamp((201.0 - x) / 6.0, 0, 1) * 2.8;
    if (currentY >= 1.0) return 2.8;
  }

  // Trukhaniv Island flat snowy park ground
  if (x >= 147.8 && x <= 224.2 && z >= -55.0 && z <= 145.0) {
    return 0;
  }

  // Glass Bridge ("Скляний міст") & Khreshchatyi Park Plateau (y = 26)
  if (currentY >= 16.0) {
    if (x >= -77.6 && x <= -71.4 && z >= -64.0 && z <= -21.5) {
      return 26;
    }
    if (
      (x >= -80.5 && x <= -68.5 && z >= -76.0 && z <= -62.0) ||
      Math.hypot(x + 89.0, z + 86.0) <= 24.5
    ) {
      return 26;
    }
  }

  // Poshtova Grand Underground Metro Station escalator & wide hall (y = -5.8)
  if (x >= 3.5 && x <= 9.6 && z >= 15.2 && z <= 23.6 && currentY > -5.5) {
    if (z <= 16.0) return 0;
    if (z < 23.4) {
      return -((z - 16.0) / 7.4) * 5.8;
    }
    return -5.8;
  }
  if (currentY < -1.4 && x >= -1.6 && x <= 13.6 && z >= 22.8 && z <= 46.5) {
    return -5.8;
  }

  // Kontraktova Grand Underground Metro Station escalator & wide hall (y = -5.8)
  if (x >= 3.5 && x <= 9.6 && z >= 177.8 && z <= 187.0 && currentY > -5.5) {
    if (z >= 185.8) return 0;
    if (z > 178.4) {
      return -((185.8 - z) / 7.4) * 5.8;
    }
    return -5.8;
  }
  if (currentY < -1.4 && x >= -1.6 && x <= 13.6 && z >= 156.0 && z <= 179.2) {
    return -5.8;
  }

  // UKRSIBBANK Multi-Floor Tower: 1F (0), 2F Office (4.6), 6F Observation Rooftop (27.6)
  if (x >= 6.0 && x <= 21.0 && z >= 96.2 && z <= 114.8) {
    if (currentY >= 16.0) return 27.6;
    // 1F -> 2F Stairwell along east wall (x: 17.8..20.5, z: 99.8..108.5)
    if (x >= 17.8 && x <= 20.5 && z >= 99.8 && z <= 108.5 && currentY < 6.0) {
      if (z <= 100.0) return 0;
      if (z >= 108.0) return 4.6;
      return ((z - 100.0) / 8.0) * 4.6;
    }
    if (currentY >= 3.6) return 4.6;
    return 0;
  }

  if (z >= 50 || z <= -40) {
    if (x >= -84) return 0;
    const tWest = THREE.MathUtils.clamp((-84 - x) / 40, 0, 1);
    return tWest * tWest * (3 - 2 * tWest) * 26;
  }

  const hillBaseHeight = (() => {
    if (x >= -18) return 0;
    if (x <= -72) return 26;
    const t = (-18 - x) / 54;
    if (z >= -16.5 && z <= -11.0) return t * 26;
    return t * t * (3 - 2 * t) * 26;
  })();

  if (z > 38 && z < 50 && x < -18) {
    const fade = 1 - (z - 38) / 12;
    return hillBaseHeight * fade;
  }
  if (z < -26 && z > -40 && x < -18) {
    const fade = Math.max(0, 1 - (-26 - z) / 14);
    return hillBaseHeight * fade;
  }
  return hillBaseHeight;
}

export function getZoneInfo(
  x: number,
  y: number,
  z: number,
): { name: string; elevation: number; atWork: boolean; inInterior: boolean; onBankRooftop: boolean } {
  const elevation = Math.round(y);

  if (y < -1.1 && x >= 120 && x <= 141 && z >= 15 && z <= 36) {
    return {
      name: 'Замерзлий Дніпро · Хокей-арена',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (y < -1.1 && x >= 36 && x <= 147 && z >= -245 && z <= 255) {
    return {
      name: 'Замерзлий Дніпро · Льодовий трек',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (y < -0.25 && x >= -33.0 && x <= -13.5 && z >= -204.5 && z <= -171.0) {
    return {
      name: y < -4.2 ? 'Внутри: ТЦ «Глобус» · Бутік та Фудкорт' : 'Внутри: Спуск у ТЦ «Глобус»',
      elevation,
      atWork: false,
      inInterior: true,
      onBankRooftop: false,
    };
  }

  if (y < -0.25 && x >= -2.2 && x <= 14.2 && z >= -169.8 && z <= -137.0) {
    return {
      name: y < -4.2 ? 'Внутри: Метро «Майдан Незалежності»' : 'Внутри: Ескалатор «Майдан»',
      elevation,
      atWork: false,
      inInterior: true,
      onBankRooftop: false,
    };
  }

  if (y < -0.25 && x >= -2.2 && x <= 14.2 && z >= 14.8 && z <= 47.0) {
    return {
      name: y < -4.2 ? 'Внутри: Станция метро «Почтовая площадь»' : 'Внутри: Эскалатор метро «Почтовая»',
      elevation,
      atWork: false,
      inInterior: true,
      onBankRooftop: false,
    };
  }
  if (y < -0.25 && x >= -2.2 && x <= 14.2 && z >= 155.5 && z <= 187.5) {
    return {
      name: y < -4.2 ? 'Внутри: Станция метро «Контрактовая площадь»' : 'Внутри: Эскалатор метро «Контрактовая»',
      elevation,
      atWork: false,
      inInterior: true,
      onBankRooftop: false,
    };
  }

  // UKRSIBBANK 6th-Floor Observation Rooftop & 2nd Floor Office
  if (x >= 5.6 && x <= 21.4 && z >= 95.8 && z <= 115.2) {
    if (y >= 24.0) {
      return {
        name: 'Смотровая крыша УкрСиббанка (6 эт.)',
        elevation,
        atWork: true,
        inInterior: false,
        onBankRooftop: true,
      };
    }
    if (y >= 3.5) {
      return {
        name: 'Внутри: УкрСиббанк · 2 этаж (Офис)',
        elevation,
        atWork: true,
        inInterior: true,
        onBankRooftop: false,
      };
    }
  }

  // Ground-floor enterable building interiors
  if (y < 3) {
    if (x > 6.2 && x < 20.8 && z > 96.4 && z < 114.2) {
      return {
        name: 'Внутри: УкрСиббанк · 1 этаж',
        elevation,
        atWork: true,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 4.0 && x < 20.5 && z > 128.8 && z < 143.2) {
      return {
        name: 'АЗС и СТО «Поділ»',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x > -18.8 && x < -10.0 && z > 23.4 && z < 34.6) {
      return {
        name: 'Внутри: Кофейня «Подол Кава»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > -18.8 && x < -10.0 && z > 60.0 && z < 71.0) {
      return {
        name: 'Внутри: Супермаркет «Поділ Маркет»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 6.6 && x < 20.4 && z > 60.0 && z < 71.0) {
      return {
        name: 'Внутри: Пекарня «Хліб і Сіль»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 1.4 && x < 10.6 && z > -169.8 && z < -162.2) {
      return {
        name: 'Внутри: Вестибюль метро «Майдан Незалежності»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 10.4 && x < 21.0 && z > -186.5 && z < -174.5) {
      return {
        name: 'Внутри: Головпоштамт · Київ',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 10.4 && x < 21.0 && z > -205.5 && z < -191.5) {
      return {
        name: 'Внутри: Крамниця подарунків «Хрещатик»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 10.6 && x < 21.4 && z > -233.6 && z < -218.4) {
      return {
        name: 'Внутри: Зимова оранжерея «Київський сад»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (Math.hypot(x + 37.0, z - 219.0) < 5.6) {
      return {
        name: 'Внутри: Київський Планетарій · Зоряний купол',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 1.4 && x < 10.6 && z > 10.6 && z < 17.6) {
      return {
        name: 'Внутри: Вестибюль метро «Почтовая»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 1.4 && x < 10.6 && z > 184.8 && z < 191.8) {
      return {
        name: 'Внутри: Вестибюль метро «Контрактовая»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 6.4 && x < 20.6 && z > 212.5 && z < 229.5) {
      return {
        name: 'Внутри: Галерея Гостиного двора',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 6.0 && x < 21.0 && z > 256.0 && z < 276.0) {
      return {
        name: 'Внутри: Музей Києва та Подолу',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > -20.5 && x < -8.5 && z > 255.0 && z < 277.0) {
      return {
        name: 'Зимова ковзанка (На льду)',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x > -42.5 && x < -31.5 && z > 256.0 && z < 276.0) {
      return {
        name: 'Внутри: Кінотеатр «Жовтень»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 34.4 && x < 45.6 && z > -27.6 && z < -8.4) {
      return {
        name: 'Внутри: Київський Річковий вокзал',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 7.2 && x < 20.6 && z > -86.0 && z < -66.0) {
      return {
        name: 'Внутри: Автосалон «Поділ Моторс»',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
    if (x > 52.4 && x < 63.6 && z > -28.4 && z < -7.6) {
      return {
        name: 'На борту: Теплоход «Каштан»',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x > 176.2 && x < 187.8 && z > 6.5 && z < 17.5) {
      return {
        name: 'Внутри: Труханів Павільйон',
        elevation,
        atWork: false,
        inInterior: true,
        onBankRooftop: false,
      };
    }
  }

  if (x >= -78 && x <= -71 && z >= -63 && z <= -21 && y >= 22) {
    return {
      name: 'Скляний міст над Подолом',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }
  if (x >= -115 && x <= -63 && z >= -112 && z <= -62 && y >= 22) {
    return {
      name: 'Хрещатий парк · Арка Свободи',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (x >= 33.4 && x <= 148.5 && z >= 2.0 && z <= 8.0) {
    return {
      name: 'Пішохідний міст через Дніпро',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (
    x >= 138.0 &&
    x <= 149.2 &&
    ((z >= 39.2 && z <= 44.8) || (z >= -30.8 && z <= -25.2))
  ) {
    return {
      name: 'Рыбацкий пирс · Труханів острів',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  if (x >= 148.0) {
    if (x >= 184 && x <= 212 && z >= 90 && z <= 104 && y > 1.8) {
      return {
        name: 'Лижний трамплін · Труханів острів',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x >= 172 && x <= 202 && z >= 120 && z <= 128 && y > 1.2) {
      return {
        name: 'Мотузковий парк · Труханів острів',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x >= 165 && x <= 198 && z >= 23 && z <= 45) {
      return {
        name: 'Хаскі-парк та Мангал · Труханів острів',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x >= 167 && x <= 195 && z >= -24 && z <= -3) {
      return {
        name: 'Сніговий лабіринт · Труханів острів',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (x >= 150.4 && x <= 155.6 && z >= 85.4 && z <= 98.5 && y > 1.8) {
      return {
        name: 'Оглядова вежа · Труханів острів',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    if (Math.hypot(x - 196, z + 10) < 7.2) {
      return {
        name: 'Труханів острів · Карпатський чан',
        elevation,
        atWork: false,
        inInterior: false,
        onBankRooftop: false,
      };
    }
    const nearCampOrSport =
      Math.hypot(x - 153.5, z + 14) < 8 || Math.hypot(x - 165, z - 56) < 9;
    return {
      name: nearCampOrSport
        ? 'Труханів острів · Спорт и костёр'
        : 'Труханів острів · Парк і велодоріжка',
      elevation,
      atWork: false,
      inInterior: false,
      onBankRooftop: false,
    };
  }

  const atWork = x > 3 && x < 26 && z > 84 && z < 114 && y < 3;

  if (y > 22 && x < -65) {
    if (x > -81 && z > -10 && z < 2) {
      return { name: 'Верхняя станция фуникулёра', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    return { name: 'Михайловская гора · Смотровая', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -17.5 && y >= 1 && y <= 22 && z < 40) {
    if (z > -8 && z < 0) {
      return { name: 'Склон фуникулёра', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    return { name: 'Лестница Владимирской горки', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (atWork) {
    return { name: 'Андреевская, 2/12 · УкрСиббанк', elevation, atWork: true, inInterior: false, onBankRooftop: false };
  }
  if (z > 282) {
    return { name: 'Улица Щекавицкая', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 249 && z <= 282) {
    if (x < -30) return { name: 'Кинотеатр «Жовтень» · Подол', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    return { name: 'Северный Подол · Музей и Ковзанка', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 238 && z <= 249) {
    return { name: 'Улица Ярославская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 205 && x < -6 && x > -23) {
    return { name: 'Колесо обозрения · Контрактовая', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 192) {
    return { name: 'Контрактовая площадь', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 154 && z < 166) {
    return { name: 'Улица Спасская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 118 && z < 130) {
    return { name: 'Улица Борисоглебская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 82 && z < 94) {
    return { name: 'Улица Андреевская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 49 && z < 59 && x > -34) {
    return { name: 'Улица Игоревская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -64 && z > 52) {
    return { name: 'Улица Хорива · Подол', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -34 && z > 52) {
    return { name: 'Улица Межигорская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -19 && x >= -34 && z > 52) {
    return { name: 'Улица Константиновская', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x > 22 && z > 18) {
    return { name: 'Набережно-Крещатицкая', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z > 23) {
    return { name: 'Улица Петра Сагайдачного', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x > 1 && x < 12 && z > 7 && z < 19) {
    return { name: 'Метро «Почтовая площадь»', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x > 25) {
    return { name: 'Набережная Днепра', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -8 && z > -10 && z < 2) {
    return { name: 'Нижняя станция фуникулёра', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z < -4 && z > -46 && x > -22 && x < 24 && y < 3) {
    return { name: 'Різдвяний ярмарок · Поштова', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x <= -156 && z >= 52 && z <= 82 && y >= 14) {
    return { name: 'Золоті Ворота · Верхній Київ', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x <= -114 && x > -156 && z >= 52 && z <= 82 && y >= 14) {
    return { name: 'Софійська площа · Свята Софія', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x <= -82 && z >= 52 && z <= 82) {
    return { name: 'Андріївська церква · Оглядова тераса', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -31 && x > -82 && z >= 58 && z <= 78) {
    return { name: 'Андріївський узвіз · Вернісаж', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x <= -82 && z >= -226 && z <= -204) {
    return { name: 'Меморіал Героїв Небесної Сотні · Каплиця', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x < -44 && x > -82 && z >= -226 && z <= -204) {
    return { name: 'Алея Героїв Небесної Сотні', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (x >= -17.5 && x <= 1.5 && z >= -242.0 && z <= -227.0 && y >= 3.0) {
    return {
      name: y >= 11.5 ? 'Готель «Україна» · Панорамний балкон' : 'Готель «Україна» · Хол і ліфт',
      elevation,
      atWork: false,
      inInterior: y < 11.5 && z <= -233.0,
      onBankRooftop: false,
    };
  }
  if (z <= -152 && x >= -44 && x <= 26) {
    if (x < -25 && z > -205 && z < -184) {
      return { name: 'Сцена Майдану LIVE · Концерт', elevation, atWork: false, inInterior: false, onBankRooftop: false };
    }
    return { name: 'Майдан Незалежності · Центр Києва', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  if (z <= -46 && y < 3) {
    return { name: 'Володимирський узвіз · Набережна', elevation, atWork: false, inInterior: false, onBankRooftop: false };
  }
  return { name: 'Почтовая площадь', elevation, atWork: false, inInterior: false, onBankRooftop: false };
}

export function resolvePlayerCollisions(
  nextX: number,
  nextZ: number,
  currentY: number,
  colliders: BoxCollider[],
  radius = 0.55,
  stayOnRoadPlane = false,
): { x: number; z: number; hit: boolean } {
  let x = nextX;
  let z = nextZ;
  let hit = false;

  if (stayOnRoadPlane) {
    const minAllowedX = z >= 49.5 ? -81.5 : z <= -146.5 ? -44.5 : -17.0;
    if (x < minAllowedX) {
      x = minAllowedX;
      hit = true;
    }
    if (x > 31.8) {
      x = 31.8;
      hit = true;
    }
    if (z < -250.5) {
      z = -250.5;
      hit = true;
    }
    if (z > 304) {
      z = 304;
      hit = true;
    }
  } else {
    const onIceRamp = x >= 33.2 && x <= 46.2 && z >= -36.5 && z <= -29.5 && currentY > -2.35;
    const onTrukhanivIceRamp = x >= 137.5 && x <= 148.6 && z >= 14.8 && z <= 20.2 && currentY > -2.35;
    const onFrozenRiverIce = currentY <= -1.15 && x >= 36.2 && x <= 146.8 && z >= -245.0 && z <= 255.0;
    const onBridgeSpan = z >= 2.1 && z <= 7.9 && x >= 32.8 && x <= 149.2 && currentY > -1.0;
    const onRiverPortArea =
      currentY > -1.8 &&
      ((x >= 32.8 && x <= 46.2 && z >= -28.0 && z <= -8.0) ||
        (x >= 45.0 && x <= 53.0 && z >= -20.2 && z <= -15.8) ||
        (x >= 52.6 && x <= 63.4 && z >= -28.0 && z <= -8.0));
    const onFishingPier =
      x >= 138.0 &&
      x <= 149.5 &&
      ((z >= 39.5 && z <= 44.5) || (z >= -30.5 && z <= -25.5));
    const onTrukhaniv = (x >= 147.8 && currentY > -1.15) || onFishingPier;

    if (onFrozenRiverIce) {
      x = THREE.MathUtils.clamp(x, 36.5, 146.4);
      z = THREE.MathUtils.clamp(z, -242.0, 250.0);
    } else if (onIceRamp) {
      x = THREE.MathUtils.clamp(x, 32.4, 47.0);
      z = THREE.MathUtils.clamp(z, -36.2, -29.8);
    } else if (onTrukhanivIceRamp) {
      x = THREE.MathUtils.clamp(x, 137.2, 149.2);
      z = THREE.MathUtils.clamp(z, 15.1, 19.9);
    } else if (onTrukhaniv) {
      const minX =
        onFishingPier ? 138.5 : (z >= 2.1 && z <= 7.9) || (z >= 15.0 && z <= 20.0) ? 140.0 : 148.4;
      x = THREE.MathUtils.clamp(x, minX, 223.2);
      if (onFishingPier && x < 148.2) {
        if (z > 0) z = THREE.MathUtils.clamp(z, 39.7, 44.3);
        else z = THREE.MathUtils.clamp(z, -30.3, -25.7);
      } else {
        z = THREE.MathUtils.clamp(z, -53.8, 143.8);
      }
    } else if (onRiverPortArea) {
      if (x < 45.8) {
        x = THREE.MathUtils.clamp(x, 31.8, 46.0);
        z = THREE.MathUtils.clamp(z, -27.4, -8.6);
      } else if (x < 52.8) {
        x = THREE.MathUtils.clamp(x, 44.8, 53.2);
        z = THREE.MathUtils.clamp(z, -19.8, -16.2);
      } else {
        x = THREE.MathUtils.clamp(x, 52.2, 63.0);
        z = THREE.MathUtils.clamp(z, -27.4, -8.6);
      }
    } else if (onBridgeSpan) {
      x = THREE.MathUtils.clamp(x, 31.0, 152.0);
      if (x > 33.6 && x < 147.8) {
        z = THREE.MathUtils.clamp(z, 2.55, 7.45);
      }
    } else if (currentY < -1.5 && x >= -33.0 && x <= -13.5 && z >= -204.5 && z <= -171.0) {
      // Underground Globus Mall bounds
      if (z > -182.5) {
        x = THREE.MathUtils.clamp(x, -25.0, -21.0);
      } else {
        x = THREE.MathUtils.clamp(x, -31.5, -14.5);
      }
      z = THREE.MathUtils.clamp(z, -203.5, -171.5);
    } else if (currentY >= 12.0 && x >= -16.5 && x <= 0.5 && z >= -237.5 && z <= -228.5) {
      // Hotel Ukraine 14.5m Panoramic Balcony
      x = THREE.MathUtils.clamp(x, -15.0, -1.0);
      z = THREE.MathUtils.clamp(z, -236.0, -230.0);
    } else if (currentY >= 16.0 && x < -63.0 && z < 20.0) {
      // Upper Volodymyrska Hill -> Glass Bridge -> Khreshchatyi Park Terrace
      if (z >= -21.5) {
        x = THREE.MathUtils.clamp(x, -101, -72.0);
        z = THREE.MathUtils.clamp(z, -24, 16);
      } else if (z >= -63.5) {
        x = THREE.MathUtils.clamp(x, -77.1, -71.9);
        z = THREE.MathUtils.clamp(z, -64.0, -21.0);
      } else {
        const dxA = x + 89.0;
        const dzA = z + 86.0;
        const rA = Math.hypot(dxA, dzA);
        const inApproach = x >= -79.5 && x <= -69.5 && z >= -78.0 && z <= -62.0;
        if (!inApproach && rA > 23.0) {
          x = -89.0 + (dxA / rA) * 23.0;
          z = -86.0 + (dzA / rA) * 23.0;
        }
      }
    } else if (
      z >= 52 &&
      z <= 82 &&
      x < -31 &&
      (currentY >= 1.2 || (x >= -42 && z >= 57.5 && z <= 78.5))
    ) {
      // Andriivskyi Descent -> St. Andrew's -> Sofia Square -> Golden Gate Upper Kyiv Plateau
      x = THREE.MathUtils.clamp(x, -183.0, -30.5);
      if (x > -83.5) {
        z = THREE.MathUtils.clamp(z, 59.0, 77.0);
      } else {
        z = THREE.MathUtils.clamp(z, 53.5, 80.5);
      }
    } else if (
      z <= -198 &&
      z >= -230 &&
      x < -36 &&
      (currentY >= 1.2 || (x >= -54 && z >= -222.5 && z <= -207.5))
    ) {
      // Alley of Heroes & Memorial Chapel plateau
      x = THREE.MathUtils.clamp(x, -102.0, -35.0);
      if (x > -82.5) {
        z = THREE.MathUtils.clamp(z, -222.5, -207.5);
      } else {
        z = THREE.MathUtils.clamp(z, -225.5, -204.5);
      }
    } else {
      const minWalkX =
        z >= 49.5 ? (z <= 83.2 ? -37.5 : -83.5) : z <= -146.5 ? (z <= -202 && z >= -228 ? -46.0 : -44.5) : z < -28 ? -24.0 : -101;
      const allowIceRampEntry = z >= -36.0 && z <= -30.0 && x > 32.0 ? 36.0 : 33.4;
      x = THREE.MathUtils.clamp(x, minWalkX, allowIceRampEntry);
      z = THREE.MathUtils.clamp(z, -252.0, 306);

      // Keep street-level pedestrians outside the steep Andriivskyi snowy mountainside north of z = 83
      if (currentY < 1.2 && x < -38.0 && z > 78.0 && z < 83.2) {
        z = 83.2;
      }

      if (z < 49.5 && z > -34 && x < -17.6 && x > -72.2) {
        if (z < -15.6 || z > -12.0) {
          if (Math.abs(x - -17.6) < Math.abs(x - -72.2) && Math.abs(z - -13.8) > 2.8) {
            x = -17.6;
          } else if (Math.abs(x - -72.2) < Math.abs(x - -17.6) && Math.abs(z - -13.8) > 2.8) {
            x = -72.2;
          } else {
            z = THREE.MathUtils.clamp(z, -15.6, -12.0);
          }
        }
      }

      if (x <= -72.2 && z < 49.5 && z > -30) {
        z = THREE.MathUtils.clamp(z, -24, 16);
      }
    }
  }

  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (c.minY !== undefined && currentY < c.minY - 1.5) continue;
    if (c.maxY !== undefined && currentY > c.maxY) continue;

    const minX = c.minX - radius;
    const maxX = c.maxX + radius;
    const minZ = c.minZ - radius;
    const maxZ = c.maxZ + radius;

    if (x > minX && x < maxX && z > minZ && z < maxZ) {
      hit = true;
      const dxLeft = Math.abs(x - minX);
      const dxRight = Math.abs(maxX - x);
      const dzTop = Math.abs(z - minZ);
      const dzBottom = Math.abs(maxZ - z);
      const minD = Math.min(dxLeft, dxRight, dzTop, dzBottom);
      if (minD === dxLeft) x = minX;
      else if (minD === dxRight) x = maxX;
      else if (minD === dzTop) z = minZ;
      else z = maxZ;
    }
  }

  return { x, z, hit };
}

export function buildWorldTerrain(
  scene: THREE.Scene,
  textures: KyivTextureLibrary,
): {
  waterMesh: THREE.Mesh;
  updateSky: (isDay: boolean, dt: number) => void;
  dispose: () => void;
} {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const terrainGroup = new THREE.Group();
  terrainGroup.name = 'KyivTerrain';

  // 0. Atmospheric Gradient Sky Dome + Winter Moon
  const skyUniforms = {
    uTop: { value: new THREE.Color(0x0b162a) },
    uHorizon: { value: new THREE.Color(0x273f63) },
  };
  const skyMat = track(
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y * 1.45, 0.0, 1.0);
          vec3 col = mix(uHorizon, uTop, pow(h, 0.65));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  const skyDome = new THREE.Mesh(track(new THREE.SphereGeometry(420, 24, 16)), skyMat);
  skyDome.position.set(-10, 0, 95);
  terrainGroup.add(skyDome);

  const moonMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfff5d6, fog: false }),
  );
  const moonMesh = new THREE.Mesh(track(new THREE.SphereGeometry(7.5, 16, 12)), moonMat);
  moonMesh.position.set(165, 115, -140);
  terrainGroup.add(moonMesh);

  // 1. Extended snow base horizon
  const farGroundMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.snowGround,
      color: 0xe6eff8,
      roughness: 0.92,
      metalness: 0.02,
    }),
  );
  const farWestHill = new THREE.Mesh(track(new THREE.PlaneGeometry(400, 760)), farGroundMat);
  farWestHill.rotation.x = -Math.PI / 2;
  farWestHill.position.set(-165, -0.45, 70);
  farWestHill.receiveShadow = true;
  terrainGroup.add(farWestHill);

  const farNorthGround = new THREE.Mesh(track(new THREE.PlaneGeometry(280, 220)), farGroundMat);
  farNorthGround.rotation.x = -Math.PI / 2;
  farNorthGround.position.set(-35, -0.05, 395);
  farNorthGround.receiveShadow = true;
  terrainGroup.add(farNorthGround);

  // 2. Main Podil & Poshtova Ploshcha cobbled base with tactile bump map
  const plazaMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cobblestoneSnow,
      bumpMap: textures.cobbleBump,
      bumpScale: 0.04,
      roughness: 0.82,
      metalness: 0.06,
    }),
  );
  const plazaMesh = new THREE.Mesh(track(new THREE.BoxGeometry(58, 1.0, 92)), plazaMat);
  plazaMesh.position.set(8, -0.5, 10);
  plazaMesh.receiveShadow = true;
  terrainGroup.add(plazaMesh);

  const podilPlazaMesh = new THREE.Mesh(track(new THREE.BoxGeometry(132, 1.0, 282)), plazaMat);
  podilPlazaMesh.position.set(-28, -0.5, 186);
  podilPlazaMesh.receiveShadow = true;
  terrainGroup.add(podilPlazaMesh);

  // Southern Poshtova Extension + Maidan Nezalezhnosti Cobbled Plaza (south to z = -260)
  const southPlazaMesh = new THREE.Mesh(track(new THREE.BoxGeometry(84, 1.0, 232)), plazaMat);
  southPlazaMesh.position.set(-6, -0.5, -144);
  southPlazaMesh.receiveShadow = true;
  terrainGroup.add(southPlazaMesh);

  // Raised sidewalk curb slabs between cross-streets
  const sidewalkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9e4f0,
      roughness: 0.85,
      metalness: 0.04,
    }),
  );
  const addSidewalkBlock = (cx: number, w: number, zStart: number, zEnd: number) => {
    const sw = new THREE.Mesh(
      track(new THREE.BoxGeometry(w, 0.08, zEnd - zStart)),
      sidewalkMat,
    );
    sw.position.set(cx, 0.04, (zStart + zEnd) * 0.5);
    sw.receiveShadow = true;
    terrainGroup.add(sw);
  };

  // South Poshtova & Vladimirsky Uzviz sidewalk blocks
  addSidewalkBlock(13.0, 19.2, -43.0, -28.5);
  addSidewalkBlock(13.0, 19.2, -107.0, -53.0);
  addSidewalkBlock(13.0, 19.2, -145.0, -117.0);
  addSidewalkBlock(-14.35, 13.9, -43.0, -10.0);
  addSidewalkBlock(-14.35, 13.9, -107.0, -53.0);
  addSidewalkBlock(-14.35, 13.9, -145.0, -117.0);

  // Column E sidewalk blocks (x: 3.4 .. 22.6)
  addSidewalkBlock(13.0, 19.2, 22.5, 49.3);
  addSidewalkBlock(13.0, 19.2, 58.7, 83.1);
  addSidewalkBlock(13.0, 19.2, 92.9, 119.3); // UKRSIBBANK block
  addSidewalkBlock(13.0, 19.2, 128.7, 155.3);
  addSidewalkBlock(13.0, 19.2, 164.7, 191.8);
  addSidewalkBlock(13.0, 19.2, 204.2, 239.4); // Hostynnyi Dvir block
  addSidewalkBlock(13.0, 19.2, 248.6, 283.4); // Museum block
  addSidewalkBlock(13.0, 19.2, 292.6, 308.0);

  // Column C sidewalk blocks (x: -21.3 .. -7.4)
  addSidewalkBlock(-14.35, 13.9, 22.5, 49.3);
  addSidewalkBlock(-14.35, 13.9, 58.7, 83.1);
  addSidewalkBlock(-14.35, 13.9, 92.9, 119.3);
  addSidewalkBlock(-14.35, 13.9, 128.7, 155.3);
  addSidewalkBlock(-14.35, 13.9, 164.7, 191.8);
  addSidewalkBlock(-14.35, 13.9, 204.2, 239.4); // Kontraktova Ferris Wheel & Samson
  addSidewalkBlock(-14.35, 13.9, 248.6, 283.4); // Winter Ice Rink block

  // Naberezhna Dnieper Promenade sidewalk (x: 32.35 .. 33.6)
  addSidewalkBlock(33.0, 1.3, -254, 308);

  // 3. Expanded Road Network with Glossy Winter Tire-Track Roughness Map
  const streetMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltSnow,
      roughnessMap: textures.asphaltRoughness,
      roughness: 0.85,
      metalness: 0.16,
    }),
  );

  const addNSRoad = (cx: number, width: number, zStart: number, zEnd: number, y = 0.03) => {
    const len = zEnd - zStart;
    const road = new THREE.Mesh(track(new THREE.PlaneGeometry(width, len)), streetMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(cx, y, (zStart + zEnd) * 0.5);
    road.receiveShadow = true;
    terrainGroup.add(road);
  };

  addNSRoad(-2, 10.5, 22, 310, 0.03);
  addNSRoad(-2, 10.5, -148, -42, 0.03);
  addNSRoad(27.5, 9.5, -254, 310, 0.032);
  addNSRoad(-42.0, 9.0, -252, -148, 0.031);
  addNSRoad(-26, 9.0, 50, 310, 0.031);
  addNSRoad(-48, 9.0, 84, 310, 0.031);
  addNSRoad(-70, 9.0, 84, 310, 0.031);

  const addEWRoad = (cz: number, width: number, xStart: number, xEnd: number, y = 0.04) => {
    const len = xEnd - xStart;
    const road = new THREE.Mesh(track(new THREE.PlaneGeometry(width, len)), streetMat);
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = Math.PI / 2;
    road.position.set((xStart + xEnd) * 0.5, y, cz);
    road.receiveShadow = true;
    terrainGroup.add(road);
  };

  addEWRoad(-246, 9.0, -46, 32, 0.04);
  addEWRoad(-152, 9.0, -46, 32, 0.04);
  addEWRoad(-112, 9.0, -24, 32, 0.04);
  addEWRoad(-48, 9.0, -24, 32, 0.04);
  addEWRoad(54, 9.0, -32, 32, 0.04);
  addEWRoad(88, 9.5, -76, 32, 0.042);
  addEWRoad(124, 9.0, -76, 32, 0.041);
  addEWRoad(160, 9.0, -76, 32, 0.041);
  addEWRoad(198, 12.0, -76, 32, 0.043);
  addEWRoad(244, 9.0, -76, 32, 0.041);
  addEWRoad(288, 9.0, -76, 32, 0.041);

  // Podil tram rails along Sahaidachnoho
  const railMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.35,
      metalness: 0.85,
    }),
  );
  const sahaRailGeo = track(new THREE.BoxGeometry(0.1, 0.04, 286));
  [-2.75, -1.25].forEach((rx) => {
    const rail = new THREE.Mesh(sahaRailGeo, railMat);
    rail.position.set(rx, 0.055, 165);
    terrainGroup.add(rail);
  });

  // Crosswalks
  const stripeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 }),
  );
  const stripeGeo = track(new THREE.PlaneGeometry(0.65, 2.8));
  [82.5, 118.5, 154.5, 191.5, 238.5, 282.5].forEach((cz) => {
    [-48, -26, -2, 27.5].forEach((cx) => {
      for (let i = -2; i <= 2; i++) {
        const s = new THREE.Mesh(stripeGeo, stripeMat);
        s.rotation.x = -Math.PI / 2;
        s.position.set(cx + i * 1.3, 0.052, cz);
        terrainGroup.add(s);
      }
    });
  });

  // Pedestrian zebra crosswalk across Naberezhna leading to the River Port Waterfront Pier (x: 27.5, z = -18)
  for (let i = -2; i <= 2; i++) {
    const s = new THREE.Mesh(stripeGeo, stripeMat);
    s.rotation.x = -Math.PI / 2;
    s.rotation.z = Math.PI / 2;
    s.position.set(27.5, 0.052, -18 + i * 1.35);
    terrainGroup.add(s);
  }

  // Crosswalks across Alley of Heroes west Maidan road (x = -42, z = -215)
  for (let i = -2; i <= 2; i++) {
    const s = new THREE.Mesh(stripeGeo, stripeMat);
    s.rotation.x = -Math.PI / 2;
    s.rotation.z = Math.PI / 2;
    s.position.set(-42, 0.052, -215 + i * 1.35);
    terrainGroup.add(s);
  }

  // Pedestrian zebra crosswalks across Kostiantynivska (x = -26) into Andriivskyi Descent (z = 68) & Planetarium (z = 219)
  [68, 219].forEach((cz) => {
    for (let i = -2; i <= 2; i++) {
      const s = new THREE.Mesh(stripeGeo, stripeMat);
      s.rotation.x = -Math.PI / 2;
      s.rotation.z = Math.PI / 2;
      s.position.set(-26, 0.052, cz + i * 1.35);
      terrainGroup.add(s);
    }
  });

  // 4. Dnieper Granite Embankment Wall & Snow Parapet (openings at z:-36..-30 snow ramp, z:-28..-8 River Port, z:1.6..8.4 Ped Bridge)
  const graniteMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.graniteWall,
      roughness: 0.82,
      metalness: 0.08,
    }),
  );
  const snowCapMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf1f6fc,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );
  [
    { cz: -146.5, len: 221.0 },
    { cz: -29.0, len: 2.0 },
    { cz: -3.2, len: 9.6 },
    { cz: 167.7, len: 318.6 },
  ].forEach(({ cz, len }) => {
    const wall = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 3.6, len)), graniteMat);
    wall.position.set(34.5, -0.9, cz);
    wall.receiveShadow = true;
    wall.castShadow = true;
    const cap = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.14, len)), snowCapMat);
    cap.position.set(34.5, 0.97, cz);
    cap.receiveShadow = true;
    terrainGroup.add(wall, cap);
  });

  // Walkable Snowy Ice Access Ramp off River Port South (x: 33.4..46.0, z: -36.5..-29.5)
  const iceRampGeo = track(new THREE.PlaneGeometry(13.2, 7.2, 10, 2));
  iceRampGeo.rotateX(-Math.PI / 2);
  const irAttr = iceRampGeo.attributes.position;
  for (let i = 0; i < irAttr.count; i++) {
    const rx = irAttr.getX(i) + 39.7;
    const rt = THREE.MathUtils.clamp((rx - 33.4) / 12.6, 0, 1);
    irAttr.setY(i, -2.14 * rt + 0.02);
  }
  iceRampGeo.computeVertexNormals();
  const iceRampMesh = new THREE.Mesh(iceRampGeo, snowCapMat);
  iceRampMesh.position.set(39.7, 0, -33.0);
  iceRampMesh.receiveShadow = true;
  terrainGroup.add(iceRampMesh);

  // Grand Granite River Port Pier East of Naberezhna (x: 33.4..46.2, z: -28..-8, top y = 0)
  const portPierMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(12.8, 2.6, 20.4)),
    graniteMat,
  );
  portPierMesh.position.set(39.8, -1.3, -18.0);
  portPierMesh.receiveShadow = true;
  portPierMesh.castShadow = true;
  const portPierTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(12.8, 0.12, 20.4)),
    plazaMat,
  );
  portPierTop.position.set(39.8, -0.02, -18.0);
  portPierTop.receiveShadow = true;
  terrainGroup.add(portPierMesh, portPierTop);

  // 5. Frozen Dnieper River + Ice Floes + Trukhaniv Island + Distant Left Bank Skyline
  const waterMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.riverIce,
      color: 0x264362,
      roughness: 0.22,
      metalness: 0.42,
    }),
  );
  const waterMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(360, 720)),
    waterMat,
  );
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(205, -2.2, 85);
  waterMesh.receiveShadow = true;
  terrainGroup.add(waterMesh);

  // Trukhaniv Island Snowy Park Mass (x: 148..224, z: -55..145, top y = 0)
  const trukhanivBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(76, 3.0, 200)),
    farGroundMat,
  );
  trukhanivBase.position.set(186, -1.5, 45);
  trukhanivBase.receiveShadow = true;
  terrainGroup.add(trukhanivBase);

  const parkPathMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b4758,
      roughness: 0.8,
      metalness: 0.1,
    }),
  );
  const bikeLineMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.65,
    }),
  );
  // Bridge entry avenue on Trukhaniv Island (x: 148..194, z = 5)
  const trAve = new THREE.Mesh(track(new THREE.PlaneGeometry(46, 5.2)), parkPathMat);
  trAve.rotation.x = -Math.PI / 2;
  trAve.position.set(171, 0.03, 5);
  trAve.receiveShadow = true;
  terrainGroup.add(trAve);

  // Trukhaniv Island Park & Bicycle Loop Trail (x: 158..210, z: -34..116)
  const trLoopW = new THREE.Mesh(track(new THREE.PlaneGeometry(4.6, 154)), parkPathMat);
  trLoopW.rotation.x = -Math.PI / 2;
  trLoopW.position.set(158, 0.035, 41);
  const trLoopE = new THREE.Mesh(track(new THREE.PlaneGeometry(4.6, 154)), parkPathMat);
  trLoopE.rotation.x = -Math.PI / 2;
  trLoopE.position.set(210, 0.035, 41);
  const trLoopS = new THREE.Mesh(track(new THREE.PlaneGeometry(56.6, 4.6)), parkPathMat);
  trLoopS.rotation.x = -Math.PI / 2;
  trLoopS.position.set(184, 0.035, -34);
  const trLoopN = new THREE.Mesh(track(new THREE.PlaneGeometry(56.6, 4.6)), parkPathMat);
  trLoopN.rotation.x = -Math.PI / 2;
  trLoopN.position.set(184, 0.035, 116);
  // Bike lane stripe along west & east straights
  const bikeStripeW = new THREE.Mesh(track(new THREE.PlaneGeometry(0.16, 150)), bikeLineMat);
  bikeStripeW.rotation.x = -Math.PI / 2;
  bikeStripeW.position.set(158, 0.045, 41);
  const bikeStripeE = new THREE.Mesh(track(new THREE.PlaneGeometry(0.16, 150)), bikeLineMat);
  bikeStripeE.rotation.x = -Math.PI / 2;
  bikeStripeE.position.set(210, 0.045, 41);
  terrainGroup.add(trLoopW, trLoopE, trLoopS, trLoopN, bikeStripeW, bikeStripeE);

  const iceFloeGeo = track(new THREE.CylinderGeometry(1, 1.15, 0.14, 7));
  const iceFloeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9e8f5,
      roughness: 0.6,
      metalness: 0.12,
    }),
  );
  const floeCount = 72;
  const floes = new THREE.InstancedMesh(iceFloeGeo, iceFloeMat, floeCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < floeCount; i++) {
    dummy.position.set(
      40 + ((i * 37) % 102),
      -2.13,
      -85 + ((i * 59) % 340),
    );
    dummy.rotation.y = (i * 1.1) % Math.PI;
    dummy.scale.set(2.5 + (i % 5) * 1.6, 1, 1.8 + (i % 4) * 1.2);
    dummy.updateMatrix();
    floes.setMatrixAt(i, dummy.matrix);
  }
  floes.instanceMatrix.needsUpdate = true;
  floes.computeBoundingSphere();
  terrainGroup.add(floes);

  const distantBank = new THREE.Mesh(
    track(new THREE.BoxGeometry(50, 4.5, 480)),
    farGroundMat,
  );
  distantBank.position.set(305, -0.6, 95);
  terrainGroup.add(distantBank);

  // Left-bank Kyiv skyline silhouette buildings across the Desenka strait
  const skylineMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.facadeBankGlass,
      color: 0x3b4d68,
      emissive: 0xffb74d,
      emissiveMap: textures.facadeBankGlass,
      emissiveIntensity: 0.35,
      roughness: 0.6,
    }),
  );
  for (let i = 0; i < 16; i++) {
    const h = 16 + ((i * 13) % 24);
    const w = 12 + ((i * 7) % 10);
    const b = new THREE.Mesh(track(new THREE.BoxGeometry(10, h, w)), skylineMat);
    b.position.set(290 + (i % 3) * 12, h * 0.5 - 1, -70 + i * 22);
    terrainGroup.add(b);
  }

  // 6. Volodymyrska Hill Sloped Terrain Mesh
  const hillSegX = 28;
  const hillSegZ = 28;
  const hillGeo = track(new THREE.PlaneGeometry(54, 88, hillSegX, hillSegZ));
  hillGeo.rotateX(-Math.PI / 2);
  const posAttr = hillGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const localX = posAttr.getX(i);
    const worldX = localX - 45;
    const worldZ = posAttr.getZ(i) + 6;
    const t = THREE.MathUtils.clamp((-18 - worldX) / 54, 0, 1);
    let h = t * t * (3 - 2 * t) * 26;
    if (worldZ > -7.8 && worldZ < -0.2) {
      h = t * 26 - 0.18;
    } else if (worldZ >= -16.5 && worldZ <= -11.0) {
      h = t * 26;
    } else {
      h += Math.sin(worldX * 0.18 + worldZ * 0.14) * 0.45 * Math.sin(t * Math.PI);
    }
    if (worldZ > 38) {
      const fade = Math.max(0, 1 - (worldZ - 38) / 12);
      h *= fade;
    } else if (worldZ < -20) {
      const fadeS = Math.max(0, 1 - (-20 - worldZ) / 18);
      h *= fadeS;
    }
    posAttr.setY(i, h);
  }
  hillGeo.computeVertexNormals();
  const hillMesh = new THREE.Mesh(hillGeo, farGroundMat);
  hillMesh.position.set(-45, 0, 6);
  hillMesh.receiveShadow = true;
  terrainGroup.add(hillMesh);

  // 7. Sculpted Snowy St. Michael's Mountain + Khreshchatyi Hillside Ridge (y = 26)
  const upperHillGeo = track(new THREE.PlaneGeometry(82, 92, 34, 34));
  upperHillGeo.rotateX(-Math.PI / 2);
  const upPos = upperHillGeo.attributes.position;
  for (let i = 0; i < upPos.count; i++) {
    const wx = upPos.getX(i) - 112; // covers x: -153..-71
    const wz = upPos.getZ(i) + 4;   // covers z: -42..+50
    const westDrop = 1 - THREE.MathUtils.smoothstep(wx, -108.0, -150.0);
    // Keep exact junction height at x = -72 where hillGeo meets upperHillGeo
    const northFade = wz > 20.0 ? 1 - THREE.MathUtils.smoothstep(wz, 20.0, 49.0) : 1.0;
    const southFade = wz < -20.0 ? 1 - THREE.MathUtils.smoothstep(wz, -20.0, -40.0) : 1.0;
    const eastPlateau = Math.max(westDrop, THREE.MathUtils.smoothstep(wx, -112.0, -104.0));
    let h = 25.85 * northFade * southFade * (0.28 + 0.72 * eastPlateau);
    // Flat walkable plateau under St. Michael's plaza & Upper Funicular (x: -108..-71, z: -21..18)
    const onCorePlateau = wx >= -108.0 && wz >= -21.0 && wz <= 18.0;
    if (onCorePlateau) {
      h = 25.85;
    } else if (wx >= -73.0) {
      // Seamless weld with hillGeo east edge
      let edgeH = 26.0;
      if (wz > 38) edgeH *= Math.max(0, 1 - (wz - 38) / 12);
      else if (wz < -20) edgeH *= Math.max(0, 1 - (-20 - wz) / 18);
      h = edgeH;
    } else {
      h += Math.sin(wx * 0.16 + wz * 0.13) * 0.65 * Math.min(1, h / 12);
    }
    upPos.setY(i, Math.max(0, h - 0.15));
  }
  upperHillGeo.computeVertexNormals();
  const upperHillMesh = new THREE.Mesh(upperHillGeo, farGroundMat);
  upperHillMesh.position.set(-112, 0, 4);
  upperHillMesh.receiveShadow = true;
  terrainGroup.add(upperHillMesh);

  // Granite masonry retaining bastion & stone plaza cap on Upper Volodymyrska Hill (flush at y = 26)
  const upperPlazaRetainer = new THREE.Mesh(
    track(new THREE.BoxGeometry(35.2, 3.6, 43.2)),
    graniteMat,
  );
  upperPlazaRetainer.position.set(-90.5, 23.85, -2);
  upperPlazaRetainer.receiveShadow = true;
  const upperPlazaCap = new THREE.Mesh(
    track(new THREE.BoxGeometry(36, 0.7, 44)),
    plazaMat,
  );
  upperPlazaCap.position.set(-90.5, 25.67, -2);
  upperPlazaCap.receiveShadow = true;
  terrainGroup.add(upperPlazaRetainer, upperPlazaCap);

  // Sculpted snowy Khreshchatyi hillside ridge rising smoothly from Podil/Uzviz (x = -36) up to Arch plateau (y = 26)
  const khHillGeo = track(new THREE.PlaneGeometry(110, 132, 32, 32));
  khHillGeo.rotateX(-Math.PI / 2);
  const khPos = khHillGeo.attributes.position;
  for (let i = 0; i < khPos.count; i++) {
    const wx = khPos.getX(i) - 88; // covers x: -143..-33
    const wz = khPos.getZ(i) - 84; // covers z: -150..-18
    const distArch = Math.hypot((wx + 89.0) / 29.0, (wz + 86.0) / 29.0);
    const eastSlope = THREE.MathUtils.clamp((-35.0 - wx) / 38.0, 0, 1);
    const westDrop = 1 - THREE.MathUtils.smoothstep(wx, -116.0, -142.0);
    const southSlope = THREE.MathUtils.clamp((wz + 147.0) / 34.0, 0, 1);
    const northSlope = THREE.MathUtils.clamp((-20.0 - wz) / 24.0, 0, 1);
    let h =
      eastSlope *
      eastSlope *
      (3 - 2 * eastSlope) *
      southSlope *
      northSlope *
      (0.25 + 0.75 * westDrop) *
      25.4;
    // Plateau flat top beneath Arch of Freedom & bridge landing abutment
    const archBlend = 1 - THREE.MathUtils.smoothstep(distArch, 0.72, 1.35);
    h = Math.max(h, archBlend * 25.4);
    const landingBlend =
      (1 - THREE.MathUtils.smoothstep(Math.abs(wx + 74.5), 4.0, 11.0)) *
      (1 - THREE.MathUtils.smoothstep(Math.abs(wz + 69.5), 6.5, 13.5));
    h = Math.max(h, landingBlend * 25.2);
    // Natural ravine dip directly underneath Glass Bridge span (z: -56..-26, x > -84)
    const bridgeRavine =
      (1 - THREE.MathUtils.smoothstep(Math.abs(wz + 41.0), 8.0, 22.0)) *
      THREE.MathUtils.smoothstep(wx, -96.0, -70.0);
    h *= 1 - bridgeRavine * 0.58;
    khPos.setY(i, Math.max(0, h - 0.15));
  }
  khHillGeo.computeVertexNormals();
  const khHillMesh = new THREE.Mesh(khHillGeo, farGroundMat);
  khHillMesh.position.set(-88, 0, -84);
  khHillMesh.receiveShadow = true;
  terrainGroup.add(khHillMesh);

  // Rounded granite-retained stone plateau around Arch of Freedom + bridge landing abutment flush at y = 26
  const archPlazaRetainer = new THREE.Mesh(
    track(new THREE.CylinderGeometry(24.6, 26.8, 4.2, 32)),
    graniteMat,
  );
  archPlazaRetainer.position.set(-89.0, 23.4, -86.0);
  archPlazaRetainer.receiveShadow = true;
  const archPlazaDeck = new THREE.Mesh(
    track(new THREE.CylinderGeometry(24.8, 25.4, 0.9, 32)),
    plazaMat,
  );
  archPlazaDeck.position.set(-89.0, 25.55, -86.0);
  archPlazaDeck.receiveShadow = true;
  const bridgeLandingRetainer = new THREE.Mesh(
    track(new THREE.BoxGeometry(10.1, 4.5, 15.6)),
    graniteMat,
  );
  bridgeLandingRetainer.position.set(-74.5, 23.2, -69.5);
  const bridgeLandingPad = new THREE.Mesh(
    track(new THREE.BoxGeometry(10.5, 0.9, 16.0)),
    plazaMat,
  );
  bridgeLandingPad.position.set(-74.5, 25.55, -69.5);
  bridgeLandingPad.receiveShadow = true;
  terrainGroup.add(archPlazaRetainer, archPlazaDeck, bridgeLandingRetainer, bridgeLandingPad);

  // 8. Walkable Pedestrian Staircase / Snowy Hill Path
  const stairGroup = new THREE.Group();
  const stepCount = 54;
  const stepGeo = track(new THREE.BoxGeometry(1.15, 0.55, 4.4));
  const stairSteps = new THREE.InstancedMesh(stepGeo, graniteMat, stepCount);
  const stepSnowGeo = track(new THREE.BoxGeometry(0.95, 0.08, 4.42));
  const stepSnow = new THREE.InstancedMesh(stepSnowGeo, snowCapMat, stepCount);

  for (let i = 0; i < stepCount; i++) {
    const t = (i + 0.5) / stepCount;
    const sx = -18 - t * 54;
    const sy = t * 26 - 0.12;
    dummy.position.set(sx, sy, -13.8);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    stairSteps.setMatrixAt(i, dummy.matrix);

    dummy.position.set(sx, sy + 0.29, -13.8);
    dummy.updateMatrix();
    stepSnow.setMatrixAt(i, dummy.matrix);
  }
  stairSteps.instanceMatrix.needsUpdate = true;
  stairSteps.computeBoundingSphere();
  stepSnow.instanceMatrix.needsUpdate = true;
  stepSnow.computeBoundingSphere();
  stairGroup.add(stairSteps, stepSnow);
  terrainGroup.add(stairGroup);

  scene.add(terrainGroup);

  const duskTop = new THREE.Color(0x0a1426);
  const duskHor = new THREE.Color(0x273f63);
  const dayTop = new THREE.Color(0x5b95d0);
  const dayHor = new THREE.Color(0xc5ddf2);

  return {
    waterMesh,
    updateSky: (isDay: boolean, dt: number) => {
      const k = 1 - Math.exp(-3.5 * dt);
      skyUniforms.uTop.value.lerp(isDay ? dayTop : duskTop, k);
      skyUniforms.uHorizon.value.lerp(isDay ? dayHor : duskHor, k);
      moonMesh.visible = !isDay;
    },
    dispose: () => {
      scene.remove(terrainGroup);
      disposables.forEach((d) => d.dispose());
    },
  };
}
