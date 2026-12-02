export interface ProvinceGeo {
  name: string;
  rings: [number, number][][];
}

export interface BBox {
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
}

let cache: ProvinceGeo[] | null = null;
let loading: Promise<ProvinceGeo[]> | null = null;

export function loadProvinces(): Promise<ProvinceGeo[]> {
  if (cache) return Promise.resolve(cache);
  if (loading) return loading;
  loading = fetch("/data/iran-provinces.json")
    .then((r) => r.json())
    .then((d: { provinces: ProvinceGeo[] }) => {
      cache = d.provinces;
      return cache;
    });
  return loading;
}

export function ringsBBox(rings: [number, number][][]): BBox {
  let minLon = Infinity,
    maxLon = -Infinity,
    minLat = Infinity,
    maxLat = -Infinity;
  for (const ring of rings) {
    for (const [x, y] of ring) {
      if (x < minLon) minLon = x;
      if (x > maxLon) maxLon = x;
      if (y < minLat) minLat = y;
      if (y > maxLat) maxLat = y;
    }
  }
  return { minLon, maxLon, minLat, maxLat };
}

/** تصحیح نسبت طول جغرافیایی بر اساس عرض جغرافیایی ایران */
export const LAT_SCALE = Math.cos((32.5 * Math.PI) / 180);

export interface MapRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MapTransform {
  scale: number;
  centerX: number;
  centerY: number;
  lonC: number;
  latC: number;
  apply: (lon: number, lat: number) => [number, number];
}

/** ساخت تبدیل مختصات برای جا دادن یک محدوده در مستطیل هدف */
export function fitTransform(
  bbox: BBox,
  rect: MapRect,
  padding = 0
): MapTransform {
  const spanLon = (bbox.maxLon - bbox.minLon) * LAT_SCALE;
  const spanLat = bbox.maxLat - bbox.minLat;
  const scale = Math.min(
    (rect.w - padding * 2) / Math.max(spanLon, 1e-6),
    (rect.h - padding * 2) / Math.max(spanLat, 1e-6)
  );
  const lonC = (bbox.minLon + bbox.maxLon) / 2;
  const latC = (bbox.minLat + bbox.maxLat) / 2;
  const centerX = rect.x + rect.w / 2;
  const centerY = rect.y + rect.h / 2;
  return {
    scale,
    centerX,
    centerY,
    lonC,
    latC,
    apply: (lon: number, lat: number) => [
      centerX + (lon - lonC) * LAT_SCALE * scale,
      centerY - (lat - latC) * scale,
    ],
  };
}

/** درون‌یابی دو تبدیل (برای انیمیشن زوم نقشه) */
export function lerpTransform(
  a: MapTransform,
  b: MapTransform,
  t: number
): MapTransform {
  const scale = a.scale + (b.scale - a.scale) * t;
  const centerX = a.centerX + (b.centerX - a.centerX) * t;
  const centerY = a.centerY + (b.centerY - a.centerY) * t;
  const lonC = a.lonC + (b.lonC - a.lonC) * t;
  const latC = a.latC + (b.latC - a.latC) * t;
  return {
    scale,
    centerX,
    centerY,
    lonC,
    latC,
    apply: (lon: number, lat: number) => [
      centerX + (lon - lonC) * LAT_SCALE * scale,
      centerY - (lat - latC) * scale,
    ],
  };
}
