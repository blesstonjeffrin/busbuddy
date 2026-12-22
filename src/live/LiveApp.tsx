import {gpsQuality, lastReliable} from './gpsFilter';
import {loginFields} from './loginFields';
import { useEffect, useRef, useState } from 'react';
import { BusFront, LogOut, Radio, History, MapPin, Navigation } from 'lucide-react';
import RolePicker from './RolePicker';
import TrackingMap from './TrackingMap';
import {StudentGps, useStudentGps} from './StudentGps';
import {nearbyBuses, formatDistance} from './studentLocation';
import FirstRun from './FirstRun';
import { watchGPS } from './watch';
import { distance } from '../../server/telemetry.mjs';
import { api, path, speed, stamp, type Fleet, type Fix, type Vehicle } from './types';
import './live.css';
type Session = {
  id: string;
  trip: string;
};
type Entry = Fix & {
  driver: string;
  trip: string;
};
const offline = 'Connection lost. Retrying…';
function Brand() {
  return <div className="flex items-center gap-2 font-heading font-black text-xl"><span className="bg-blue-600 rounded-xl p-2 text-white"><BusFront /></span>BusBuddy</div>;
}
export default function LiveApp({initial = null}: {initial?: Fleet | null} = {}) {
  const [fleet, setFleet] = useState<Fleet | null>(initial);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [setup, setSetup] = useState(false);
  const [auth, setAuth] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [confirmTrip, setConfirmTrip] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [connected, setConnected] = useState(!!initial);
  const [selected, setSelected] = useState('');
  const [radar, setRadar] = useState(false);
  const [radius, setRadius] = useState(10);
  const [choosing, setChoosing] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [pickRole,setPickRole]=useState(()=>typeof window!=='undefined' && window.location.hash==='#roles');
  const [wanted,setWanted]=useState<Fleet['role']|null>(()=> {
    const role=typeof window==='undefined'?'':window.location.hash.match(/^#signin-(student|driver|admin)$/)?.[1];
    return role==='student'||role==='driver'||role==='admin'?role:null;
  });
  useEffect(()=>{
    const sync=()=>setPickRole(window.location.hash==='#roles');
    window.addEventListener('hashchange',sync);
    return ()=>window.removeEventListener('hashchange',sync);
  },[]);
  function leavePicker(){
    if(window.location.hash==='#roles')window.history.replaceState(null,'',window.location.pathname+window.location.search);
    setPickRole(false);
    setMessage('');
  }
  const studentGps = useStudentGps(!pickRole && fleet?.role === 'student' ? fleet.account : null, now);
  const [session, setSession] = useState<Session | null>(null);
  const [tracking, setTracking] = useState(false);
  const [gps, setGps] = useState('');
  const [last, setLast] = useState<number>();
  const [history, setHistory] = useState<{
    id: string;
    rows: Entry[];
  } | null>(null);
  const [pending, setPending] = useState<'end' | 'cancel' | null>(null);
  const release = useRef<() => void>(() => {});
  const stop = useRef<() => void>(() => {});
  const account = useRef("");
  const signedOut = useRef(false);
  const epoch = useRef(0);
  const refresh = useRef(() => {});
  function halt() {
    stop.current();
    release.current();
    setTracking(false);
  }
  function clear() {
    epoch.current++;
    account.current = "";
    halt();
    setFleet(null);
    setConnected(false);
    setAuth(false);
    setSession(null);
    setConfirmTrip(null);
    setPending(null);
    setSelected('');
    setHistory(null);
    setRadar(false);
    setChoosing(false);
    setGps('');
    setNotice('');
    setLast(undefined);
  }
  useEffect(() => {
    let disposed = false,
      loading = false;
    async function poll() {
      if (loading || disposed) return;
      if (signedOut.current) return;
      loading = true;
      const current = epoch.current;
      const started = Date.now();
      try {
        const data = await api<Fleet>('/fleet');
        if (disposed || current !== epoch.current) return;
        if (account.current && account.current !== data.account) {
          clear();
          location.reload();
          return;
        }
        account.current = data.account;
        const elapsed = Date.now() - started;
        setFleet(previous => {
          const prior = new Map(previous?.account === data.account
            ? previous.fleet.map(v => [v.id, v] as const) : []);
          return {...data, now: data.now - started, fleet: data.fleet.map(v => ({
            ...v, lastReliable: lastReliable(v, prior.get(v.id), data.now)
          }))};
        });
        setNow(started + elapsed);
        setConnected(true);
        setAuth(true);
        setMessage(m => m === offline ? '' : m);
        const active = data.fleet.find(b => b.trip);
        if (active) {
          setSelected(active.id);
          setChoosing(false);
        }
        setSession(active?.trip ? {
          id: active.id,
          trip: active.trip
        } : null);
      } catch (e: any) {
        if (disposed || current !== epoch.current) return;
        setConnected(false);
        if (e.status === 401) {
          clear();
          signedOut.current = true;
          if (auth) resetSignIn();
          setMessage(auth ? 'Session expired. Sign in again.' : '');
        } else setMessage(offline);
      } finally {
        loading = false;
      }
    }
    refresh.current = poll;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const timer = setInterval(() => {
      if (!document.hidden) void poll();
    }, 4000);
    const lost = () => {
      setConnected(false);
      setMessage(offline);
    };
    const wake = () => {
      if (!document.hidden) {
        if (signedOut.current) setMessage(m => m === offline ? '' : m);
        setNow(Date.now());
        setConnected(false);
        void poll();
      }
    };
    window.addEventListener('online', wake);
    window.addEventListener('offline', lost);
    document.addEventListener('visibilitychange', wake);
    let statusRetry: ReturnType<typeof setTimeout>;
    async function checkSetup() {
      try {
        const data = await api('/status');
        if (disposed) return;
        setConfigured(data.ready);
        setSetup(data.setup === true);
        setMessage(m => m === offline ? '' : m);
      } catch {
        if (disposed) return;
        setMessage(offline);
        statusRetry = setTimeout(checkSetup, 4000);
      }
    }
    if (!auth) void checkSetup();
    void poll();
    return () => {
      disposed = true;
      clearTimeout(statusRetry);
      clearInterval(timer);
      clearInterval(tick);
      window.removeEventListener('online', wake);
      window.removeEventListener('offline', lost);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [auth]);
  useEffect(() => {
    if (!tracking || !session) return;
    let disposed = false;
    function begin() {
      const close = watchGPS(navigator.geolocation, (p: object) => api(path(session.id, 'fix'), {
        ...p,
        trip: session.trip
      }), (msg: string, ack?: number) => {
        if (disposed) return;
        setGps(msg);
        if (ack) {
          setLast(ack);
          refresh.current();
        }
        if (/denied|Session ended|GPS unavailable/.test(msg)) setTracking(false);
      });
      stop.current = close;
    }
    if (navigator.locks) {
      navigator.locks.request("busbuddy-gps", {
        ifAvailable: true
      }, lock => {
        if (disposed) return;
        if (!lock) {
          setGps("Another tab is sharing GPS.");
          setTracking(false);
          return;
        }
        begin();
        return new Promise<void>(resolve => {
          release.current = resolve;
        });
      }).catch(() => {
        setGps("Unable to lock GPS session.");
        setTracking(false);
      });
    } else begin();
    const suspend = () => {
      halt();
      setGps('Tracking paused. Resume to share GPS.');
    };
    window.addEventListener('pagehide', suspend);
    return () => {
      disposed = true;
      stop.current();
      release.current();
      window.removeEventListener('pagehide', suspend);
    };
  }, [tracking, session?.id, session?.trip]);
  useEffect(() => {
    if (!session) {
      halt();
      setPending(null);
      setLast(undefined);
      setGps('');
      return;
    }
    if (!pending) return;
    let done = false;
    async function finish() {
      try {
        await api(path(session!.id, pending!), {
          trip: session!.trip
        });
        if (!done) {
          epoch.current++;
          setPending(null);
          setSession(null);
          setNotice('Location sharing ended.');
          refresh.current();
        }
      } catch (e: any) {
        if (e.status === 409 || e.status === 401) refresh.current();
      }
    }
    void finish();
    const timer = setInterval(finish, 10000);
    return () => {
      done = true;
      clearInterval(timer);
    };
  }, [pending, session?.trip]);
  async function action(fn: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    setNotice('');
    try {
      await fn();
    } catch (e: any) {
      setMessage(e.status ? e.message : 'Unable to connect to the tracking service. Please retry.');
    } finally {
      setBusy(false);
    }
  }
  function resetSignIn() {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    setPickRole(false);
    setWanted(null);
  }
  function logout() {
    if (busy || pending) return;
    if (session && confirmTrip !== session.trip) {
      setConfirmTrip(session.trip);
      return;
    }
    void action(async () => {
      // Invalidate any fleet request that started before logout.
      signedOut.current = true;
      epoch.current++;
      setLoggingOut(true);
      try {
        if (session) {
          halt();
          setGps('Sharing paused. Resume GPS if the trip is still running.');
          await api(path(session.id, 'end'), {trip: session.trip});
          setSession(null);
        }
        await api('/logout', {});
      } catch (error: any) {
        // An expired session is already signed out. Never claim success offline.
        if (error.status !== 401) {
          signedOut.current = false;
          refresh.current();
          throw Object.assign(new Error('Logout could not be confirmed. Check your connection and retry.'), {status: error.status || 503});
        }
      } finally {
        setConfirmTrip(null);
        setLoggingOut(false);
      }
      clear();
      resetSignIn();
      setMessage('');
    });
  }
  if (pickRole && !session) return <RolePicker active={fleet?.role} busy={busy} message={message}
    onChoose={role=>{
      if(fleet && fleet.role!==role)return;
      setWanted(fleet?null:role);
      leavePicker();
    }}
    onBack={()=>{
      if(!fleet){setWanted(null);leavePicker();return}
      logout();
    }}/>;
  if (!fleet && setup) return <FirstRun done={()=>{setSetup(false);setConfigured(true);setMessage('Accounts saved. Sign in with one of your new IDs.')}} />;
  if (!fleet) return <main className="bb min-h-screen bg-slate-50 grid place-items-center p-5">
    <form className="panel max-w-md w-full grid gap-5 p-7" onSubmit={event => {
      event.preventDefault();
      const f = new FormData(event.currentTarget);
      void action(async () => {
        await api('/login', loginFields(window.location.host,f.get('id'),f.get('password')));
        epoch.current++;
        setPickRole(true);
        setWanted(null);
        signedOut.current = false;
        account.current = "";
        setAuth(true);
        refresh.current();
      });
    }}>
      <Brand />
      <div><h1 className="font-heading text-2xl font-bold">{wanted?({student:'Student',driver:'Driver',admin:'Admin'})[wanted]+' sign in':'College transport'}</h1><p className="text-sm text-slate-600">Sign in with your college account.</p></div>
      {configured === false && <p role="status" className="bg-amber-50 rounded-xl p-3 text-amber-900 text-sm">Setup required. The college administrator must connect an approved roster before sign-in. Demo credentials are disabled here.</p>}
      <label>Account ID<input autoComplete="username" required name="id" maxLength={100} /></label>
      <label>Password<input type="password" autoComplete="current-password" required name="password" maxLength={128} /></label>
      {message && <p role="alert" className="text-red-700">{message}</p>}
      <button disabled={busy || configured === false} className="primary h-11">{busy ? 'Signing in…' : 'Sign in'}</button>
      <button type="button" disabled={busy} onClick={()=>{window.location.hash="roles"}}>Choose your role</button>
    </form>
  </main>;
  const admin = fleet.role === 'admin',
    driver = fleet.role === 'driver',
    student = fleet.role === 'student';
  const vehicles = fleet.fleet.map(v => {
    const expired = v.position && (!connected || now + fleet.now - v.position.time > 30000);
    return expired ? {
      ...v,
      lastReliable: lastReliable(v, undefined, now + fleet.now),
      state: 'Temporarily Offline',
      position: null,
      metrics: null
    } : v;
  });
  const bus = vehicles.find(v => v.id === selected) || vehicles[0];
  const {
    position: p,
    metrics
  } = bus;
  const fallback = (!p || p.accuracy > 50) && lastReliable(bus, undefined, now + fleet.now);
  const reference = studentGps.location || fleet.reference || bus.gate;
  const nearby = radar ? nearbyBuses(vehicles, reference, radius, now + fleet.now) : [];
  const shown = radar ? nearby : admin ? vehicles : [bus];
  const change = (id: string) => {
    if (busy || driver && session) return;
    setSelected(id);
    setChoosing(false);
    setHistory(null);
    setNotice('');
  };
  const select = (id: string) => {
    if (!driver || !session) change(id);
  };
  const start = () => action(async () => {
    if (!window.isSecureContext || !navigator.geolocation) throw Object.assign(Error('Open in a secure browser with location enabled.'), {
      status: 400
    });
    const {
      trip
    } = await api<{
      trip: string;
    }>(path(bus.id, 'start'), {});
    epoch.current++;
    setSelected(bus.id);
    setChoosing(false);
    setSession({
      id: bus.id,
      trip
    });
    setGps('Waiting for GPS permission and a first fix…');
    setTracking(true);
    refresh.current();
  });
  const showHistory = () => action(async () => {
    if (history) {
      setHistory(null);
      return;
    }
    const rows = await api<Entry[]>(path(bus.id, 'history'));
    setHistory({
      id: bus.id,
      rows
    });
  });
  const status = (v: Vehicle) => !connected ? 'Disconnected' : v.position ? 'LIVE' : v.state;
  return <div className="bb min-h-screen bg-slate-50 pb-24">
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto flex items-center gap-3 p-4 flex-wrap">
        <Brand /><span className="text-sm font-bold text-slate-600 flex-1">{bus.school}</span>
        <span className="text-xs font-bold capitalize">{fleet.name} · {fleet.role}</span>
        <button disabled={busy || !!pending || (!!session && confirmTrip === session.trip)} onClick={logout}><LogOut size={15} /> {loggingOut ? 'Signing out…' : 'Logout'}</button>
        {session && confirmTrip === session.trip && !loggingOut && <div role="group" aria-label="Confirm logout" className="w-full flex flex-wrap items-center gap-2 text-sm">
          <p>Logging out will end this trip and stop location sharing.</p>
          <button className="primary" disabled={busy || !!pending} onClick={logout}>End trip and log out</button>
          <button onClick={() => setConfirmTrip(null)}>Stay signed in</button>
        </div>}
      </div>
    </header>
    <main className="max-w-5xl mx-auto p-3 sm:p-6 grid gap-4">
      {message && <div role="alert" className="p-3 bg-rose-50 text-rose-800 rounded-xl">{message}</div>}
      {notice && <div role="status" className="p-3 bg-blue-50 text-blue-900 rounded-xl">{notice}</div>}
      {admin && vehicles.filter(v => v.alert).map(v => <div key={v.id} role="alert" className="bg-rose-700 text-white rounded-xl p-4">SOS · Bus {v.number} · {stamp(v.alert)} · Driver {v.activeDriver}</div>)}
      <section className="panel p-5 flex items-center flex-wrap gap-3">
        <div className="p-3 rounded-2xl text-white bg-blue-600"><BusFront size={30} /></div>
        <div className="flex-1 min-w-40">
          <h1 className="font-heading font-black text-xl">BUS {bus.number} <span className={p ? 'text-emerald-700 text-xs' : 'text-slate-600 text-xs'}>{status(bus)}</span></h1>
          <p className="text-sm text-slate-600">{bus.route}</p>
          <p className="text-xs text-slate-500">Last GPS update · {stamp(bus.last)}</p>
          {p && <p className={p.accuracy <= 25 ? 'text-sm text-emerald-700' : 'text-sm text-amber-800'}>
            Bus · {gpsQuality(p.accuracy)}
          </p>}
          {fallback && <p className="text-sm text-amber-800">
            Last reliable bus location (not live) · {stamp(fallback.time)} · {fallback.lat.toFixed(5)}, {fallback.lng.toFixed(5)} · ±{Math.ceil(fallback.accuracy)} m
          </p>}
        </div>
        {student && <button className="text-blue-700" onClick={() => setRadar(!radar)}><Radio size={16} />{radar ? 'My bus' : 'Nearby Buses Radar'}</button>}
        {!session && <button disabled={busy} onClick={()=>{window.location.hash="roles"}}>Choose your role</button>}
        {!session && <button disabled={busy} onClick={() => setChoosing(!choosing)}>Reset / Change Bus</button>}
        {choosing && !session && <div className="w-full flex gap-2 flex-wrap">{vehicles.map(v => <button key={v.id} onClick={() => change(v.id)}>{v.number} · {v.route}</button>)}</div>}
      </section>
      {student && <div key={bus.id}><StudentGps gps={studentGps} bus={bus}/></div>}
      {driver && <section className="panel grid p-5 gap-3 text-sm">
        {p && <p>Bus GPS {p.lat.toFixed(5)}, {p.lng.toFixed(5)} (accuracy {Math.ceil(p.accuracy)} m)</p>}
        <h2 className="font-bold text-lg">{session ? 'Trip in progress' : 'Start your assigned trip'}</h2>
        <p>Share this device’s location with authorized riders and dispatch for bus {bus.number}. Keep this page open and the screen awake. Locking or switching apps can pause GPS.</p>
        <p role="status">{gps || 'GPS off'} · {connected ? 'Connected' : 'Offline'} · Last upload {stamp(last || p?.received)}</p>
        {pending ? <p>GPS stopped on this device. Waiting for the server to confirm. Keep this page open.</p> : <div className="flex gap-2 flex-wrap">
          {!tracking && <button disabled={busy || !connected || !session && ['Starting', 'Active', 'Temporarily Offline'].includes(bus.state)} className="primary" onClick={start}>{session ? 'Resume GPS' : 'Start ride and share GPS'}</button>}
          {session && <>
            <button className="primary" disabled={busy} onClick={() => {
              halt();
              setPending('end');
            }}>End trip</button>
            <button disabled={busy} onClick={() => {
              halt();
              setPending('cancel');
            }}>Cancel trip</button>
            <button className="text-rose-700" disabled={busy} onClick={() => action(async () => {
              await api(path(bus.id, 'sos'), {
                trip: session.trip
              });
              setNotice('SOS recorded on the dispatch dashboard. Receipt by a person is unconfirmed.');
            })}>SOS to dispatch</button>
          </>}
        </div>}
      </section>}
      {radar && <section className="panel p-4">
        <h2 className="font-bold">Nearby Buses Radar · {nearby.length} in range</h2>
        <p className="text-sm">Direct distance from {studentGps.location ? 'your current location' : fleet.reference ? 'your assigned stop' : 'the school gate'} · {radius} km</p>
        <input aria-label="Search radius in kilometres" type="range" min="1" max="50" value={radius} onChange={e => setRadius(Number(e.target.value))} />
      </section>}
      <section className="panel overflow-hidden">
        <div className="bg-slate-900 text-white py-3 px-5 flex items-center justify-between text-xs font-bold"><span className="flex gap-2 items-center"><Radio size={16} />{radar ? 'NEARBY BUSES' : 'REAL-TIME GPS TELEMETRY'}</span>{connected ? 'Connected' : 'Offline'}</div>
        {driver && !fleet.driverMaps ? <p className="p-5">Driver map unavailable until in-vehicle use is approved.</p> : <div key={bus.id + String(radar)}><TrackingMap account={fleet.account} bus={bus} vehicles={shown} select={id=>{select(id);setRadar(false)}} student={student} personal={studentGps.location} requestLocation={studentGps.request} satellite={fleet.satellite} center={radar ? reference : undefined} radius={radar ? radius : undefined} /></div>}
        {!radar && <>
          <div className="flex gap-4 bg-slate-900 px-5 py-3 text-white text-xs">
            <span>Travelled {metrics ? metrics.percent + '% · ' + (metrics.done / 1000).toFixed(2) + ' km' : '—'}</span>
            <span>Remaining {metrics ? 100 - metrics.percent + '%' : '—'}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 p-5 gap-5">
            {[['Speed', speed(p)], ['Est. arrival at gate', metrics ? '~' + Math.ceil(metrics.seconds / 60) + ' min' : 'Unavailable'], ['Remaining', metrics ? (metrics.remaining / 1000).toFixed(2) + ' km' : 'Unavailable'], ['GPS accuracy', p ? '±' + Math.ceil(p.accuracy) + ' m' : 'Unavailable']].map(([label, value]) => <div key={label}><div className="text-xs font-bold uppercase text-slate-500">{label}</div><strong>{value}</strong></div>)}
          </div>
          {!metrics && <p className="px-5 pb-4 text-sm text-slate-600">{!p ? 'Waiting for a current bus location.' : !bus.routeReady ? 'Road routing unavailable.' : 'GPS does not reliably match the assigned route.'}</p>}
        </>}
      </section>
      {(radar || admin) && <section className="panel divide-y divide-slate-100">
        {!shown.length && <p className="p-5">No authorized buses with fresh GPS in this radius.</p>}
        {shown.map(v => <button key={v.id} className="row" onClick={() => {
          change(v.id);
          setRadar(false);
        }}>
          <span>{v.number} · {v.route}<br />{admin ? 'Assigned drivers · ' + (v.driver?.join(', ') || 'Unassigned') + (v.activeDriver ? ' · Trip driver ' + v.activeDriver : '') : v.position ? formatDistance(distance(reference, v.position)) + ' away' : ''}</span>
          <span>{status(v)} · {speed(v.position)}<br />{stamp(v.last)}</span>
        </button>)}
      </section>}
      {admin && <section className="panel p-4 overflow-auto">
        <button disabled={busy} onClick={showHistory}><History size={15} />{history ? 'Close history' : 'Location history · ' + bus.number}</button>
        {history?.id === bus.id && <div className="text-xs">{!history.rows.length ? 'No location records.' : history.rows.map(row => <p className="py-2 border-b" key={row.trip + row.time}>{stamp(row.time)} · {row.driver} · {row.lat.toFixed(5)}, {row.lng.toFixed(5)} · {speed(row)} · ±{Math.ceil(row.accuracy)} m</p>)}</div>}
      </section>}
    </main>
    {student && <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 flex gap-4 justify-center p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
      <button className={!radar ? 'primary' : ''} onClick={() => setRadar(false)}><Navigation size={16} /> My Live Bus</button>
      <button className={radar ? 'primary' : ''} onClick={() => setRadar(true)}><MapPin size={16} /> Nearby Buses</button>
    </nav>}
  </div>;
}
