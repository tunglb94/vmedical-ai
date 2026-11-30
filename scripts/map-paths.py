"""Chiếu biên giới Natural Earth sang đường SVG (Mercator) cho một vùng, để Remotion vẽ bản đồ phẳng kiểu hoạt hình.

Dùng: python -I scripts/map-paths.py <cấu-hình.json> <ra.json>
Cấu hình: {"countries": "<ne_..._admin_0_countries.geojson>", "admin1": "<ne_10m_admin_1_states_provinces.geojson>" (tuỳ chọn),
  "admin1Of": ["JPN","CHN"], "lon": [lon0, lon1], "lat": [lat0, lat1], "width": 3840, "shift": false}
"shift": true thì kinh độ < lon0 cộng 360 (xem Thái Bình Dương liền mạch, Hawaii nằm bên phải Nhật).
Ra: {"w","h","lon0","ymax","k","shift","countries":{ADM0_A3: path},"regions":{iso_3166_2: path}};
toạ độ (lon,lat) -> x=(lon-lon0)*k, y=(ymax-merc(lat))*k.
"""
import json, math, sys
cfg, dst = json.load(open(sys.argv[1], encoding='utf-8')), sys.argv[2]
(lon0, lon1), (lat0, lat1), W = cfg['lon'], cfg['lat'], cfg['width']
merc = lambda lat: math.degrees(math.log(math.tan(math.pi / 4 + math.radians(max(min(lat, 85), -85)) / 2)))
k = W / (lon1 - lon0)
ymax, ymin = merc(lat1), merc(lat0)
margin = 12  # độ: giữ phần nằm ngoài khung một chút để lia máy không hở mép
fix = (lambda x: x + 360 if x < lon0 - margin else x) if cfg.get('shift') else (lambda x: x)

def path(geom):
    polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    parts = []
    for poly in polys:
        for ring in poly:
            ring = [(fix(x), y) for x, y in ring]
            if not any(lon0 - margin < x < lon1 + margin and lat0 - margin < y < lat1 + margin for x, y in ring): continue
            pts, last = [], None
            for x, y in ring:
                p = ((x - lon0) * k, (ymax - merc(y)) * k)
                if last is None or math.dist(p, last) > 1.5: pts.append(p); last = p
            if len(pts) >= 4: parts.append('M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + 'Z')
    return ''.join(parts)

countries = {}
for f in json.load(open(cfg['countries'], encoding='utf-8'))['features']:
    p = path(f['geometry'])
    if p: countries[f['properties']['ADM0_A3']] = countries.get(f['properties']['ADM0_A3'], '') + p
regions = {}
if cfg.get('admin1'):
    for f in json.load(open(cfg['admin1'], encoding='utf-8'))['features']:
        if f['properties']['adm0_a3'] in cfg['admin1Of'] and f['geometry']:
            p = path(f['geometry'])
            if p: regions[f['properties']['iso_3166_2']] = p
json.dump({'w': W, 'h': round((ymax - ymin) * k, 1), 'lon0': lon0, 'ymax': ymax, 'k': k, 'shift': bool(cfg.get('shift')),
           'countries': countries, 'regions': regions}, open(dst, 'w'))
print(dst, len(countries), 'countries', len(regions), 'regions', f'{W:.0f}x{(ymax - ymin) * k:.0f}')
