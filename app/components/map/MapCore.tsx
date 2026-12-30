'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import L from 'leaflet';
import type { DirectionalReading } from '@/lib/fortune/directional/calculator';
import type { DirectionKey } from '@/lib/fortune/directional/constants';
import { DIRECTION_COLOR_HEX, DIRECTION_CATEGORY_LABEL, isHiddenOnMap } from '@/lib/fortune/directional/colors';
import { getDirectionWords, type DirectionWord } from '@/lib/fortune/directional/direction-words';
import { DirectionWordsText } from '../DirectionBoard';
import {
  greatCircleLine,
  rhumbLine,
  DIVISION_ANGLES,
  DIVISION_HALF_WIDTHS,
  NIJUSHISAN,
  getBearing,
  getDistance,
  applyDeclination,
  getDirectionLabel,
} from '@/lib/fortune/directional/geodesic';

const JP_CENTER_LON = 138.97;
const JP_MAP_BOUNDS: L.LatLngBoundsExpression = [[-85, JP_CENTER_LON - 180], [85, JP_CENTER_LON + 180]];
const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const MAP_SECTOR_CLIP_SVG_ID = 'map-sector-clip-svg';
const MAP_SECTOR_CLIP_PATH_ID = 'map-sector-clip';
const SVG_NS = 'http://www.w3.org/2000/svg';
const MAP_SINGLE_BOARD_FILL_OPACITY = 0.09;
const MAP_MULTI_BOARD_FILL_OPACITY = 0.05;
const LG_BREAKPOINT_PX = 1024;
const DESKTOP_COMPASS_CANVAS_SIZE = 150;
const MOBILE_COMPASS_CANVAS_SIZE = 100;

type LeafletDefaultIconPrototype = L.Icon.Default & { _getIconUrl?: unknown };
type DeviceOrientationPermissionState = 'granted' | 'denied' | 'default';
type DeviceOrientationEventConstructorWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<DeviceOrientationPermissionState>;
};
type OrientationStatus = 'idle' | 'enabled' | 'denied' | 'unsupported';

function getMapFillOpacity(readingCount: number): number {
  return readingCount > 1 ? MAP_MULTI_BOARD_FILL_OPACITY : MAP_SINGLE_BOARD_FILL_OPACITY;
}

function hexToRgba(hex: string, opacity: number): string {
  const raw = hex.replace('#', '');
  const r = parseInt(raw.slice(0, 2), 16);
  const g = parseInt(raw.slice(2, 4), 16);
  const b = parseInt(raw.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${opacity})`;
}

function getCompassCanvasSize(): number {
  if (typeof window === 'undefined') return DESKTOP_COMPASS_CANVAS_SIZE;
  return window.innerWidth < LG_BREAKPOINT_PX
    ? MOBILE_COMPASS_CANVAS_SIZE
    : DESKTOP_COMPASS_CANVAS_SIZE;
}

function normalizeLonAround(lon: number, center: number): number {
  let d = lon - center;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return center + d;
}
function splitAtJpAntimeridian(latlngs: L.LatLng[]): L.LatLng[][] {
  // Split a polyline at the Japan-centered antimeridian (JP_CENTER_LON ± 180)
  const segments: L.LatLng[][] = [];
  let current: L.LatLng[] = [];
  for (let i = 0; i < latlngs.length; i++) {
    const normLon = normalizeLonAround(latlngs[i].lng, JP_CENTER_LON);
    const normPt = L.latLng(latlngs[i].lat, normLon);
    if (current.length > 0) {
      const prevLon = current[current.length - 1].lng;
      if (Math.abs(normLon - prevLon) > 180) {
        segments.push(current);
        current = [];
      }
    }
    current.push(normPt);
  }
  if (current.length > 0) segments.push(current);
  return segments;
}

function ensureMapSectorClipPath(): SVGClipPathElement {
  const existingClipPath = document.querySelector<SVGClipPathElement>(`#${MAP_SECTOR_CLIP_PATH_ID}`);
  if (existingClipPath?.namespaceURI === SVG_NS && existingClipPath.tagName.toLowerCase() === 'clippath') {
    return existingClipPath;
  }

  let clipSvg = document.getElementById(MAP_SECTOR_CLIP_SVG_ID) as SVGSVGElement | null;
  if (!clipSvg) {
    clipSvg = document.createElementNS(SVG_NS, 'svg');
    clipSvg.id = MAP_SECTOR_CLIP_SVG_ID;
    clipSvg.setAttribute('width', '0');
    clipSvg.setAttribute('height', '0');
    clipSvg.setAttribute('aria-hidden', 'true');
    clipSvg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;';
    document.body.appendChild(clipSvg);
  }

  let defs = clipSvg.querySelector('defs');
  if (!defs) {
    defs = document.createElementNS(SVG_NS, 'defs');
    clipSvg.appendChild(defs);
  }

  const clipPath = document.createElementNS(SVG_NS, 'clipPath');
  clipPath.id = MAP_SECTOR_CLIP_PATH_ID;
  clipPath.setAttribute('clipPathUnits', 'userSpaceOnUse');
  defs.appendChild(clipPath);
  return clipPath;
}

// Leafletデフォルトアイコン修正
delete (L.Icon.Default.prototype as LeafletDefaultIconPrototype)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export type LineType = 'great' | 'rhumb';
export type DivisionType = '30_60' | '45' | '24';

export interface DirectionalReadingEntry {
  modeName: string;   // '本命', '月命', '日命'
  modeColor: string;  // ヘッダーバッジの色
  reading: DirectionalReading;
}

export interface MapSettings {
  showCompass: boolean;
  showTrackingLine: boolean;
  showControls: boolean;
  showColors: boolean;
  lineType: LineType;
  division: DivisionType;
  compassDivision: DivisionType;
  compassLineType: LineType;
  declinationDeg: number;
  declinationMin: number;
  declinationDir: 'west' | 'east';
}

export interface SearchResultMarker {
  lat: number;
  lng: number;
  name: string;
  subtext?: string;
}

export interface MapCoreProps {
  origin: { lat: number; lng: number } | null;
  destination: { lat: number; lng: number } | null;
  directionalReadings: DirectionalReadingEntry[];
  settings: MapSettings;
  showMarkers: boolean;
  onMapClick: (lat: number, lng: number) => void;
  onOriginChange: (pos: { lat: number; lng: number }) => void;
  flyToOrigin?: boolean;
  flyToDestination?: boolean;
  onFlyDone?: () => void;
  searchMarkers?: SearchResultMarker[];
  onSearchMarkerSelect?: (marker: SearchResultMarker, type: 'origin' | 'destination') => void;
  pinnedPoint?: { lat: number; lng: number } | null;
}

const DIRECTION_CENTER_ANGLES: Record<DirectionKey, number> = {
  N: 0, NE: 45, E: 90, SE: 135,
  S: 180, SW: 225, W: 270, NW: 315, CENTER: 0,
};

interface HoverEntry {
  modeName: string;
  modeColor: string;
  qualityColor: string;
  words: DirectionWord[];
  reason: string;
}

interface HoverInfo {
  dirLabel: string;
  entries: HoverEntry[];
}

export default function MapCore({
  origin,
  destination,
  directionalReadings,
  settings,
  showMarkers,
  onMapClick,
  flyToOrigin,
  flyToDestination,
  onFlyDone,
  searchMarkers,
  onSearchMarkerSelect,
  pinnedPoint,
}: MapCoreProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<L.Layer[]>([]);
  const searchMarkerLayersRef = useRef<L.Layer[]>([]);
  const trackLineRef = useRef<L.Polyline | null>(null);
  const pinMarkerRef = useRef<L.Marker | null>(null);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);
  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [orientationStatus, setOrientationStatus] = useState<OrientationStatus>('idle');
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [compassCanvasSize, setCompassCanvasSize] = useState(DESKTOP_COMPASS_CANVAS_SIZE);
  const compassCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const applyDecl = useCallback((angle: number) => {
    const decl = settings.declinationDeg + settings.declinationMin / 60;
    return applyDeclination(angle, decl, settings.declinationDir);
  }, [settings.declinationDeg, settings.declinationMin, settings.declinationDir]);

  // 最初のreadingから方位品質情報を取得（ローカルで）
  const getDirectionsData = useCallback(() => {
    if (directionalReadings.length === 0) return null;
    return directionalReadings[0].reading.directions;
  }, [directionalReadings]);

  const updateCompassCanvasSize = useCallback(() => {
    const canvas = compassCanvasRef.current;
    if (!canvas) return;

    const size = getCompassCanvasSize();
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
    }
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    setCompassCanvasSize(prev => prev === size ? prev : size);
  }, []);

  const enableDeviceOrientation = useCallback(async () => {
    const OrientationEvent = typeof DeviceOrientationEvent !== 'undefined'
      ? DeviceOrientationEvent as DeviceOrientationEventConstructorWithPermission
      : undefined;

    if (!OrientationEvent) {
      setOrientationStatus('unsupported');
      return;
    }

    if (OrientationEvent.requestPermission) {
      try {
        const permission = await OrientationEvent.requestPermission();
        if (permission !== 'granted') {
          setOrientationStatus('denied');
          return;
        }
      } catch {
        setOrientationStatus('denied');
        return;
      }
    }

    setOrientationStatus('enabled');
  }, []);

  // デバイスの方位角取得（モバイルの明示操作後のみ）
  useEffect(() => {
    if (orientationStatus !== 'enabled') return;

    const handleDeviceOrientation = (event: DeviceOrientationEvent) => {
      if (event.alpha !== null) {
        const heading = event.alpha; // 0-360度
        setDeviceHeading(heading);
      }
    };

    window.addEventListener('deviceorientation', handleDeviceOrientation);

    return () => {
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
    };
  }, [orientationStatus]);

  // 地図初期化
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.7.1/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const map = L.map(containerRef.current, {
      zoomControl: settings.showControls,
      worldCopyJump: false,
      maxBounds: JP_MAP_BOUNDS,
      maxBoundsViscosity: 1.0,
      attributionControl: false, // 地図右下のLeaflet/OSM表記を非表示
    }).setView([36.49, 138.97], 6);

    L.tileLayer(TILE_URL, {
      attribution: TILE_ATTRIBUTION,
      maxZoom: 19,
      noWrap: false,
    }).addTo(map);

    const grayPane = map.createPane('grayPane');
    grayPane.style.zIndex = '300';
    grayPane.style.pointerEvents = 'none';
    // 色付き扇形内の地図色は「薄め（明度・彩度を控えめに落とす）」して、扇形カラーと両立
    grayPane.style.filter = 'brightness(1.1) saturate(0.7) contrast(0.95)';
    L.tileLayer(TILE_URL, {
      attribution: TILE_ATTRIBUTION,
      maxZoom: 19,
      noWrap: false,
      pane: 'grayPane',
    }).addTo(map);

    // 地図クリックは「印（ピン）」を立てるだけ。起点/目的地の決定は左カラムで行う
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      onMapClick(lat, lng);
    });

    // 追っかけ線（マウス移動）
    map.on('mousemove', (e) => {
      if (!settings.showTrackingLine || !origin) return;
      const bearing = getBearing(origin.lat, origin.lng, e.latlng.lat, e.latlng.lng);
      const adjustedBearing = applyDecl(bearing);
      const pts = greatCircleLine(origin.lat, origin.lng, adjustedBearing, 3000000, 30);
      if (trackLineRef.current) {
        trackLineRef.current.setLatLngs(pts);
      } else {
        trackLineRef.current = L.polyline(pts, {
          color: '#f59e0b', weight: 1.5, dashArray: '6,4', opacity: 0.8,
        }).addTo(map);
      }
    });

    // 地図移動でコンパスの現在地ドット更新
    map.on('moveend', () => {
      const c = map.getCenter();
      setMapCenter({ lat: c.lat, lng: c.lng });
    });
    // 初期値をセット
    setMapCenter({ lat: map.getCenter().lat, lng: map.getCenter().lng });

    // コンパスコントロール追加
    const CompassControl = (L.Control.extend as any)({
      onAdd(_map: L.Map) {
        const container = L.DomUtil.create('div', 'leaflet-control leaflet-bar');
        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-label', '方位コンパス');
        canvas.title = '方位コンパス';
        canvas.style.display = 'block';
        canvas.style.borderRadius = '50%';
        canvas.style.boxShadow = '0 3px 10px rgba(0,0,0,.35)';
        compassCanvasRef.current = canvas;
        updateCompassCanvasSize();
        container.appendChild(canvas);

        container.style.cursor = 'default';
        container.style.backgroundColor = 'transparent';
        container.style.border = 'none';

        return container;
      },
    }) as new (options: L.ControlOptions) => L.Control;

    const compass = new CompassControl({ position: 'bottomright' });
    compass.addTo(map);

    // Leaflet は窓の大きさしか見ないので、左カラムの幅で地図の入れ物が変わったら知らせる
    const resizeObserver = new ResizeObserver(() => map.invalidateSize());
    resizeObserver.observe(containerRef.current);

    mapRef.current = map;
    return () => { resizeObserver.disconnect(); map.remove(); mapRef.current = null; };
  }, [updateCompassCanvasSize]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    updateCompassCanvasSize();
    window.addEventListener('resize', updateCompassCanvasSize);
    return () => window.removeEventListener('resize', updateCompassCanvasSize);
  }, [updateCompassCanvasSize]);

  // コンパス描画（方位盤オーバービュー）
  useEffect(() => {
    const canvas = compassCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const outerR = W / 2 - 9;  // 150px時は従来通り66px、モバイル100px時は41px

    ctx.clearRect(0, 0, W, H);

    // 背景（円形クリップ）
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerR + 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.97)';
    ctx.fill();
    ctx.restore();

    // 方位データ取得
    const directions = directionalReadings.length > 0
      ? directionalReadings[0].reading.directions.filter(d => d.direction !== 'CENTER')
      : [];

    // 8方位セクター（45°ずつ）
    const SECTOR_BEARINGS = [0, 45, 90, 135, 180, 225, 270, 315];
    const SECTOR_WIDTH = 45;

    SECTOR_BEARINGS.forEach(bearingDeg => {
      let fillStyle = 'rgba(226,232,240,0)';
      if (directions.length > 0) {
        const nearest = directions.reduce((prev, curr) => {
          const dp = Math.abs(((bearingDeg - DIRECTION_CENTER_ANGLES[prev.direction] + 180) % 360) - 180);
          const dc = Math.abs(((bearingDeg - DIRECTION_CENTER_ANGLES[curr.direction] + 180) % 360) - 180);
          return dc < dp ? curr : prev;
        });
        const isNormal = isHiddenOnMap(nearest.topCategory);
        const fillOpacity = settings.showColors && !isNormal ? getMapFillOpacity(directionalReadings.length) : 0;
        fillStyle = hexToRgba(DIRECTION_COLOR_HEX[nearest.topCategory], fillOpacity);
      }

      const startRad = ((bearingDeg - SECTOR_WIDTH / 2) - 90) * (Math.PI / 180);
      const endRad   = ((bearingDeg + SECTOR_WIDTH / 2) - 90) * (Math.PI / 180);

      // セクター塗り
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outerR, startRad, endRad);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();

      // セクター境界線
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outerR, startRad, endRad);
      ctx.closePath();
      ctx.strokeStyle = 'rgba(30,30,30,0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    // 外枠円
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // N/S/E/W ラベル
    const cardinals = [
      { label: 'N', bearing: 0,   color: '#ef4444', bold: true },
      { label: 'E', bearing: 90,  color: '#374151', bold: false },
      { label: 'S', bearing: 180, color: '#374151', bold: false },
      { label: 'W', bearing: 270, color: '#374151', bold: false },
    ];
    cardinals.forEach(({ label, bearing, color, bold }) => {
      const rad = (bearing - 90) * (Math.PI / 180);
      const x = cx + Math.cos(rad) * (outerR + 6);
      const y = cy + Math.sin(rad) * (outerR + 6);
      ctx.fillStyle = color;
      ctx.font = `${bold ? 'bold ' : ''}12px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y);
    });

    // デバイス方位の細い補助線
    if (deviceHeading !== 0) {
      const headRad = (deviceHeading - 90) * (Math.PI / 180);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(headRad) * outerR, cy + Math.sin(headRad) * outerR);
      ctx.strokeStyle = 'rgba(99,102,241,0.6)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.restore();
    }

    // 現在地ドット（地図中心の方位）
    if (mapCenter && origin) {
      const bearing = getBearing(origin.lat, origin.lng, mapCenter.lat, mapCenter.lng);
      const dotRad = (bearing - 90) * (Math.PI / 180);
      const dotR   = outerR * 0.58;
      const dotX   = cx + Math.cos(dotRad) * dotR;
      const dotY   = cy + Math.sin(dotRad) * dotR;

      // 方向線（起点→現在地）
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(dotX, dotY);
      ctx.strokeStyle = 'rgba(99,102,241,0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.restore();

      // ドット本体
      ctx.beginPath();
      ctx.arc(dotX, dotY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#6366f1';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // 起点（中心）
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

  }, [directionalReadings, settings.showColors, mapCenter, origin, deviceHeading, compassCanvasSize]);

  // 地図コントロール表示切替
  useEffect(() => {
    if (!mapRef.current) return;
    if (settings.showControls) {
      mapRef.current.zoomControl?.addTo(mapRef.current);
    } else {
      mapRef.current.zoomControl?.remove();
    }
  }, [settings.showControls]);

  // 追っかけ線の表示切替
  useEffect(() => {
    if (!settings.showTrackingLine && trackLineRef.current && mapRef.current) {
      trackLineRef.current.remove();
      trackLineRef.current = null;
    }
  }, [settings.showTrackingLine]);

  useEffect(() => {
    if (flyToOrigin && origin && mapRef.current) {
      mapRef.current.flyTo([origin.lat, origin.lng], 8, { duration: 1.2 });
      onFlyDone?.();
    }
  }, [flyToOrigin]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (flyToDestination && destination && mapRef.current) {
      mapRef.current.flyTo([destination.lat, destination.lng], 8, { duration: 1.2 });
      onFlyDone?.();
    }
  }, [flyToDestination]); // eslint-disable-line react-hooks/exhaustive-deps

  // 検索結果ピンの描画
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // 既存の検索ピンをクリア
    searchMarkerLayersRef.current.forEach(l => l.remove());
    searchMarkerLayersRef.current = [];

    if (!searchMarkers || searchMarkers.length === 0) return;

    searchMarkers.forEach((sm, i) => {
      const marker = L.marker([sm.lat, sm.lng], {
        icon: L.divIcon({
          html: `<div style="
            background:#4285f4;color:#fff;
            width:28px;height:28px;border-radius:50%;
            border:2.5px solid #fff;
            box-shadow:0 2px 8px rgba(0,0,0,0.4);
            display:flex;align-items:center;justify-content:center;
            font-size:11px;font-weight:bold;
          ">${i + 1}</div>`,
          className: '',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        }),
        zIndexOffset: 800,
      });

      marker.bindPopup(`
        <div style="font-size:13px;padding:2px;min-width:160px;">
          <div style="font-weight:bold;margin-bottom:4px;color:#1e293b;">${sm.name}</div>
          ${sm.subtext ? `<div style="color:#94a3b8;font-size:11px;margin-bottom:8px;">${sm.subtext}</div>` : ''}
          <button id="sm-origin-${i}" style="display:block;width:100%;padding:6px 8px;margin-bottom:5px;background:#6366f1;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:12px;">🏠 起点に設定</button>
          <button id="sm-dest-${i}" style="display:block;width:100%;padding:6px 8px;background:#10b981;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:12px;">⛳ 目的地に設定</button>
        </div>
      `);

      marker.on('popupopen', () => {
        setTimeout(() => {
          document.getElementById(`sm-origin-${i}`)?.addEventListener('click', () => {
            onSearchMarkerSelect?.(sm, 'origin');
            map.closePopup();
          });
          document.getElementById(`sm-dest-${i}`)?.addEventListener('click', () => {
            onSearchMarkerSelect?.(sm, 'destination');
            map.closePopup();
          });
        }, 100);
      });

      marker.addTo(map);
      searchMarkerLayersRef.current.push(marker);
    });

    // 全ピンが見えるようにフィット
    if (searchMarkers.length > 1) {
      const bounds = L.latLngBounds(searchMarkers.map(sm => [sm.lat, sm.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 13 });
    } else if (searchMarkers.length === 1) {
      map.flyTo([searchMarkers[0].lat, searchMarkers[0].lng], 13, { duration: 1 });
    }
  }, [searchMarkers]); // eslint-disable-line react-hooks/exhaustive-deps

  // 地図クリックで立てた印（ピン）の描画
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (pinMarkerRef.current) {
      pinMarkerRef.current.remove();
      pinMarkerRef.current = null;
    }
    if (pinnedPoint) {
      pinMarkerRef.current = L.marker([pinnedPoint.lat, pinnedPoint.lng], {
        icon: L.divIcon({
          html: `<div style="background:#f59e0b;width:16px;height:16px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);"></div>`,
          className: '', iconSize: [16, 16], iconAnchor: [8, 16],
        }),
        zIndexOffset: 900,
      }).addTo(map);
    }
  }, [pinnedPoint]);

  // 方位ゾーン・線・マーカーの描画
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !origin) return;

    layersRef.current.forEach(l => l.remove());
    layersRef.current = [];

    // 扇形塗りが北極（東京から約6,100km）を越えると、メルカトル地図で経度反転して横線（弦）として現れる
    // これを防ぐため扇形・境界線とも極の手前で打ち切る
    const sectorDist = 5800000;
    const lineDist   = 9000000;

    const addLayer = (layer: L.Layer) => {
      layer.addTo(map);
      layersRef.current.push(layer);
    };
    const coloredSectorPts: L.LatLngExpression[][] = [];

    // 起点マーカー
    if (showMarkers) {
      addLayer(L.marker([origin.lat, origin.lng], {
        icon: L.divIcon({
          html: `<div style="background:#6366f1;width:18px;height:18px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);"></div>`,
          className: '', iconSize: [18, 18], iconAnchor: [9, 9],
        }), zIndexOffset: 1000,
      }).bindPopup('<strong>🏠 起点</strong>'));
    }

    // 目的地マーカー
    if (destination && showMarkers) {
      const bearing = getBearing(origin.lat, origin.lng, destination.lat, destination.lng);
      const label = getDirectionLabel(bearing, settings.division);
      addLayer(L.marker([destination.lat, destination.lng], {
        icon: L.divIcon({
          html: `<div style="background:#10b981;width:18px;height:18px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);"></div>`,
          className: '', iconSize: [18, 18], iconAnchor: [9, 9],
        }), zIndexOffset: 900,
      }).bindPopup(`<strong>⛳ 目的地</strong><br/>方位: ${label}（${Math.round(bearing)}°）`));
    }

    const toQualityLabel = (q: string) =>
      q === 'excellent' ? '大吉' : q === 'good' ? '吉' : q === 'neutral' ? '平' : q === 'caution' ? '小凶' : '凶';

    // ① 各 reading のカラーゾーン + 方位線を順に描画
    if (directionalReadings.length > 0) {
      // 分割設定からセクター角度リストと各セクターの半幅を算出
      // 30_60 は N/E/S/W=半幅15°、四隅=半幅30° の非対称8分割
      const sectorAngles = DIVISION_ANGLES[settings.division];
      const halfWidths   = DIVISION_HALF_WIDTHS[settings.division];

      directionalReadings.forEach(({ reading }) => {
        const directions = reading.directions.filter(d => d.direction !== 'CENTER');

        // ① カラーゾーン
        sectorAngles.forEach((bearingDeg, sectorIdx) => {
          const nearest = directions.reduce((prev, curr) => {
            const dp = Math.abs(((bearingDeg - DIRECTION_CENTER_ANGLES[prev.direction] + 180) % 360) - 180);
            const dc = Math.abs(((bearingDeg - DIRECTION_CENTER_ANGLES[curr.direction] + 180) % 360) - 180);
            return dc < dp ? curr : prev;
          });
          // 方位盤と同じ分類カテゴリだが、マップは半透明オーバーレイなので濃い側のパレット(DIRECTION_COLOR_HEX)を使う
          const color = DIRECTION_COLOR_HEX[nearest.topCategory];
          // カラーオーバーレイ off／普通カテゴリ（吉でも凶でもない方位）は塗りを描画しない
          const isNormal = isHiddenOnMap(nearest.topCategory);
          const fillOp = (settings.showColors && !isNormal) ? getMapFillOpacity(directionalReadings.length) : 0;
          const dirLabel = settings.division === '24'
            ? NIJUSHISAN.find(m => m.angle === bearingDeg)?.label ?? `${bearingDeg}°`
            : nearest.directionName;

          const halfWidth  = halfWidths[sectorIdx];
          const startAngle = bearingDeg - halfWidth;
          const endAngle   = bearingDeg + halfWidth;
          const sectorLineFunc = settings.lineType === 'rhumb' ? rhumbLine : greatCircleLine;

          // 境界線（対蹠点までの長い線）と扇形塗りエッジを「同じサンプリング」で生成して完全一致させる
          // 1. 境界線を高密度で生成
          const BOUNDARY_DIST = 20015000;
          const boundarySteps = 128;
          const leftBoundaryRaw  = sectorLineFunc(origin.lat, origin.lng, applyDecl(startAngle), BOUNDARY_DIST, boundarySteps);
          const rightBoundaryRaw = sectorLineFunc(origin.lat, origin.lng, applyDecl(endAngle),   BOUNDARY_DIST, boundarySteps);
          // 2. 扇形塗りエッジは境界線の先頭部分（sectorDist の範囲）をスライスして導出
          //    → サンプル点が完全に一致するため、境界線polylineと扇形塗りエッジが視覚的にぴったり重なる
          const sectorSampleCount = Math.ceil(boundarySteps * sectorDist / BOUNDARY_DIST);
          const leftSide  = leftBoundaryRaw.slice(0, sectorSampleCount + 1);
          const rightSide = rightBoundaryRaw.slice(0, sectorSampleCount + 1);

          // 外側のアーク（円弧）は描かず、左右の放射線の外端を直線で結んで閉じる
          // （地図上に「丸の外周」が出ないようにする）
          const sectorPts: L.LatLngExpression[] = [
            ...leftSide,
            ...[...rightSide].reverse(),
          ];
          if (settings.showColors && !isNormal) {
            coloredSectorPts.push(sectorPts);
          }

          // 塗りつぶしのみ（外周＝外端どうしを結ぶ輪郭線は描かない）
          const sector = L.polygon(
            sectorPts,
            { stroke: false, fillColor: color, fillOpacity: fillOp, bubblingMouseEvents: true }
          );

          // 境界線は対蹠点まで延長（≈20,015km）。leftBoundaryRaw/rightBoundaryRaw を L.latLng 化
          const leftBoundary  = leftBoundaryRaw.map(([lat, lng]) => L.latLng(lat, lng));
          const rightBoundary = rightBoundaryRaw.map(([lat, lng]) => L.latLng(lat, lng));

          splitAtJpAntimeridian(leftBoundary).forEach(seg => {
            if (seg.length >= 2) addLayer(L.polyline(seg, { color: 'rgba(0,0,0,0.45)', weight: 1.2, interactive: false }));
          });
          splitAtJpAntimeridian(rightBoundary).forEach(seg => {
            if (seg.length >= 2) addLayer(L.polyline(seg, { color: 'rgba(0,0,0,0.45)', weight: 1.2, interactive: false }));
          });

          sector.on('mouseover', () => {
            // ホバー時に全 reading の情報を収集
            const entries: HoverEntry[] = directionalReadings.map(({ modeName: mn, modeColor: mc, reading: r }) => {
              const dirs = r.directions.filter(d => d.direction !== 'CENTER');
              const near = dirs.reduce((p, c) => {
                const dp = Math.abs(((bearingDeg - DIRECTION_CENTER_ANGLES[p.direction] + 180) % 360) - 180);
                const dc = Math.abs(((bearingDeg - DIRECTION_CENTER_ANGLES[c.direction] + 180) % 360) - 180);
                return dc < dp ? c : p;
              });
              const words = getDirectionWords({
                categories: near.categories,
                houiShinNames: near.houiShinNames,
                mode: 'kichikyou',
              });
              return {
                modeName: mn,
                modeColor: mc,
                // ホバー表示の色は扇形塗りと同じ topCategory、文字は方位盤と同じ語
                qualityColor: settings.showColors ? DIRECTION_COLOR_HEX[near.topCategory] : '#9ca3af',
                // 色を消す設定のときは、語ごとの色も付けず、全部を上の灰色で出す
                words: settings.showColors ? words : words.map((word): DirectionWord => ({ ...word, tone: 'category' })),
                reason: near.reason,
              };
            });
            setHoverInfo({ dirLabel, entries });
          });
          sector.on('mouseout', () => setHoverInfo(null));
          addLayer(sector);
        });


      });
    }

    // ④ コンパス方位線
    if (settings.showCompass) {
      const compassFunc = settings.compassLineType === 'rhumb' ? rhumbLine : greatCircleLine;
      DIVISION_ANGLES[settings.compassDivision].forEach(bearingDeg => {
        const pts = compassFunc(origin.lat, origin.lng, applyDecl(bearingDeg), lineDist);
        addLayer(L.polyline(pts, {
          color: '#1e3a8a', weight: 1, opacity: 0.4, dashArray: '3,6', interactive: false,
        }));
      });
    }

    // ⑤ 起点→目的地の線
    if (destination) {
      const pts = greatCircleLine(
        origin.lat, origin.lng,
        getBearing(origin.lat, origin.lng, destination.lat, destination.lng),
        getDistance(origin.lat, origin.lng, destination.lat, destination.lng) * 1.05
      );
      addLayer(L.polyline(pts, {
        color: '#1e293b', weight: 2, opacity: 0.9, dashArray: '6,4',
      }));
    }

    const grayPane = map.getPane('grayPane');
    if (!grayPane) return;

    const refreshSectorClip = () => {
      const clipPath = ensureMapSectorClipPath();
      clipPath.replaceChildren();

      coloredSectorPts.forEach((sectorPts) => {
        const pixels = sectorPts.map(latlng => map.latLngToLayerPoint(latlng));
        const d = `M ${pixels.map(p => `${p.x},${p.y}`).join(' L ')} Z`;
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', d);
        clipPath.appendChild(path);
      });

      grayPane.style.clipPath = `url(#${MAP_SECTOR_CLIP_PATH_ID})`;
      grayPane.style.setProperty('-webkit-clip-path', `url(#${MAP_SECTOR_CLIP_PATH_ID})`);
    };

    refreshSectorClip();
    map.on('zoomend moveend', refreshSectorClip);

    return () => {
      map.off('zoomend moveend', refreshSectorClip);
    };

  }, [origin, destination, directionalReadings, settings, showMarkers, applyDecl]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />

      <button
        type="button"
        onClick={enableDeviceOrientation}
        disabled={orientationStatus === 'unsupported'}
        aria-pressed={orientationStatus === 'enabled'}
        aria-label={
          orientationStatus === 'enabled'
            ? '方位センサー（有効）'
            : orientationStatus === 'denied'
              ? '方位センサー（許可が必要です）'
              : orientationStatus === 'unsupported'
                ? '方位センサー（非対応）'
                : '方位センサーを有効化'
        }
        title={
          orientationStatus === 'enabled'
            ? '方位センサー ON（端末の向きで地図が回転）'
            : orientationStatus === 'denied'
              ? '方位センサーの許可が必要です'
              : '方位センサーを有効化（端末の向きで地図が回転）'
        }
        className={`lg:hidden absolute bottom-4 left-4 z-[1000] flex items-center justify-center rounded-full border w-11 h-11 text-lg shadow-lg transition-colors ${
          orientationStatus === 'enabled'
            ? 'bg-indigo-600 text-white border-indigo-600'
            : orientationStatus === 'unsupported'
              ? 'bg-slate-200 text-slate-400 border-slate-300'
              : 'bg-slate-800/90 text-white border-slate-900 backdrop-blur-sm'
        }`}
      >
        <span aria-hidden>🧭</span>
      </button>

      {/* 方位情報パネル（左下固定） */}
      {hoverInfo && (
        <div className="absolute bottom-4 left-4 z-[1000] bg-white rounded-xl shadow-lg border border-slate-200 p-3 w-56 pointer-events-none">
          <div className="font-bold text-sm text-slate-700 mb-2">{hoverInfo.dirLabel}</div>
          {hoverInfo.entries.map((entry, i) => (
            <div key={i} className="flex items-start gap-2 mb-1.5 last:mb-0">
              <div className="w-2 h-2 rounded-full mt-0.5 flex-shrink-0" style={{ background: entry.modeColor }} />
              <div className="min-w-0">
                <span className="text-xs font-bold" style={{ color: entry.qualityColor }}>
                  {entry.modeName}:{' '}
                  {entry.words.length > 0
                    ? <DirectionWordsText words={entry.words} separator="・" />
                    : DIRECTION_CATEGORY_LABEL.normal}
                </span>
                <p className="text-[10px] text-slate-400 leading-snug">{entry.reason}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
