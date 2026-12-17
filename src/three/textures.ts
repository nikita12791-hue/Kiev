import * as THREE from 'three';

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function configureDataTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export interface KyivTextureLibrary {
  snowGround: THREE.CanvasTexture;
  cobblestoneSnow: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  asphaltSnow: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  graniteWall: THREE.CanvasTexture;
  facadeCream: THREE.CanvasTexture;
  facadeOchre: THREE.CanvasTexture;
  facadeSage: THREE.CanvasTexture;
  facadeBrick: THREE.CanvasTexture;
  facadeBankGlass: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  marbleFloor: THREE.CanvasTexture;
  riverIce: THREE.CanvasTexture;
  metroSign: THREE.CanvasTexture;
  kontraktovaMetroSign: THREE.CanvasTexture;
  maidanMetroSign: THREE.CanvasTexture;
  maidanSign: THREE.CanvasTexture;
  heroesAlleySign: THREE.CanvasTexture;
  andriivskyiSign: THREE.CanvasTexture;
  stAndrewSign: THREE.CanvasTexture;
  giftShopSign: THREE.CanvasTexture;
  conservatorySign: THREE.CanvasTexture;
  planetariumSign: THREE.CanvasTexture;
  glavposhtamtSign: THREE.CanvasTexture;
  hotelUkraineSign: THREE.CanvasTexture;
  globusSign: THREE.CanvasTexture;
  sofiaSign: THREE.CanvasTexture;
  goldenGateSign: THREE.CanvasTexture;
  photoBoothSign: THREE.CanvasTexture;
  mangalSign: THREE.CanvasTexture;
  huskySign: THREE.CanvasTexture;
  concertStageSign: THREE.CanvasTexture;
  skiJumpSign: THREE.CanvasTexture;
  hockeySign: THREE.CanvasTexture;
  busStopSign: THREE.CanvasTexture;
  busSign: THREE.CanvasTexture;
  tramSign: THREE.CanvasTexture;
  funicularSign: THREE.CanvasTexture;
  streetSign: THREE.CanvasTexture;
  andriivskaSign: THREE.CanvasTexture;
  ukrsibSign: THREE.CanvasTexture;
  rooftopSign: THREE.CanvasTexture;
  museumSign: THREE.CanvasTexture;
  cinemaSign: THREE.CanvasTexture;
  iceRinkSign: THREE.CanvasTexture;
  trukhanivSign: THREE.CanvasTexture;
  bridgeSign: THREE.CanvasTexture;
  riverPortSign: THREE.CanvasTexture;
  xmasFairSign: THREE.CanvasTexture;
  autoSalonSign: THREE.CanvasTexture;
  archSign: THREE.CanvasTexture;
  raceSign: THREE.CanvasTexture;
  cinemaFrames: THREE.CanvasTexture[];
  cafeSign: THREE.CanvasTexture;
  marketSign: THREE.CanvasTexture;
  bakerySign: THREE.CanvasTexture;
  gasStationSign: THREE.CanvasTexture;
  lampHalo: THREE.CanvasTexture;
  snowflake: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

export function createKyivTextures(maxAnisotropy: number): KyivTextureLibrary {
  const allTextures: THREE.CanvasTexture[] = [];
  const track = (tex: THREE.CanvasTexture) => {
    allTextures.push(tex);
    return tex;
  };

  // 1. Fresh snow texture with subtle wind-blown drift grain
  const snowGround = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#e8eff7';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = 1 + Math.random() * 3.5;
      const shade = 222 + Math.floor(Math.random() * 33);
      ctx.fillStyle = `rgba(${shade}, ${Math.min(255, shade + 4)}, 255, 0.36)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return configureColorTexture(c, maxAnisotropy, 16, 16);
  })());

  // 2. Snowy Kyiv cobblestone plaza + matching bump heightmap
  const [cobblestoneSnow, cobbleBump] = (() => {
    const [c, ctx] = createCanvas(512, 512);
    const [bc, bctx] = createCanvas(512, 512);
    ctx.fillStyle = '#8b95a3';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#404040';
    bctx.fillRect(0, 0, 512, 512);

    const rows = 16;
    const cols = 12;
    const cellH = 512 / rows;
    const cellW = 512 / cols;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cellW * 0.5);
      for (let col = -1; col <= cols; col++) {
        const x = col * cellW + offset;
        const y = r * cellH;
        const tone = 105 + Math.floor(Math.random() * 45);
        ctx.fillStyle = `rgb(${tone}, ${tone + 6}, ${tone + 14})`;
        ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

        const bTone = 155 + Math.floor(Math.random() * 55);
        bctx.fillStyle = `rgb(${bTone}, ${bTone}, ${bTone})`;
        bctx.fillRect(x + 3, y + 3, cellW - 6, cellH - 6);

        if (Math.random() > 0.35) {
          ctx.fillStyle = 'rgba(235, 243, 252, 0.65)';
          ctx.fillRect(x + 1, y + 1, cellW - 2, 5);
        }
      }
    }
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const rad = 14 + Math.random() * 35;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
      g.addColorStop(0, 'rgba(238, 245, 252, 0.72)');
      g.addColorStop(1, 'rgba(238, 245, 252, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    return [
      track(configureColorTexture(c, maxAnisotropy, 14, 14)),
      track(configureDataTexture(bc, maxAnisotropy, 14, 14)),
    ];
  })();

  // 3. Winter street asphalt with icy reflections in tire tracks
  const [asphaltSnow, asphaltRoughness] = (() => {
    const [c, ctx] = createCanvas(512, 512);
    const [rc, rctx] = createCanvas(512, 512);
    ctx.fillStyle = '#293240';
    ctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = '#c8c8c8';
    rctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 36 + Math.floor(Math.random() * 30);
      ctx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 10}, 0.55)`;
      ctx.fillRect(x, y, 2, 2);
    }
    // Snowy curb slush bands
    ctx.fillStyle = 'rgba(225, 236, 247, 0.58)';
    ctx.fillRect(0, 0, 44, 512);
    ctx.fillRect(468, 0, 44, 512);
    rctx.fillStyle = '#ededed';
    rctx.fillRect(0, 0, 44, 512);
    rctx.fillRect(468, 0, 44, 512);

    // Polished dark wet/icy tire tracks (lower roughness = glossy lamp reflections!)
    ctx.fillStyle = 'rgba(16, 22, 30, 0.45)';
    ctx.fillRect(108, 0, 62, 512);
    ctx.fillRect(342, 0, 62, 512);
    rctx.fillStyle = '#484848';
    rctx.fillRect(108, 0, 62, 512);
    rctx.fillRect(342, 0, 62, 512);

    // Dashed winter lane marking
    ctx.fillStyle = 'rgba(240, 244, 248, 0.82)';
    for (let y = 16; y < 512; y += 96) {
      ctx.fillRect(252, y, 8, 50);
    }
    return [
      track(configureColorTexture(c, maxAnisotropy, 1, 10)),
      track(configureDataTexture(rc, maxAnisotropy, 1, 10)),
    ];
  })();

  // 4. Granite embankment blocks
  const graniteWall = track((() => {
    const [c, ctx] = createCanvas(512, 256);
    ctx.fillStyle = '#6f6664';
    ctx.fillRect(0, 0, 512, 256);
    const rows = 4;
    const cols = 6;
    const w = 512 / cols;
    const h = 256 / rows;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (w * 0.5);
      for (let col = -1; col <= cols; col++) {
        const tone = 95 + Math.floor(Math.random() * 35);
        ctx.fillStyle = `rgb(${tone + 10}, ${tone}, ${tone - 2})`;
        ctx.fillRect(col * w + shift + 2, r * h + 2, w - 4, h - 4);
      }
    }
    const frost = ctx.createLinearGradient(0, 0, 0, 45);
    frost.addColorStop(0, 'rgba(235, 243, 252, 0.78)');
    frost.addColorStop(1, 'rgba(235, 243, 252, 0)');
    ctx.fillStyle = frost;
    ctx.fillRect(0, 0, 512, 45);
    return configureColorTexture(c, maxAnisotropy, 12, 1);
  })());

  // 5. Historic Kyiv Podil building facades (richer windows, shutters & relief)
  const makeFacade = (baseHex: string, trimHex: string, isBrick = false) => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    if (isBrick) {
      for (let r = 0; r < 32; r++) {
        const y = r * 16;
        const off = (r % 2) * 16;
        for (let x = -16; x < 512; x += 32) {
          const shade = Math.floor(Math.random() * 24) - 12;
          ctx.fillStyle = `rgba(${150 + shade}, ${82 + shade}, ${66 + shade}, 0.55)`;
          ctx.fillRect(x + off + 1, y + 1, 29, 13);
        }
      }
    } else {
      for (let i = 0; i < 2200; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.03)';
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 4);
      }
    }

    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 0, 512, 18);
    ctx.fillRect(0, 170, 512, 10);
    ctx.fillRect(0, 340, 512, 12);

    const cols = 4;
    const rows = 3;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const wx = 34 + col * 120;
        const wy = 38 + r * 164;
        const ww = 66;
        const wh = 104;

        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(wx - 4, wy - 4, ww + 12, wh + 16);

        ctx.fillStyle = trimHex;
        ctx.fillRect(wx - 6, wy - 6, ww + 12, wh + 14);

        const isLit = ((r * 7 + col * 13 + baseHex.charCodeAt(1)) % 5) !== 0;
        if (isLit) {
          const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
          grad.addColorStop(0, '#ffe09e');
          grad.addColorStop(0.65, '#f5b041');
          grad.addColorStop(1, '#d97706');
          ctx.fillStyle = grad;
        } else {
          const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
          grad.addColorStop(0, '#33475e');
          grad.addColorStop(1, '#1d2b3a');
          ctx.fillStyle = grad;
        }
        ctx.fillRect(wx, wy, ww, wh);

        ctx.fillStyle = trimHex;
        ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
        ctx.fillRect(wx, wy + wh * 0.42, ww, 4);

        // Festive New Year window decorations (twinkling curtain lights, Christmas wreaths & paper snowflakes!)
        if (isLit) {
          // Warm fairy-light garland along upper window arch
          const lightCols = ['#fef08a', '#fb7185', '#34d399', '#fde047'];
          for (let lx = 6; lx < ww - 4; lx += 11) {
            const sag = Math.sin((lx / ww) * Math.PI) * 10;
            ctx.fillStyle = lightCols[(lx + r + col) % lightCols.length];
            ctx.beginPath();
            ctx.arc(wx + lx, wy + 8 + sag, 2.8, 0, Math.PI * 2);
            ctx.fill();
          }

          // Evergreen Christmas wreath with red ribbon on alternating windows
          if ((r + col) % 2 === 0) {
            const wcx = wx + ww * 0.5;
            const wcy = wy + wh * 0.68;
            ctx.strokeStyle = '#14532d';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(wcx, wcy, 12, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#e11d48';
            ctx.beginPath();
            ctx.arc(wcx, wcy + 11, 3.6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Crisp white paper snowflake star in window pane
            const sx = wx + ww * 0.28;
            const sy = wy + wh * 0.65;
            ctx.strokeStyle = 'rgba(255,255,255,0.88)';
            ctx.lineWidth = 2;
            for (let a = 0; a < 3; a++) {
              const ang = (a * Math.PI) / 3;
              ctx.beginPath();
              ctx.moveTo(sx - Math.cos(ang) * 7, sy - Math.sin(ang) * 7);
              ctx.lineTo(sx + Math.cos(ang) * 7, sy + Math.sin(ang) * 7);
              ctx.stroke();
            }
          }
        }

        ctx.fillStyle = '#edf4fc';
        ctx.fillRect(wx - 8, wy + wh + 2, ww + 16, 7);
      }
    }
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  };

  const facadeCream = track(makeFacade('#d8cdb8', '#f2ece1'));
  const facadeOchre = track(makeFacade('#cfa36b', '#f3ead9'));
  const facadeSage = track(makeFacade('#8da69a', '#eef2ed'));
  const facadeBrick = track(makeFacade('#9b5344', '#ebd9c8', true));

  // Modern Business Center Glass Curtain Wall for UKRSIBBANK (Andriivska 2/12) with New Year fairy lights
  const facadeBankGlass = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#1b2b3e';
    ctx.fillRect(0, 0, 512, 512);

    const cols = 6;
    const rows = 5;
    const cw = 512 / cols;
    const ch = 512 / rows;

    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cw;
        const y = r * ch;
        const lit = ((r * 5 + col * 3) % 3) !== 0;
        if (lit) {
          const g = ctx.createLinearGradient(x, y, x, y + ch);
          g.addColorStop(0, '#a5d8ff');
          g.addColorStop(0.55, '#fde68a');
          g.addColorStop(1, '#93c5fd');
          ctx.fillStyle = g;
        } else {
          const g = ctx.createLinearGradient(x, y, x, y + ch);
          g.addColorStop(0, '#2a415c');
          g.addColorStop(1, '#1a2a3f');
          ctx.fillStyle = g;
        }
        ctx.fillRect(x + 4, y + 4, cw - 8, ch - 10);

        if (lit && (r + col) % 2 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('❄', x + cw * 0.5, y + ch * 0.58);
        }

        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(x, y, cw, 5);
        ctx.fillRect(x, y, 4, ch);
      }
    }
    ctx.fillStyle = '#d4dde8';
    for (let r = 0; r <= rows; r++) {
      ctx.fillRect(0, r * ch - 4, 512, 8);
    }
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // Interior Warm Hardwood Plank Floor (for Cafe & Gallery)
  const woodFloor = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#7c4a2d';
    ctx.fillRect(0, 0, 512, 512);
    const planks = 8;
    const pw = 512 / planks;
    for (let i = 0; i < planks; i++) {
      const shade = (i % 3) * 10 - 10;
      ctx.fillStyle = `rgb(${124 + shade}, ${74 + shade}, ${45 + shade})`;
      ctx.fillRect(i * pw + 2, 0, pw - 4, 512);
      ctx.fillStyle = 'rgba(40, 20, 10, 0.25)';
      ctx.fillRect(i * pw, 0, 2, 512);
      for (let s = 0; s < 512; s += 128) {
        const y = s + ((i * 53) % 128);
        ctx.fillRect(i * pw, y, pw, 2);
      }
    }
    return configureColorTexture(c, maxAnisotropy, 3, 3);
  })());

  // Interior Polished Granite/Marble Floor (for Ukrsibbank & Metro Vestibule)
  const marbleFloor = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#d6dce5';
    ctx.fillRect(0, 0, 512, 512);
    const tile = 128;
    for (let y = 0; y < 512; y += tile) {
      for (let x = 0; x < 512; x += tile) {
        const v = 212 + Math.floor(Math.random() * 18);
        ctx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 10})`;
        ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 12, y + 24);
        ctx.lineTo(x + tile - 16, y + tile - 20);
        ctx.stroke();
      }
    }
    return configureColorTexture(c, maxAnisotropy, 3, 3);
  })());

  // 6. Frozen Dnieper River ice & dark water
  const riverIce = track((() => {
    const [c, ctx] = createCanvas(512, 512);
    ctx.fillStyle = '#1b3148';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 75; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const w = 30 + Math.random() * 90;
      const h = 12 + Math.random() * 40;
      ctx.fillStyle = `rgba(202, 224, 242, ${0.2 + Math.random() * 0.36})`;
      ctx.fillRect(x, y, w, h);
    }
    return configureColorTexture(c, maxAnisotropy, 6, 10);
  })());

  // 7. Metro Sign
  const metroSign = track((() => {
    const [c, ctx] = createCanvas(512, 160);
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 148);
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 82px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('М', 64, 82);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ПОШТОВА ПЛОЩА', 120, 68);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('СТАНЦІЯ МЕТРО · КИЇВ', 120, 108);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const kontraktovaMetroSign = track((() => {
    const [c, ctx] = createCanvas(512, 160);
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 148);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 82px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('М', 64, 82);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('КОНТРАКТОВА ПЛ.', 118, 68);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('СТАНЦІЯ МЕТРО · ПОДІЛ', 118, 108);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const maidanMetroSign = track((() => {
    const [c, ctx] = createCanvas(512, 160);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 148);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 82px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('М', 64, 82);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('МАЙДАН НЕЗАЛЕЖНОСТІ', 114, 68);
    ctx.fillStyle = '#fde047';
    ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ЦЕНТР КИЄВА · СИНЯ ГІЛКА', 114, 108);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // 8. Funicular Sign
  const funicularSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#172554';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 54px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ФУНІКУЛЕР', 256, 56);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ПОШТОВА ПЛОЩА — МИХАЙЛІВСЬКА ГОРА', 256, 98);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // 9. Street Signs
  const makeStreetSign = (title: string) => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 64);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  };

  const streetSign = track(makeStreetSign('вул. П. Сагайдачного'));
  const andriivskaSign = track(makeStreetSign('вул. Андріївська, 2/12'));

  // 10. UKRSIBBANK Sign
  const ukrsibSign = track((() => {
    const [c, ctx] = createCanvas(640, 160);
    ctx.fillStyle = '#052e16';
    ctx.fillRect(0, 0, 640, 160);
    ctx.fillStyle = '#00915a';
    ctx.fillRect(0, 0, 640, 18);
    ctx.fillRect(0, 142, 640, 18);
    ctx.fillStyle = '#00915a';
    ctx.fillRect(28, 36, 84, 88);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 70, 82);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 46px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('UKRSIBBANK', 136, 68);
    ctx.fillStyle = '#86efac';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BNP PARIBAS GROUP · АНДРІЇВСЬКА, 2/12', 136, 112);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // 11. Podil Kava Cafe Sign
  const cafeSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#2c1810';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 42px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ПОДОЛ КАВА', 256, 52);
    ctx.fillStyle = '#fcd34d';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ВХІД ВІДКРИТО · КАВ’ЯРНЯ', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const marketSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#0f291e';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#ecfdf5';
    ctx.font = '700 40px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ПОДІЛ МАРКЕТ', 256, 52);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ПРОДУКТИ · НАПОЇ · 24/7', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const bakerySign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#3b1f14';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#ffedd5';
    ctx.font = '700 40px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ХЛІБ І СІЛЬ', 256, 52);
    ctx.fillStyle = '#fdba74';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ПЕКАРНЯ · ГАРЯЧА ВИПІЧКА', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const gasStationSign = track((() => {
    const [c, ctx] = createCanvas(512, 144);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 144);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 502, 134);
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('АЗС · СТО ПОДІЛ', 256, 52);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ПАЛЬНЕ · ФАРБУВАННЯ АВТО', 256, 100);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const rooftopSign = track((() => {
    const [c, ctx] = createCanvas(640, 144);
    ctx.fillStyle = '#052e16';
    ctx.fillRect(0, 0, 640, 144);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 628, 132);
    ctx.fillStyle = '#ecfdf5';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ОГЛЯДОВА ТЕРАСА · 6 ПОВЕРХ', 320, 54);
    ctx.fillStyle = '#fda4af';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('UKRSIBBANK · ПАНОРАМА ПОДІЛ · З НОВИМ РОКОМ!', 320, 102);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const museumSign = track((() => {
    const [c, ctx] = createCanvas(640, 144);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, 0, 640, 144);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 628, 132);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('МУЗЕЙ КИЄВА ТА ПОДОЛУ', 320, 52);
    ctx.fillStyle = '#fcd34d';
    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ВХІД ВІДКРИТО · ЕКСПОЗИЦІЯ ТА АРТЕФАКТИ', 320, 102);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const cinemaSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('КІНОТЕАТР «ЖОВТЕНЬ»', 256, 52);
    ctx.fillStyle = '#fca5a5';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('НОВОГІДНІ ПРЕМ’ЄРИ · ПОДІЛ', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const iceRinkSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#f0f9ff';
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ЗИМОВА КОВЗАНКА 2026', 256, 52);
    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ЛЬОДОВА АРЕНА · ПОДІЛ', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const trukhanivSign = track((() => {
    const [c, ctx] = createCanvas(640, 144);
    ctx.fillStyle = '#143326';
    ctx.fillRect(0, 0, 640, 144);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, 628, 132);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ТРУХАНІВ ПАВІЛЬЙОН', 320, 52);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ГАРЯЧА КАВА · ПРОКАТ · ВЕЛОДОРІЖКА', 320, 100);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const bridgeSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#0f2744';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#f0f9ff';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ПІШОХІДНИЙ МІСТ ЧЕРЕЗ ДНІПРО', 320, 48);
    ctx.fillStyle = '#fde047';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ПОШТОВА ПЛОЩА ⇄ ТРУХАНІВ ОСТРІВ', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const riverPortSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#172554';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('РІЧКОВИЙ ВОКЗАЛ · ТЕПЛОХОД «КАШТАН»', 320, 48);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ВХІД ВІДКРИТО · ВИХІД НА ПРИЧАЛ ДНІПРА', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const xmasFairSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#4c0519';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('РІЗДВЯНИЙ ЯРМАРОК · ПОШТОВА', 320, 48);
    ctx.fillStyle = '#fda4af';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ТЮБІНГ-ГІРКА · СНІЖНИЙ ТИР · ГЛІНТВЕЙН', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const autoSalonSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('АВТОСАЛОН · ПОДІЛ МОТОРС', 320, 48);
    ctx.fillStyle = '#fca5a5';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('СПОРТ КУПЕ · 4x4 ДЖИП · СЕДАН', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const archSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('СКЛЯНИЙ МІСТ → АРКА СВОБОДИ', 320, 48);
    ctx.fillStyle = '#fde047';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ПАНОРАМА КИЄВА ТА ДНІПРА · 26 М', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const raceSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#facc15';
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('СТАРТ · СПРИНТ НАБЕРЕЖНОЮ', 320, 48);
    ctx.fillStyle = '#4ade80';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ЧЕКПОІНТИ ВЗДОВЖ ДНІПРА · ПРИЗ +300 ₴', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // 4 Cinema movie frames shown on the screen inside Zhovten Cinema
  const cinemaFrames = [
    { bg1: '#1e1b4b', bg2: '#312e81', title: 'ЗИМОВА КАЗКА НА ПОДОЛІ', sub: 'Київ · Новорічна прем’єра', accent: '#fde047', motif: 'domes' },
    { bg1: '#0c4a6e', bg2: '#1e3a8a', title: 'ВОГНІ НАД ДНІПРОМ', sub: 'Романтика зимового Києва', accent: '#38bdf8', motif: 'bridge' },
    { bg1: '#4c0519', bg2: '#881337', title: 'РАДОЩІ НОВОГО РОКУ', sub: 'Сніг, кава та прогулянка удвох', accent: '#fb7185', motif: 'tree' },
    { bg1: '#052e16', bg2: '#14532d', title: 'З НОВИМ РОКОМ 2026!', sub: 'Кінотеатр «Жовтень» · Поділ', accent: '#facc15', motif: 'fireworks' },
  ].map((fr) =>
    track((() => {
      const [c, ctx] = createCanvas(512, 256);
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, fr.bg1);
      grad.addColorStop(1, fr.bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);

      // Cinematic snowy horizon & stars
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 36; i++) {
        ctx.beginPath();
        ctx.arc((i * 73) % 512, 18 + ((i * 41) % 130), (i % 2) + 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 205, 512, 51);

      if (fr.motif === 'domes') {
        ctx.fillStyle = '#fbbf24';
        [150, 256, 362].forEach((cx, idx) => {
          ctx.fillRect(cx - 22, 130, 44, 75);
          ctx.beginPath();
          ctx.arc(cx, 128, idx === 1 ? 26 : 18, Math.PI, 0);
          ctx.fill();
        });
      } else if (fr.motif === 'bridge') {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(40, 205);
        ctx.quadraticCurveTo(256, 75, 472, 205);
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(150, 95, 10, 110);
        ctx.fillRect(352, 95, 10, 110);
      } else if (fr.motif === 'tree') {
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.moveTo(256, 58);
        ctx.lineTo(196, 205);
        ctx.lineTo(316, 205);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(256, 54, 10, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        [130, 382].forEach((fx) => {
          for (let a = 0; a < 8; a++) {
            const ang = (a / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(fx, 86);
            ctx.lineTo(fx + Math.cos(ang) * 34, 86 + Math.sin(ang) * 34);
            ctx.stroke();
          }
        });
      }

      ctx.fillStyle = 'rgba(10, 15, 28, 0.72)';
      ctx.fillRect(32, 154, 448, 76);
      ctx.fillStyle = fr.accent;
      ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fr.title, 256, 188);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(fr.sub, 256, 216);
      return configureColorTexture(c, maxAnisotropy, 1, 1);
    })()),
  );

  // 12. Warm radial streetlamp glow halo
  const lampHalo = track((() => {
    const [c, ctx] = createCanvas(128, 128);
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(255, 224, 150, 0.85)');
    g.addColorStop(0.35, 'rgba(255, 185, 80, 0.35)');
    g.addColorStop(1, 'rgba(255, 160, 40, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // 13. Soft radial snowflake sprite
  const snowflake = track((() => {
    const [c, ctx] = createCanvas(64, 64);
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.4, 'rgba(235, 245, 255, 0.85)');
    g.addColorStop(1, 'rgba(235, 245, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  // 14. Soft radial contact shadow
  const contactShadow = track((() => {
    const [c, ctx] = createCanvas(128, 128);
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, 'rgba(10, 18, 30, 0.65)');
    g.addColorStop(1, 'rgba(10, 18, 30, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const maidanSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#0f2342';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#fde047';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('МАЙДАН НЕЗАЛЕЖНОСТІ', 320, 48);
    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('МОНУМЕНТ · ЛЯДСЬКІ ВОРОТА · ГОЛОВНА ЯЛИНКА', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const heroesAlleySign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('АЛЕЯ ГЕРОЇВ НЕБЕСНОЇ СОТНІ', 320, 48);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('МЕМОРІАЛ · КАПЛИЦЯ · ДЗВІН ПАМ’ЯТІ', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const andriivskyiSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#2d1a10';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('АНДРІЇВСЬКИЙ УЗВІЗ', 320, 48);
    ctx.fillStyle = '#fed7aa';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('СУВЕНІРИ · ВЕРНІСАЖ · ВГОРУ ДО ЦЕРКВИ', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const stAndrewSign = track((() => {
    const [c, ctx] = createCanvas(640, 128);
    ctx.fillStyle = '#0c4a52';
    ctx.fillRect(0, 0, 640, 128);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 630, 118);
    ctx.fillStyle = '#fef9c3';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('АНДРІЇВСЬКА ЦЕРКВА · XVIII СТ.', 320, 48);
    ctx.fillStyle = '#a7f3d0';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ОГЛЯДОВА ТЕРАСА НАД ПОДОЛОМ', 320, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const giftShopSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#4c0519';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#ffe4e6';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('КИЇВСЬКІ СУВЕНІРИ & КВІТИ', 256, 48);
    ctx.fillStyle = '#fda4af';
    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ТРОЯНДИ · ВЕДМЕДИК · ЗИМОВИЙ ШАРФ', 256, 92);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const busStopSign = track((() => {
    const [c, ctx] = createCanvas(256, 128);
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 246, 118);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 40px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A · 62', 128, 46);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ЗУПИНКА АВТОБУСА', 128, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const busSign = track((() => {
    const [c, ctx] = createCanvas(512, 96);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 96);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('62  МАЙДАН ⇄ КОНТРАКТОВА', 256, 48);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const tramSign = track((() => {
    const [c, ctx] = createCanvas(512, 96);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 88);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('№ 14  НОВОРІЧНИЙ ТРАМВАЙ', 256, 48);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const conservatorySign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#ecfdf5';
    ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ЗИМОВА ОРАНЖЕРЕЯ', 256, 50);
    ctx.fillStyle = '#a7f3d0';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('КИЇВСЬКИЙ САД · ЧАЙ ТА КВІТИ', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const planetariumSign = track((() => {
    const [c, ctx] = createCanvas(512, 128);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#818cf8';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = '#e0e7ff';
    ctx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('КИЇВСЬКИЙ ПЛАНЕТАРІЙ', 256, 50);
    ctx.fillStyle = '#fcd34d';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ЗОРЯНИЙ КУПОЛ · ВХІД ВІДКРИТО', 256, 94);
    return configureColorTexture(c, maxAnisotropy, 1, 1);
  })());

  const makeBannerSign = (
    bgHex: string,
    strokeHex: string,
    title: string,
    titleColor: string,
    sub: string,
    subColor: string,
  ) =>
    track((() => {
      const [c, ctx] = createCanvas(512, 128);
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = strokeHex;
      ctx.lineWidth = 5;
      ctx.strokeRect(5, 5, 502, 118);
      ctx.fillStyle = titleColor;
      ctx.font = 'bold 31px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 256, 48);
      ctx.fillStyle = subColor;
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(sub, 256, 94);
      return configureColorTexture(c, maxAnisotropy, 1, 1);
    })());

  const glavposhtamtSign = makeBannerSign('#1e293b', '#facc15', 'ГОЛОВПОШТАМТ', '#fef08a', 'КИЇВ · ЛИСТІВКИ ТА ПОШТА', '#e2e8f0');
  const hotelUkraineSign = makeBannerSign('#0f172a', '#fbbf24', 'ГОТЕЛЬ «УКРАЇНА»', '#fde68a', 'ПАНОРАМА · ЛІФТ НА БАЛКОН', '#bae6fd');
  const globusSign = makeBannerSign('#172554', '#38bdf8', 'ТЦ «ГЛОБУС»', '#f0f9ff', 'БУТІК ОДЯГУ · ФУДКОРТ', '#fde047');
  const sofiaSign = makeBannerSign('#064e3b', '#fcd34d', 'СОФІЙСЬКА ПЛОЩА', '#fef3c7', 'СВЯТА СОФІЯ · ВЕРХНІЙ КИЇВ', '#a7f3d0');
  const goldenGateSign = makeBannerSign('#451a03', '#f59e0b', 'ЗОЛОТІ ВОРОТА', '#fef3c7', 'МУЗЕЙ · ОГЛЯДОВИЙ ВАЛ', '#fde68a');
  const photoBoothSign = makeBannerSign('#701a75', '#f472b6', 'ФОТОБУДКА «МАЙДАН»', '#fdf4ff', 'МИТТЄВЕ ФОТО НА ПАМʼЯТЬ', '#fbcfe8');
  const mangalSign = makeBannerSign('#7c2d12', '#fb923c', 'МАНГАЛ · BBQ АЛЬТАНКА', '#ffedd5', 'ШАШЛИК · ГЛІНТВЕЙН · ТРУХАНІВ', '#fde047');
  const huskySign = makeBannerSign('#0c4a6e', '#7dd3fc', 'ХАСКІ-ПАРК · САНЧАТА', '#f0f9ff', 'ТРУХАНІВ ОСТРІВ · КАТАННЯ', '#bae6fd');
  const concertStageSign = makeBannerSign('#312e81', '#f43f5e', 'СЦЕНА МАЙДАНУ LIVE', '#ffe4e6', 'ЗИМОВИЙ КОНЦЕРТ · ТАНЦІ', '#fde047');
  const skiJumpSign = makeBannerSign('#0f172a', '#22d3ee', 'ЛИЖНИЙ ТРАМПЛІН', '#ecfeff', 'СКЛОН 7.5 М · ТРУХАНІВ', '#7dd3fc');
  const hockeySign = makeBannerSign('#1e3a8a', '#f8fafc', 'ДНІПРО ХОКЕЙ-АРЕНА', '#ffffff', 'КИДОК ПО ВОРОТАХ · +80 ₴', '#fde047');

  return {
    snowGround,
    cobblestoneSnow,
    cobbleBump,
    asphaltSnow,
    asphaltRoughness,
    graniteWall,
    facadeCream,
    facadeOchre,
    facadeSage,
    facadeBrick,
    facadeBankGlass,
    woodFloor,
    marbleFloor,
    riverIce,
    metroSign,
    kontraktovaMetroSign,
    maidanMetroSign,
    maidanSign,
    heroesAlleySign,
    andriivskyiSign,
    stAndrewSign,
    giftShopSign,
    conservatorySign,
    planetariumSign,
    glavposhtamtSign,
    hotelUkraineSign,
    globusSign,
    sofiaSign,
    goldenGateSign,
    photoBoothSign,
    mangalSign,
    huskySign,
    concertStageSign,
    skiJumpSign,
    hockeySign,
    busStopSign,
    busSign,
    tramSign,
    funicularSign,
    streetSign,
    andriivskaSign,
    ukrsibSign,
    rooftopSign,
    museumSign,
    cinemaSign,
    iceRinkSign,
    trukhanivSign,
    bridgeSign,
    riverPortSign,
    xmasFairSign,
    autoSalonSign,
    archSign,
    raceSign,
    cinemaFrames,
    cafeSign,
    marketSign,
    bakerySign,
    gasStationSign,
    lampHalo,
    snowflake,
    contactShadow,
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
    },
  };
}
