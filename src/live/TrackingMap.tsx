import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import Pickup from './Pickup';
import { Compass, Navigation, LocateFixed } from 'lucide-react';
import type { PersonalPoint } from './StudentGps';
import { createMapTiles } from '../mapTiles';
import { api, path, speed, type Point, type Vehicle } from './types';
type Props = {
  student: boolean;
  account: string;
  personal: PersonalPoint | null;
  requestLocation: () => void;
  bus: Vehicle;
  vehicles: Vehicle[];
  select: (id: string) => void;
  satellite: boolean;
  center?: Point;
  radius?: number;
};
export default function TrackingMap({
  student, account, personal, requestLocation,
  bus,
  vehicles,
  select,
  satellite,
  center,
  radius
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const pins = useRef(new Map<string, L.Marker>());
  const [style, setStyle] = useState<'street' | 'dark' | 'satellite'>('street');
  const [follow, setFollow] = useState(!center);
  const locate = useRef(false);
  const [ready,setReady]=useState(false);
  const [editing,setEditing]=useState(false);
  const revealed = useRef(false);
  const radarView = useRef<{origin:L.LatLng; radius:number; personal:boolean}|null>(null);
  const [line, setLine] = useState(false);
  const [lineError, setLineError] = useState(false);
  const [error, setError] = useState('');
  const focus = useRef(select);
  focus.current = select;
  useEffect(() => {
    const m = L.map(host.current!, {
      center: center || bus.position || bus.gate,
      zoom: center ? 12 : 14,
      zoomControl: false
    });
    map.current = m;
    setReady(true);
    m.on('dragstart', () => {locate.current=false;revealed.current=true;setFollow(false)});
    const observer = new ResizeObserver(() => m.invalidateSize({
      pan: false
    }));
    observer.observe(host.current!);
    return () => {
      observer.disconnect();
      pins.current.clear();
      m.remove();
      map.current = null;
    };
  }, []);
  useEffect(() => {
    const m = map.current!;
    setError('');
    const tiles = createMapTiles(style);
    tiles.on('tileerror', () => setError('Map failed to load. Check internet access, WebGL or change style.'));
    tiles.addTo(m);
    return () => {
      tiles.off('tileerror');
      m.removeLayer(tiles);
    };
  }, [style]);
  useEffect(() => {
    const gate = L.marker(bus.gate, {
      title: 'School Gate',
      icon: L.divIcon({
        className: 'bb-gate',
        html: '🏫',
        iconSize: [34, 34]
      })
    }).addTo(map.current!);
    return () => {
      gate.remove();
    };
  }, [bus.gate.lat, bus.gate.lng]);
  useEffect(() => {
    if (!center || !radius || editing) return;
    const circle = L.circle(center, {
      radius: radius * 1000,
      fillOpacity: .04,
      weight: 1
    }).addTo(map.current!);
    const prev = radarView.current;
    if (!prev || prev.radius !== radius || prev.personal !== !!personal || prev.origin.distanceTo(center) > radius * 300) {
      map.current!.fitBounds(circle.getBounds());
      radarView.current = {origin:L.latLng(center.lat,center.lng),radius,personal:!!personal};
    }
    setFollow(false);
    return () => {
      circle.remove();
    };
  }, [center?.lat, center?.lng, radius, !!personal, editing]);
  useEffect(() => {
    let cancelled = false,
      layer: L.Polyline | undefined;
    setLineError(false);
    if (line && bus.routeReady) api<{
      line: Point[];
    }>(path(bus.id, 'route')).then(r => {
      if (!cancelled) layer = L.polyline(r.line, {
        weight: 4,
        color: '#2563eb'
      }).addTo(map.current!);
    }).catch(() => {
      if (!cancelled) setLineError(true);
    });
    return () => {
      cancelled = true;
      layer?.remove();
    };
  }, [line, bus.id, bus.routeReady]);
  useEffect(() => {
    const visible = new Set<string>();
    for (const v of vehicles) {
      const p = v.position;
      if (!p) continue;
      visible.add(v.id);
      let pin = pins.current.get(v.id);
      if (!pin) {
        pin = L.marker(p, {
          icon: L.divIcon({
            className: 'bb-bus',
            html: '🚌',
            iconSize: [38, 38]
          }),
          title: v.number
        }).addTo(map.current!).on('click', () => focus.current(v.id));
        pins.current.set(v.id, pin);
      }
      if (!pin.getLatLng().equals(p)) pin.setLatLng(p);
      pin.setZIndexOffset(v.id === bus.id ? 500 : 0);
      const label = document.createElement('span');
      label.textContent = v.number + ' · ' + speed(p);
      if (pin.getTooltip()) {
        if ((pin.getTooltip()?.getContent() as HTMLElement)?.textContent !== label.textContent) pin.setTooltipContent(label);
      } else pin.bindTooltip(label, {
        permanent: true,
        direction: 'bottom',
        offset: [0, 16]
      });
    }
    for (const [id, pin] of pins.current) if (!visible.has(id)) {
      pin.remove();
      pins.current.delete(id);
    }
  }, [vehicles, bus.id]);
  useEffect(() => {
    if (follow && bus.position && !center) map.current!.panTo(bus.position, {
      animate: true,
      duration: .35
    });
  }, [follow, bus.id, bus.position?.lat, bus.position?.lng]);
  useEffect(() => {
    if (!personal) return;
    const m = map.current!;
    const ring = L.circle(personal, {radius:personal.accuracy,interactive:false,weight:1,fillOpacity:.08}).addTo(m);
    const me = L.marker(personal, {
      title:'My location', zIndexOffset:900, interactive:false,
      icon:L.divIcon({className:'bb-me',iconSize:[20,20]})
    }).addTo(m).bindTooltip('You',{permanent:true,direction:'top',offset:[0,-10]});
    if (!editing && (locate.current || (!center && !revealed.current))) {
      setFollow(false);
      if (!locate.current && bus.position) {
        m.fitBounds(L.latLngBounds([personal,bus.position]),{padding:[45,65],maxZoom:16});
      } else if(locate.current && revealed.current)m.panTo(personal,{animate:false});
      else m.setView(personal,17);
    }
    revealed.current=true;
    return () => {me.remove();ring.remove()};
  }, [personal]);
  return <>
    {student && ready && !center && <Pickup account={account} mapRef={map} bus={bus.position} onEdit={setEditing} onFocus={()=>{setFollow(false);locate.current=false;revealed.current=true}}/>}
    <div className="relative h-[min(55vh,480px)] min-h-80 bg-slate-100">
    <div ref={host} className="absolute inset-0" />
    <div className={editing ? "hidden" : "absolute z-20 right-3 top-3 grid gap-1 rounded-2xl bg-white p-2 shadow-lg"}>
      {student && <button onClick={() => {
        locate.current=true;
        if (!personal) {revealed.current=false;requestLocation();return}
        setFollow(false);
        map.current!.setView(personal,16);
      }}><LocateFixed size={14}/> My Location</button>}
      {!center && <button className={follow && bus.position ? 'primary' : ''} disabled={!bus.position || !!center} onClick={() => {
        locate.current=false;revealed.current=true;
        setFollow(true);
        map.current!.setView(bus.position!, 15);
      }}><Navigation size={14} /> Follow Bus</button>}
      <button onClick={() => {
        setFollow(false);
        locate.current=false;revealed.current=true;
        map.current!.setView(bus.gate, 15);
      }}><Compass size={14} /> School Gate</button>
      <div className="flex">{(['street', 'satellite', 'dark'] as const).map(k => <button key={k} className={style === k ? 'primary' : ''} disabled={k === 'satellite' && !satellite} title={k === 'satellite' && !satellite ? 'Imagery access requires approval' : k} onClick={() => setStyle(k)}>{{
            street: 'Street',
            satellite: 'Sat',
            dark: 'Dark'
          }[k]}</button>)}</div>
      {bus.routeReady && <button onClick={() => setLine(!line)}>{line ? 'Hide' : 'Show'} route</button>}
    </div>
    {(error || lineError) && <div role="alert" className="absolute z-20 bottom-12 left-3 right-3 bg-white p-2 text-xs text-red-800">{error || 'Route unavailable'}</div>}
  </div></>;
}
