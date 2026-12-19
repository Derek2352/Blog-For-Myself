'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AudioLines, MapPin, Maximize2, Minimize2, Pause, Play } from 'lucide-react';
import { HARBOUR_ART } from '@/lib/editorial-art';
import { motionReduced } from '@/lib/a11y-prefs';
import { HarbourAudio } from '@/lib/harbour-audio';

/**
 * Coordinates live in the 1344 × 756 paper space of `public/harbour-stage.webp`.
 *
 * Every parallax layer uses exact paper-space units converted identically
 * (`(dx / VIEW_W) * 100%` for DOM layers and `translate(dx dy)` for SVG layers)
 * so the raster stage, water canvas, skyline lights, moving Star Ferry, and
 * foreground balcony/cat stay sub-pixel locked at every viewport size.
 */

const VIEW_W = 1344;
const VIEW_H = 756;

// Water canvas region in 1344 × 756 space
const WATER_X = 424;
const WATER_Y = 446;
const WATER_W = 920;
const WATER_H = 310;

// Cat tail anatomical pivot in 1344 × 756 space
const TAIL_PIVOT_X = 1103;
const TAIL_PIVOT_Y = 623;

// Paper airplane swooping path (stays safely below y=86 so top masks never ghost the plane)
const FLIGHT_PATH =
  'M355 224 C480 240 612 90 554 88 C490 86 550 236 732 152 Q815 114 902 92 C1020 62 1126 174 1222 108 Q1292 64 1445 36';

// Gliding seagulls above Victoria Peak and IFC
const GULLS: readonly [number, number, number][] = [
  [855, 150, 0.92],
  [902, 124, 0.64],
  [934, 156, 0.72],
  [978, 114, 0.52],
  [884, 102, 0.48],
];

// Soft painted daylight watercolour cloud wisps above the skyline (light mode only)
const CLOUDS: readonly { x: number; y: number; rx: number; ry: number; speed: number; alpha: number }[] = [
  { x: 540, y: 78, rx: 148, ry: 20, speed: 5.8, alpha: 0.34 },
  { x: 810, y: 112, rx: 175, ry: 22, speed: 4.4, alpha: 0.28 },
  { x: 1030, y: 74, rx: 156, ry: 18, speed: 5.2, alpha: 0.3 },
  { x: 1210, y: 108, rx: 140, ry: 20, speed: 3.9, alpha: 0.26 },
];

// Crisp architectural office-floor bands & tower-crown lights on Central skyscrapers (dark mode)
// [x, y, w, h, phase, warmTier (0=ivory-gold, 1=amber, 2=cool-white office)]
const SKYLINE_LIGHTS: readonly [number, number, number, number, number, number][] = [
  // Far-left waterfront towers (450..655)
  [474, 336, 9, 1.4, 0.2, 0], [486, 351, 7, 1.4, 1.4, 1], [476, 368, 11, 1.4, 2.5, 2],
  [516, 326, 10, 1.4, 2.1, 0], [520, 342, 8, 1.4, 0.7, 1], [518, 360, 12, 1.4, 3.6, 0],
  [562, 338, 11, 1.4, 3.3, 1], [566, 355, 8, 1.4, 1.9, 0], [564, 374, 10, 1.4, 4.0, 2],
  [604, 366, 10, 1.4, 4.1, 0], [606, 384, 8, 1.4, 1.2, 1],
  [638, 344, 10, 1.4, 2.6, 0], [640, 362, 12, 1.4, 0.5, 2], [642, 382, 9, 1.4, 3.1, 1],

  // Bank of China Tower (668..698, y 252..428): crown + geometric truss nodes
  [682, 254, 4, 1.8, 0.3, 2], [674, 276, 12, 1.3, 0.9, 2], [676, 298, 14, 1.3, 2.2, 0],
  [672, 322, 16, 1.3, 3.7, 2], [676, 346, 14, 1.3, 1.1, 0], [674, 372, 16, 1.3, 4.5, 2],
  [678, 398, 12, 1.3, 2.9, 1],

  // Mid-Central skyscraper cluster (710..1022)
  [730, 278, 14, 1.4, 1.6, 0], [732, 296, 11, 1.4, 3.9, 1], [730, 318, 15, 1.4, 0.8, 2],
  [734, 344, 12, 1.4, 2.7, 0], [732, 370, 14, 1.4, 4.3, 1],
  [778, 336, 9, 1.4, 2.4, 0], [780, 356, 11, 1.4, 0.6, 2],
  [814, 344, 10, 1.4, 4.8, 1], [816, 364, 8, 1.4, 1.7, 0],
  [854, 328, 9, 1.4, 1.3, 0], [856, 348, 11, 1.4, 3.2, 2],
  [880, 324, 12, 1.4, 3.1, 1], [882, 346, 10, 1.4, 0.9, 0], [884, 372, 12, 1.4, 2.0, 2],
  [930, 320, 15, 1.4, 2.7, 0], [932, 338, 13, 1.4, 4.2, 2], [934, 358, 15, 1.4, 1.5, 1],
  [932, 382, 12, 1.4, 3.8, 0],
  [982, 332, 11, 1.4, 3.4, 1], [984, 352, 9, 1.4, 0.4, 0],
  [1002, 346, 11, 1.4, 0.6, 0], [1004, 368, 13, 1.4, 2.3, 2], [1004, 392, 10, 1.4, 4.1, 1],

  // IFC Two (1038..1076, y 148..426): crisp crown ribs + tiered horizontal office bands
  [1050, 150, 14, 1.8, 0.3, 0], [1044, 168, 24, 1.4, 1.5, 2], [1046, 188, 18, 1.4, 2.5, 0],
  [1044, 210, 22, 1.4, 1.2, 1], [1048, 234, 16, 1.4, 3.8, 2], [1044, 258, 24, 1.4, 0.9, 0],
  [1046, 284, 20, 1.4, 4.4, 1], [1044, 312, 22, 1.4, 2.1, 2], [1048, 340, 18, 1.4, 3.2, 0],
  [1044, 368, 24, 1.4, 1.7, 1], [1046, 396, 20, 1.4, 4.9, 0],

  // Right-side towers behind and right of the cat (1134..1330)
  [1140, 306, 12, 1.4, 1.8, 0], [1144, 330, 10, 1.4, 3.6, 2], [1142, 356, 12, 1.4, 0.9, 1],
  [1186, 266, 14, 1.5, 0.5, 0], [1188, 288, 12, 1.4, 2.8, 2], [1186, 314, 14, 1.4, 4.0, 1],
  [1218, 318, 14, 1.4, 4.3, 0], [1220, 342, 12, 1.4, 1.1, 2], [1222, 368, 13, 1.4, 2.6, 1],
  [1292, 342, 12, 1.4, 3.0, 0], [1294, 364, 10, 1.4, 1.4, 1],
];

// Subtle crown beacons (only 4 landmark towers get soft atmospheric halo in dark mode)
const CROWN_BEACONS: readonly [number, number, number, string][] = [
  [1057, 152, 18, '#ffe6b0'], // IFC Two crown
  [682, 252, 14, '#c7e2ff'], // Bank of China crown
  [1193, 256, 13, '#ffd996'], // Central Plaza / eastern spire
  [738, 268, 12, '#ffe0a8'], // Cheung Kong Center
];

// Warm ferry cabin window strips lit gently in dark mode
const FERRY_CABIN_LIGHTS: readonly [number, number, number, number][] = [
  [688, 514, 46, 3.8],
  [750, 512, 44, 3.8],
  [814, 507, 44, 3.8],
  [696, 535, 36, 3.2],
  [796, 528, 40, 3.2],
];

// Deterministic specular glints distributed over open harbour water
const GLINTS = Array.from({ length: 40 }, (_, i) => {
  const x = 492 + ((i * 179) % 588);
  const y = 468 + ((i * 89) % 228);
  const scale = 0.42 + (i % 6) / 10;
  const star = i % 4 === 0;
  return { x, y, scale, star, phase: i * 1.73, speed: 1.7 + (i % 4) * 0.42 };
}).filter(({ x, y }) => {
  const railY = x < 850 ? 760 : 754 - (x - 850) * 0.62;
  return y < railY - 12;
});

interface WaterRipple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  maxRadius: number;
  strength: number;
  rings: number;
}

export default function Harbour() {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const clockRef = useRef(0);
  const planeClockRef = useRef(3.4);
  const tailImpulseRef = useRef(0);
  const ripplesRef = useRef<WaterRipple[]>([]);
  const lastHoverRippleRef = useRef({ time: 0, x: -999, y: -999 });
  const audioRef = useRef<HarbourAudio | null>(null);
  const expandBtnRef = useRef<HTMLButtonElement>(null);

  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [dark, setDark] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [fsClock, setFsClock] = useState('');

  // Sync OS reduced-motion, site A11yControls (`a11y-motion`), and dark theme (`html.dark`)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReduced(motionReduced());
      setDark(document.documentElement.classList.contains('dark'));
    };
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    sync();
    media.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', sync);
    };
  }, []);

  // Live HKT clock badge shown only while expanded in fullscreen immersive mode
  useEffect(() => {
    if (!expanded) return;
    const update = () =>
      setFsClock(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Hong_Kong',
        }),
      );
    update();
    const timer = window.setInterval(update, 10_000);
    return () => window.clearInterval(timer);
  }, [expanded]);

  // Toggle `.harbour-expanded` on the parent `.astra-hero` section & lock scroll in fullscreen
  useEffect(() => {
    const hero = hostRef.current?.closest('.astra-hero');
    if (!hero) return;
    hero.classList.toggle('harbour-expanded', expanded);
    document.documentElement.classList.toggle('harbour-fs-open', expanded);

    if (!expanded) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpanded(false);
        window.setTimeout(() => expandBtnRef.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      hero.classList.remove('harbour-expanded');
      document.documentElement.classList.remove('harbour-fs-open');
    };
  }, [expanded]);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const toggleSound = useCallback(async () => {
    if (!audioRef.current) audioRef.current = new HarbourAudio();
    const next = await audioRef.current.setEnabled(!soundOn);
    setSoundOn(next);
  }, [soundOn]);

  const toSceneCoords = useCallback((clientX: number, clientY: number) => {
    const vp = viewportRef.current;
    if (!vp) return null;
    const rect = vp.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const sx = ((clientX - rect.left) / rect.width) * VIEW_W;
    const sy = ((clientY - rect.top) / rect.height) * VIEW_H;
    return { sx, sy };
  }, []);

  const isInOpenWater = (sx: number, sy: number) => {
    if (sx < WATER_X + 18 || sx > VIEW_W - 12 || sy < WATER_Y + 4 || sy > VIEW_H - 8) return false;
    if (sx >= 1058 && sx <= 1254 && sy <= 644) return false;
    const railY = sx < 850 ? 760 : 754 - (sx - 850) * 0.62;
    return sy < railY + 4;
  };

  const spawnRipple = useCallback((sx: number, sy: number, kind: 'click' | 'hover') => {
    if (!isInOpenWater(sx, sy)) return;
    const depth = Math.max(0.28, (sy - WATER_Y) / WATER_H);
    const list = ripplesRef.current;
    list.push({
      x: sx - WATER_X,
      y: sy - WATER_Y,
      age: 0,
      maxAge: kind === 'click' ? 2.6 : 1.55,
      maxRadius: (kind === 'click' ? 68 : 34) * (0.58 + depth * 0.65),
      strength: kind === 'click' ? 0.95 : 0.45,
      rings: kind === 'click' ? 3 : 2,
    });
    if (list.length > 26) list.splice(0, list.length - 26);
    if (kind === 'click') {
      audioRef.current?.pingWater((sx - WATER_X) / WATER_W);
    }
  }, []);

  // Main animation loop (paused when off-screen, hidden tab, user paused, or reduced motion)
  useEffect(() => {
    const vp = viewportRef.current;
    const canvas = canvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    const picture = imgRef.current;
    const hero = hostRef.current?.closest<HTMLElement>('.astra-hero');
    if (!vp || !canvas || !fxCanvas || !picture || !hero) return;

    const waterCtx = canvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    const bgDom = vp.querySelector<HTMLDivElement>('.harbour-layer-bg');
    const bgFxDom = vp.querySelector<HTMLDivElement>('.harbour-layer-bg-fx');
    const bgSvg = vp.querySelector<SVGGElement>('.harbour-layer-bg-svg');
    const midLayer = vp.querySelector<SVGGElement>('.harbour-layer-mid');
    const skyLayer = vp.querySelector<SVGGElement>('.harbour-layer-sky');
    const fgLayer = vp.querySelector<SVGGElement>('.harbour-layer-fg');

    const cloudEls = Array.from(vp.querySelectorAll<SVGEllipseElement>('.harbour-cloud'));
    const lightEls = Array.from(vp.querySelectorAll<SVGRectElement>('.harbour-win-light'));
    const route = vp.querySelector<SVGPathElement>('.harbour-flight-line');
    const trailMask = vp.querySelector<SVGPathElement>('#harbour-trail-mask path');
    const plane = vp.querySelector<SVGGElement>('.harbour-plane');
    const boat = vp.querySelector<SVGGElement>('.harbour-ferry');
    const boatWake = vp.querySelector<SVGPathElement>('.harbour-wake-lines');
    const flock = vp.querySelector<SVGGElement>('.harbour-gulls');
    const wings = flock ? Array.from(flock.children) : [];
    const glints = Array.from(vp.querySelectorAll<SVGGElement>('.harbour-glint'));
    const tailEl = vp.querySelector<SVGGElement>('.harbour-tail');

    if (!route || !trailMask || !plane || !boat || !flock || !tailEl) return;

    const totalLen = route.getTotalLength();
    const SAMPLES = 800;
    const track = Array.from({ length: SAMPLES + 1 }, (_, i) => {
      const d = (i * totalLen) / SAMPLES;
      const p = route.getPointAtLength(d);
      const q = route.getPointAtLength(Math.min(totalLen, d + 1.5));
      return [p.x, p.y, (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI] as const;
    });

    let frame = 0;
    let last = 0;
    let visible = true;
    let targetDx = 0;
    let targetDy = 0;
    let curDx = 0;
    let curDy = 0;
    const still = reduced || paused;

    const onPointerMove = (e: PointerEvent) => {
      if (still) return;
      if (e.pointerType === 'mouse') {
        const box = hero.getBoundingClientRect();
        targetDx = ((e.clientX - box.left) / Math.max(1, box.width) - 0.55) * 11;
        targetDy = ((e.clientY - box.top) / Math.max(1, box.height) - 0.5) * 6;

        const coords = toSceneCoords(e.clientX, e.clientY);
        if (coords && isInOpenWater(coords.sx, coords.sy)) {
          const now = performance.now();
          const prev = lastHoverRippleRef.current;
          const dist = Math.hypot(coords.sx - prev.x, coords.sy - prev.y);
          if (now - prev.time > 145 && dist > 26) {
            lastHoverRippleRef.current = { time: now, x: coords.sx, y: coords.sy };
            spawnRipple(coords.sx, coords.sy, 'hover');
          }
        }
      }
    };

    const onPointerLeave = () => {
      targetDx = 0;
      targetDy = 0;
    };

    const onHeroClick = (e: MouseEvent) => {
      if (still) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, .harbour-plane')) return;
      const coords = toSceneCoords(e.clientX, e.clientY);
      if (!coords) return;

      if (coords.sx >= 1055 && coords.sx <= 1255 && coords.sy >= 370 && coords.sy <= 646) {
        tailImpulseRef.current = 1.0;
        return;
      }

      spawnRipple(coords.sx, coords.sy, 'click');
    };

    const renderFrame = (t: number, dt: number) => {
      const sin = Math.sin;

      // 1. Calm multi-depth pointer parallax (sub-pixel matched across DOM & SVG)
      if (still) {
        curDx = 0;
        curDy = 0;
      } else {
        const ease = Math.min(1, dt * 4.5);
        curDx += (targetDx - curDx) * ease;
        curDy += (targetDy - curDy) * ease;
      }

      const bgX = curDx * 0.42;
      const bgY = curDy * 0.36;
      const bgTransform = `translate3d(${((bgX / VIEW_W) * 100).toFixed(4)}%, ${((bgY / VIEW_H) * 100).toFixed(4)}%, 0)`;
      if (bgDom) bgDom.style.transform = bgTransform;
      if (bgFxDom) bgFxDom.style.transform = bgTransform;
      if (bgSvg) bgSvg.setAttribute('transform', `translate(${bgX.toFixed(2)} ${bgY.toFixed(2)})`);
      if (midLayer) {
        midLayer.setAttribute(
          'transform',
          `translate(${(curDx * 0.72).toFixed(2)} ${(curDy * 0.62).toFixed(2)})`,
        );
      }
      if (skyLayer) {
        skyLayer.setAttribute(
          'transform',
          `translate(${(curDx * 0.95).toFixed(2)} ${(curDy * 0.82).toFixed(2)})`,
        );
      }
      if (fgLayer) {
        fgLayer.setAttribute(
          'transform',
          `translate(${(curDx * 1.15).toFixed(2)} ${(curDy * 0.92).toFixed(2)})`,
        );
      }

      // 2. Subtle drifting daylight sky clouds (hidden in dark mode to keep night sky clean)
      if (!dark) {
        cloudEls.forEach((el, i) => {
          const c = CLOUDS[i];
          const span = 980;
          const cx = 420 + (((c.x - 420 + t * c.speed) % span) + span) % span;
          const edgeFade = Math.min(1, (cx - 420) / 140, (1400 - cx) / 140);
          el.setAttribute('cx', cx.toFixed(1));
          el.setAttribute('opacity', (c.alpha * Math.max(0, edgeFade)).toFixed(3));
        });
      }

      // 3. Dark-mode architectural skyline window lights (steady office bands + gentle shimmer)
      if (dark) {
        lightEls.forEach((el, i) => {
          const [, , , , phase] = SKYLINE_LIGHTS[i];
          const glow = still
            ? 0.78
            : 0.64 + 0.32 * Math.pow(0.5 + 0.5 * sin(t * 0.55 + phase * 1.9), 2);
          el.setAttribute('opacity', glow.toFixed(3));
        });
      }

      // 4. Water canvas: horizontal wave shimmer (inherits exact dark-mode grading as stage image)
      if (waterCtx && picture.complete && picture.naturalWidth > 0) {
        waterCtx.clearRect(0, 0, WATER_W, WATER_H);
        for (let row = 0; row < WATER_H; row += 3) {
          const k = row / WATER_H;
          const waveShift = still
            ? 0
            : (0.28 + 0.72 * k) *
              (sin(row * 0.24 + t * 1.45) * 2.4 + sin(row * 0.11 - t * 1.95) * 1.4);
          const srcX = Math.max(0, Math.min(VIEW_W - WATER_W, WATER_X + waveShift));
          waterCtx.drawImage(picture, srcX, WATER_Y + row, WATER_W, 3, 0, row, WATER_W, 3);
        }
      }

      // 4b. Luminous overlay canvas: warm dark-mode harbour reflections + balanced interactive ripples
      if (fxCtx) {
        fxCtx.clearRect(0, 0, WATER_W, WATER_H);
        const ripples = ripplesRef.current;

        if (dark) {
          fxCtx.save();
          // Rich warm amber/gold shimmer columns reflected from Central towers
          const cols = [
            { x: 565 - WATER_X, w: 26, h: 98, p: 0.9, tint: '255, 206, 126' },
            { x: 682 - WATER_X, w: 28, h: 140, p: 0.4, tint: '198, 224, 255' }, // BOC cool-silver reflection
            { x: 738 - WATER_X, w: 30, h: 126, p: 2.1, tint: '255, 210, 128' },
            { x: 938 - WATER_X, w: 32, h: 128, p: 1.7, tint: '255, 204, 120' },
            { x: 1056 - WATER_X, w: 38, h: 205, p: 2.8, tint: '255, 214, 134' }, // IFC golden column
            { x: 1192 - WATER_X, w: 24, h: 115, p: 3.4, tint: '255, 204, 122' },
          ];
          for (const col of cols) {
            for (let y = 8; y < col.h; y += 6) {
              const shimmer = still ? 0.68 : 0.42 + 0.58 * sin(t * 1.65 + y * 0.21 + col.p);
              const fade = Math.pow(1 - y / col.h, 1.15);
              fxCtx.fillStyle = `rgba(${col.tint}, ${(0.34 * shimmer * fade).toFixed(3)})`;
              const dx = still ? 0 : sin(t * 1.35 + y * 0.17 + col.p) * (3.2 + y * 0.04);
              const w = col.w * (0.4 + 0.6 * shimmer);
              fxCtx.fillRect(col.x - w / 2 + dx, y, w, 2.4);
            }
          }
          fxCtx.restore();
        }

        if (ripples.length > 0) {
          fxCtx.save();
          for (let i = ripples.length - 1; i >= 0; i--) {
            const r = ripples[i];
            if (!still) r.age += dt;
            if (r.age >= r.maxAge) {
              ripples.splice(i, 1);
              continue;
            }
            const progress = r.age / r.maxAge;
            const easeOut = 1 - Math.pow(1 - progress, 2.25);
            const alphaBase = Math.sin(progress * Math.PI) * (1 - progress * 0.3) * r.strength;

            for (let ring = 0; ring < r.rings; ring++) {
              const ringProgress = Math.max(0, easeOut - ring * 0.2);
              if (ringProgress <= 0.01) continue;
              const rx = Math.max(3, r.maxRadius * ringProgress);
              const ry = rx * 0.25;
              const ringAlpha = alphaBase * (1 - ring * 0.26);

              // Trough shadow ring (stronger cobalt in light mode for crisp readability on bright water)
              fxCtx.beginPath();
              fxCtx.ellipse(r.x, r.y + 1.6, rx, ry, 0, 0, Math.PI * 2);
              fxCtx.strokeStyle = dark
                ? `rgba(12, 24, 44, ${(ringAlpha * 0.36).toFixed(3)})`
                : `rgba(24, 78, 168, ${(ringAlpha * 0.44).toFixed(3)})`;
              fxCtx.lineWidth = Math.max(1.0, (dark ? 1.8 : 2.5) * (1 - progress * 0.45));
              fxCtx.stroke();

              // Specular crest ring (softened in dark mode, bright sunlit highlight in light mode)
              fxCtx.beginPath();
              fxCtx.ellipse(r.x, r.y, rx, ry, 0, 0, Math.PI * 2);
              fxCtx.strokeStyle = dark
                ? `rgba(176, 212, 255, ${(ringAlpha * 0.52).toFixed(3)})`
                : `rgba(255, 254, 242, ${(ringAlpha * 0.92).toFixed(3)})`;
              fxCtx.lineWidth = Math.max(0.85, (dark ? 1.5 : 2.1) * (1 - progress * 0.5));
              fxCtx.stroke();
            }
          }
          fxCtx.restore();
        }
      }

      // 5. Moving Star Ferry (passes cleanly behind the wooden balcony & black cat)
      const ferrySpan = 610;
      const ferryDrift = still ? 0 : ((t * 17.5 + 225) % ferrySpan) - 225;
      const ferryFadeIn = Math.min(1, (ferryDrift + 225) / 95);
      const ferryFadeOut = Math.min(1, (385 - ferryDrift) / 80);
      const ferryOpacity = Math.max(0, Math.min(1, ferryFadeIn, ferryFadeOut));
      const ferryBob = still ? 0 : sin(t * 1.9) * 1.9;
      const ferryPitch = still ? 0 : sin(t * 1.45) * 0.65;
      const ferrySlopeY = -0.026 * ferryDrift;
      boat.style.opacity = ferryOpacity.toFixed(3);
      boat.setAttribute(
        'transform',
        `translate(${ferryDrift.toFixed(2)} ${(ferryBob + ferrySlopeY).toFixed(2)}) rotate(${ferryPitch.toFixed(2)} 775 542)`,
      );
      if (boatWake && !still) {
        boatWake.style.strokeDashoffset = (t * 22).toFixed(1);
      }

      // 6. Twinkling specular water glints
      glints.forEach((g, i) => {
        const meta = GLINTS[i];
        const v = still
          ? i % 5 === 0
            ? 0.35
            : 0
          : Math.pow(Math.max(0, sin(meta.phase + t * meta.speed)), 3.2);
        g.style.opacity = (v * (dark ? 0.56 : 0.86)).toFixed(3);
      });

      // 7. Gliding seagulls with staggered wingbeats
      const flockX = still ? 0 : 48 * sin(t * 0.22);
      const flockY = still ? 0 : 12 * sin(t * 0.42);
      flock.setAttribute('transform', `translate(${flockX.toFixed(2)} ${flockY.toFixed(2)})`);
      wings.forEach((wing, i) => {
        const [gx, gy, gs] = GULLS[i];
        const lift = still ? 0 : 6.5 * sin(t * 0.9 + i * 1.3);
        const flap = still ? 1 : 0.72 + 0.56 * sin(3.6 * t + i * 1.15);
        wing.setAttribute(
          'transform',
          `translate(${gx} ${(gy + lift).toFixed(2)}) scale(${gs} ${(gs * flap).toFixed(3)})`,
        );
      });

      // 8. Brand cobalt origami paper airplane + progressive dotted trail
      if (!still) planeClockRef.current += dt;
      const pCycle = still ? 4.4 : planeClockRef.current % 15;
      let progress: number;
      if (pCycle < 4.8) {
        progress = 0.54 * (1 - Math.pow(1 - pCycle / 4.8, 1.5));
      } else if (pCycle < 10.6) {
        progress = 0.54 + (pCycle - 4.8) * 0.015;
      } else {
        progress = 0.627 + 0.373 * Math.pow((pCycle - 10.6) / 4.4, 1.6);
      }
      const idx = Math.min(SAMPLES - 1, Math.floor(progress * SAMPLES));
      const frac = progress * SAMPLES - idx;
      const [ax, ay, aAng] = track[idx];
      const [bx, by, bAng] = track[idx + 1];
      let dAng = bAng - aAng;
      if (Math.abs(dAng) > 180) dAng -= Math.sign(dAng) * 360;
      const px = ax + frac * (bx - ax);
      const py = ay + frac * (by - ay);
      const ang = aAng + frac * dAng;
      const planeBob = still ? 0 : sin(t * 2.1) * 5.2;
      const planeScale = 0.8 + 0.12 * Math.min(1, progress * 2.2);
      const planeFade = progress > 0.92 ? Math.max(0, (1 - progress) / 0.08) : 1;

      plane.setAttribute(
        'transform',
        `translate(${px.toFixed(2)} ${(py + planeBob).toFixed(2)}) rotate(${(ang + (still ? 0 : sin(t * 1.9) * 3.2)).toFixed(2)}) scale(${planeScale.toFixed(3)})`,
      );
      plane.style.opacity = planeFade.toFixed(3);
      route.style.strokeDashoffset = still ? '0' : (-t * 11).toFixed(1);
      route.style.opacity = (0.76 * planeFade).toFixed(3);
      trailMask.setAttribute(
        'stroke-dasharray',
        `${(progress * totalLen).toFixed(1)} ${totalLen.toFixed(1)}`,
      );

      // 9. Black cat upturned tail flick (natural rest + periodic double-flick + tap impulse)
      let tailAngle = 0;
      if (!still) {
        const tailCycle = t % 6.8;
        if (tailCycle > 3.6 && tailCycle < 5.6) {
          const u = (tailCycle - 3.6) / 2.0;
          tailAngle = -10.5 * Math.sin(u * Math.PI) * Math.cos(u * Math.PI * 1.85);
        }
        if (tailImpulseRef.current > 0.01) {
          tailAngle +=
            -13 * Math.sin(tailImpulseRef.current * Math.PI * 2.5) * tailImpulseRef.current;
          tailImpulseRef.current = Math.max(0, tailImpulseRef.current - dt * 1.15);
        }
      }
      tailEl.setAttribute(
        'transform',
        `rotate(${tailAngle.toFixed(2)} ${TAIL_PIVOT_X} ${TAIL_PIVOT_Y})`,
      );
    };

    const tick = (now: number) => {
      if (!visible || document.hidden || still) return;
      if (now - last >= 1000 / 48) {
        const dt = last ? Math.min(0.06, (now - last) / 1000) : 0.016;
        clockRef.current += dt;
        last = now;
        renderFrame(clockRef.current, dt);
      }
      frame = window.requestAnimationFrame(tick);
    };

    const paintOnce = () => renderFrame(still ? 0 : clockRef.current, 0);
    if (picture.complete) paintOnce();
    picture.addEventListener('load', paintOnce);

    if (still) {
      return () => {
        picture.removeEventListener('load', paintOnce);
      };
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
      window.cancelAnimationFrame(frame);
      if (visible && !document.hidden) frame = window.requestAnimationFrame(tick);
    });
    io.observe(vp);

    const onVis = () => {
      last = 0;
      window.cancelAnimationFrame(frame);
      if (visible && !document.hidden) frame = window.requestAnimationFrame(tick);
    };

    document.addEventListener('visibilitychange', onVis);
    hero.addEventListener('pointermove', onPointerMove);
    hero.addEventListener('pointerleave', onPointerLeave);
    hero.addEventListener('click', onHeroClick);

    frame = window.requestAnimationFrame(tick);

    return () => {
      io.disconnect();
      window.cancelAnimationFrame(frame);
      picture.removeEventListener('load', paintOnce);
      document.removeEventListener('visibilitychange', onVis);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
      hero.removeEventListener('click', onHeroClick);
    };
  }, [paused, reduced, dark, toSceneCoords, spawnRipple]);

  const relaunchPlane = useCallback(() => {
    planeClockRef.current = 0;
    if (paused) setPaused(false);
  }, [paused]);

  const planeTopWing = dark ? '#b8d6ff' : '#7ba6eb';
  const planeFoldDark = dark ? '#2a5ca8' : '#153969';
  const planeInner = dark ? '#96c2ff' : '#85b0f2';
  const planeBottomWing = dark ? '#5691eb' : '#205dc4';
  const planeStroke = dark ? '#d4e7ff' : '#144694';
  const trailStroke = dark ? '#88b9ff' : '#205dc4';
  const gullFill = dark ? '#0e1928' : '#324254';
  const glintFill = dark ? '#cbe2ff' : '#fffce8';

  const windowColor = (tier: number) =>
    tier === 0 ? '#ffe4a6' : tier === 1 ? '#ffc56b' : '#dcebff';

  return (
    <div
      ref={hostRef}
      className={`harbour-scene${expanded ? ' is-expanded' : ''}${paused || reduced ? ' is-still' : ''}`}
    >
      <div
        ref={viewportRef}
        className="harbour-viewport"
        role="img"
        aria-label={`${HARBOUR_ART.alt}. Animated Victoria Harbour with a passing Star Ferry, seagulls, a looping cobalt paper airplane, shimmering water ripples, and a flicking cat tail.`}
      >
        <div className="harbour-layer-bg">
          <img
            ref={imgRef}
            className="harbour-stage-img"
            src="/harbour-stage.webp"
            alt=""
            width={VIEW_W}
            height={VIEW_H}
            fetchPriority="high"
            decoding="async"
          />
          <canvas
            ref={canvasRef}
            className="harbour-water-canvas"
            width={WATER_W}
            height={WATER_H}
            aria-hidden="true"
          />
        </div>
        <div className="harbour-layer-bg-fx" aria-hidden="true">
          <canvas
            ref={fxCanvasRef}
            className="harbour-water-canvas"
            width={WATER_W}
            height={WATER_H}
          />
        </div>

        <svg
          className="harbour-svg"
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <defs>
            <filter id="harbour-cloud-blur" x="-30%" y="-60%" width="160%" height="220%">
              <feGaussianBlur stdDeviation="12" />
            </filter>
            <filter id="harbour-wake-blur" x="-15%" y="-40%" width="130%" height="180%">
              <feGaussianBlur stdDeviation="1.6" />
            </filter>
            <filter id="harbour-beacon-glow" x="-150%" y="-150%" width="400%" height="400%">
              <feGaussianBlur stdDeviation="5.5" />
            </filter>
            <filter id="harbour-cabin-glow" x="-40%" y="-80%" width="180%" height="260%">
              <feGaussianBlur stdDeviation="1.4" />
            </filter>
            {/* Cohesive cool-twilight night colour grade for Star Ferry & wooden balcony/cat */}
            <filter id="harbour-night-grade" colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values="0.42 0.04 0.04 0 0.015
                        0.03 0.48 0.06 0 0.025
                        0.03 0.07 0.62 0 0.045
                        0    0    0    1 0"
              />
            </filter>
            {/* Subtle moonlit rim separation behind foreground cat + balcony in dark mode */}
            <filter id="harbour-night-fg" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
              <feDropShadow dx="-1.2" dy="-1" stdDeviation="2.6" floodColor="#88b9ff" floodOpacity="0.22" />
              <feColorMatrix
                type="matrix"
                values="0.40 0.04 0.04 0 0.012
                        0.03 0.46 0.06 0 0.022
                        0.03 0.07 0.58 0 0.040
                        0    0    0    1 0"
              />
            </filter>
            <mask id="harbour-trail-mask">
              <path
                d={FLIGHT_PATH}
                fill="none"
                stroke="#ffffff"
                strokeWidth="10"
                strokeDasharray="780 2400"
              />
            </mask>
            <linearGradient id="harbour-ferry-refl" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={dark ? '#ffd98a' : '#2a5a43'}
                stopOpacity={dark ? '0.34' : '0.26'}
              />
              <stop offset="100%" stopColor={dark ? '#88b9ff' : '#2a5a43'} stopOpacity="0" />
            </linearGradient>
            <linearGradient id="harbour-wake-grad" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor={dark ? '#9abce8' : '#fffdf0'} stopOpacity={dark ? '0.24' : '0.48'} />
              <stop offset="65%" stopColor={dark ? '#7fa4d4' : '#fffdf0'} stopOpacity={dark ? '0.1' : '0.22'} />
              <stop offset="100%" stopColor={dark ? '#7fa4d4' : '#fffdf0'} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Background-locked SVG elements: daylight clouds + dark-mode architectural skyline lights */}
          <g className="harbour-layer-bg-svg">
            {!dark && (
              <g className="harbour-clouds" filter="url(#harbour-cloud-blur)">
                {CLOUDS.map((c, i) => (
                  <ellipse
                    key={i}
                    className="harbour-cloud"
                    cx={c.x}
                    cy={c.y}
                    rx={c.rx}
                    ry={c.ry}
                    fill="#fffdf4"
                    opacity={c.alpha}
                  />
                ))}
              </g>
            )}

            <g className="harbour-skyline-lights" opacity={dark ? 1 : 0}>
              {/* Soft atmospheric crown glow on 4 landmark towers */}
              {CROWN_BEACONS.map(([cx, cy, r, fill], i) => (
                <circle
                  key={`b-${i}`}
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={fill}
                  opacity="0.22"
                  filter="url(#harbour-beacon-glow)"
                />
              ))}
              {/* Crisp horizontal architectural office-floor bands */}
              {SKYLINE_LIGHTS.map(([x, y, w, h, , tier], i) => (
                <rect
                  key={i}
                  className="harbour-win-light"
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx="0.45"
                  fill={windowColor(tier)}
                  opacity="0.78"
                />
              ))}
            </g>
          </g>

          {/* Midground parallax: water sparkles + moving Star Ferry + seagulls */}
          <g className="harbour-layer-mid">
            {GLINTS.map((g, i) => (
              <g key={i} className="harbour-glint" opacity="0">
                <path
                  transform={`translate(${g.x} ${g.y}) scale(${g.scale})`}
                  fill={glintFill}
                  d={
                    g.star
                      ? 'M-9 0 Q0 0 0 -7 Q0 0 9 0 Q0 0 0 7 Q0 0 -9 0'
                      : 'M-12 0 Q-2 -1.8 12 0 Q-1 1.8 -12 0'
                  }
                />
              </g>
            ))}

            <g className="harbour-ferry">
              {/* Soft painterly V-wake wash behind the stern */}
              <path
                d="M678 557 L474 596 L698 567 L812 552 Z"
                fill="url(#harbour-wake-grad)"
                filter="url(#harbour-wake-blur)"
              />
              <path
                className="harbour-wake-lines"
                d="M674 558 Q592 574 514 588 M696 565 Q622 579 552 592"
                stroke={dark ? '#99bce6' : '#fffdf2'}
                strokeWidth={dark ? '1.8' : '2.2'}
                strokeLinecap="round"
                fill="none"
                strokeDasharray="34 18 22 14"
                opacity={dark ? '0.26' : '0.56'}
                filter="url(#harbour-wake-blur)"
              />
              <ellipse
                cx="774"
                cy="562"
                rx="102"
                ry="8.5"
                transform="rotate(-5 774 562)"
                fill="url(#harbour-ferry-refl)"
              />
              <image
                href="/harbour-ferry.webp"
                x="650"
                y="450"
                width="250"
                height="126"
                filter={dark ? 'url(#harbour-night-grade)' : undefined}
              />
              {dark && (
                <g opacity="0.58" filter="url(#harbour-cabin-glow)">
                  {FERRY_CABIN_LIGHTS.map(([x, y, w, h], i) => (
                    <rect key={i} x={x} y={y} width={w} height={h} rx="1.6" fill="#ffd98a" />
                  ))}
                </g>
              )}
            </g>

            <g className="harbour-gulls" fill={gullFill}>
              {GULLS.map(([x, y, s], i) => (
                <path
                  key={i}
                  transform={`translate(${x} ${y}) scale(${s})`}
                  d="M-16 -6 Q-5 -6 0 0 Q5 -9 17 -8 Q5 -4 1 4 L-1 4 Q-5 -2 -16 -6"
                />
              ))}
            </g>
          </g>

          {/* Upper sky parallax: looping brand-cobalt paper airplane + progressive dotted trail */}
          <g className="harbour-layer-sky">
            <path
              className="harbour-flight-line"
              mask="url(#harbour-trail-mask)"
              d={FLIGHT_PATH}
              fill="none"
              stroke={trailStroke}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="7 10"
            />
            <g
              className="harbour-plane"
              transform="translate(808 112) rotate(-22) scale(0.88)"
              role="button"
              tabIndex={-1}
              aria-label="Relaunch paper airplane"
              onClick={relaunchPlane}
            >
              <circle cx="0" cy="4" r="52" fill="transparent" />
              <path d="M-46 -30 L58 0 L-25 4 Z" fill={planeTopWing} />
              <path d="M58 0 L-25 4 L-31 24 Z" fill={planeFoldDark} />
              <path d="M58 0 L-16 10 L-31 24 Z" fill={planeInner} />
              <path d="M58 0 L-16 10 L-38 38 Z" fill={planeBottomWing} />
              <path
                d="M-46 -30 L58 0 L-38 38 L-16 10 L-31 24 L-25 4 Z M-25 4 L58 0 L-16 10"
                fill="none"
                stroke={planeStroke}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </g>
          </g>

          {/* Foreground parallax: wooden balcony, potted plants, black cat body + flicking tail */}
          <g
            className="harbour-layer-fg"
            filter={dark ? 'url(#harbour-night-fg)' : undefined}
          >
            <image
              href="/harbour-foreground.webp"
              x="840"
              y="364"
              width="504"
              height="392"
            />
            <g className="harbour-tail">
              <image
                href="/harbour-tail.webp"
                x="1068"
                y="570"
                width="54"
                height="72"
              />
            </g>
          </g>
        </svg>
      </div>

      {/* Live HKT clock badge shown only while expanded in fullscreen immersive mode */}
      {expanded && (
        <div className="harbour-fs-badge" aria-live="polite">
          <MapPin size={14} aria-hidden="true" />
          <span>Victoria Harbour</span>
          {fsClock && (
            <>
              <span className="astra-dot" aria-hidden="true" />
              <span className="tabular-nums">{fsClock} HKT</span>
            </>
          )}
        </div>
      )}

      {/* Compact immersive control bar: Ambient Sound, Pause/Play, Expand fullscreen */}
      <div className="harbour-controls" role="group" aria-label="Harbour scene controls">
        <button
          type="button"
          className="harbour-ctrl harbour-ctrl-sound"
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Mute ambient harbour sound' : 'Play ambient harbour sound'}
          title={soundOn ? 'Sound on' : 'Sound off'}
          onClick={() => void toggleSound()}
        >
          <AudioLines size={16} aria-hidden="true" />
          <span className="harbour-ctrl-label">{soundOn ? 'Sound on' : 'Sound'}</span>
        </button>

        {!reduced && (
          <button
            type="button"
            className="harbour-ctrl"
            aria-pressed={paused}
            aria-label={paused ? 'Play harbour animation' : 'Pause harbour animation'}
            title={paused ? 'Play animation' : 'Pause animation'}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? (
              <Play size={15} fill="currentColor" aria-hidden="true" />
            ) : (
              <Pause size={15} fill="currentColor" aria-hidden="true" />
            )}
          </button>
        )}

        <button
          ref={expandBtnRef}
          type="button"
          className="harbour-ctrl"
          aria-pressed={expanded}
          aria-label={expanded ? 'Exit immersive harbour view' : 'Expand immersive harbour view'}
          title={expanded ? 'Exit fullscreen (Esc)' : 'Expand scenery'}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? (
            <Minimize2 size={16} aria-hidden="true" />
          ) : (
            <Maximize2 size={16} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
