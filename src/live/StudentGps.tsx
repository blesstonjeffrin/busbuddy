import {gpsQuality} from './gpsFilter'
import {useEffect,useRef,useState} from 'react'
import {Bell,LocateFixed} from 'lucide-react'
import {distance} from '../../server/telemetry.mjs'
import {observeStudent, freshPoint, crossing, formatDistance} from './studentLocation'
import type {Point,Vehicle} from './types'

export type PersonalPoint=Point & {accuracy:number;time:number}

export function useStudentGps(account:string|null,now:number){
  const [attempt,setAttempt]=useState(0)
  const [enabled,setEnabled]=useState(true)
  const [point,setPoint]=useState<PersonalPoint|null>(null)
  const [issue,setIssue]=useState('')
  useEffect(()=>{
    if(account===null){setEnabled(true);setPoint(null);setIssue('');return}
    if(!enabled)return
    let stop:(()=>void)|undefined
    function start(){
      stop?.()
      setPoint(null)
      setIssue('')
      if(document.hidden)return
      if(!window.isSecureContext||!navigator.geolocation){
        setIssue('Device location requires HTTPS or localhost and a supported browser.')
        return
      }
      stop=observeStudent(navigator.geolocation,(p:PersonalPoint|null,error:string)=>{
        setPoint(p)
        setIssue(error)
      })
    }
    // Defer through the initial StrictMode mount so only one browser prompt is requested.
    const timer=setTimeout(start,0)
    document.addEventListener('visibilitychange',start)
    return ()=>{clearTimeout(timer);stop?.();document.removeEventListener('visibilitychange',start)}
  },[account,attempt,enabled])
  const location:PersonalPoint|null=account!==null&&enabled?freshPoint(point,now):null
  return {
    location, enabled,
    message:!enabled?'Location off':issue||(location?'':point?'Waiting for a newer location…':'Allow location to see your blue dot and nearby buses.'),
    request:()=>{setIssue('');setEnabled(true);setAttempt(v=>v+1)},
    disable:()=>{setEnabled(false);setPoint(null)}
  }
}

export function StudentGps({gps,bus}:{gps:ReturnType<typeof useStudentGps>;bus:Vehicle}){
  const {location}=gps
  const [radius,setRadius]=useState(500)
  const [armed,setArmed]=useState(false)
  const [alert,setAlert]=useState(false)
  const [quiet,setQuiet]=useState(false)
  const inside=useRef(false)
  const audio=useRef<AudioContext|null>(null)
  const metres=location&&bus.position?distance(location,bus.position):null
  const uncertainty=location&&bus.position?location.accuracy+bus.position.accuracy:Infinity
  const reliable=uncertainty<=radius/2
  function disarm(){
    setArmed(false);setAlert(false);inside.current=false
    void audio.current?.close().catch(()=>{})
    audio.current=null
  }
  useEffect(()=>()=>{void audio.current?.close().catch(()=>{})},[])
  function arm(){
    setQuiet(false)
    try{
      const ctx=new AudioContext()
      audio.current=ctx
      ctx.onstatechange=()=>{
        if(audio.current===ctx)setQuiet(ctx.state!=='running')
      }
      void ctx.resume().catch(()=>{if(audio.current===ctx)setQuiet(true)})
    }catch{setQuiet(true)}
    setArmed(true)
  }
  useEffect(()=>{
    if(!armed)return
    const wasInside=inside.current
    inside.current=crossing(wasInside,metres,radius,uncertainty)
    if(!inside.current){setAlert(false);return}
    if(metres==null||!reliable)return
    if(wasInside)return
    setAlert(true)
    const ctx=audio.current
    if(!ctx||ctx.state==='closed'){setQuiet(true);return}
    // Queue the first chime while the user-initiated resume is still resolving.
    if(ctx.state!=='running')setQuiet(true)
    for(const [i,hz] of [660,880,660,880].entries()){
      const t=ctx.currentTime+i*.29
      const tone=ctx.createOscillator(),volume=ctx.createGain()
      tone.frequency.value=hz
      volume.gain.setValueAtTime(0,t)
      volume.gain.linearRampToValueAtTime(.16,t+.02)
      volume.gain.linearRampToValueAtTime(0,t+.23)
      tone.connect(volume).connect(ctx.destination)
      tone.start(t);tone.stop(t+.25)
    }
  },[armed,metres,radius,uncertainty,reliable])
  return <section className="panel p-4 grid gap-3">
    <div className="flex items-center gap-3 flex-wrap">
      <LocateFixed className="text-blue-600" size={22}/>
      <div className="flex-1 min-w-44">
        <h2 className="text-sm font-bold">My location {location&&<span className="text-slate-500 font-medium"> · {gpsQuality(location.accuracy)} · {new Date(location.time).toLocaleTimeString()}</span>}</h2>
        <p role="status" className="text-sm text-slate-600">{location?
          metres!=null?'Bus '+bus.number+' · '+formatDistance(metres)+' away in a straight line':'Waiting for a fresh bus position.':gps.message}</p>
      </div>
      {location && location.accuracy>50 && <p className="text-sm text-amber-800">Approximate location. For better accuracy, try a phone outdoors.</p>}
      {!location&&<button className="primary" onClick={gps.request}>{gps.enabled?'Retry location':'Use my location'}</button>}
      {gps.enabled&&<button onClick={()=>{disarm();gps.disable()}}>{location?'Turn off':'Continue without location'}</button>}
    </div>
    {(location||armed)&&<div className="flex gap-2 items-center flex-wrap border-t border-slate-100 pt-3">
      <label className="flex items-center gap-2"><Bell size={15}/> Bus {bus.number} alert
        <select className="bg-slate-100 rounded-lg p-2" value={radius} onChange={e=>{
          inside.current=false;setAlert(false);setRadius(Number(e.target.value))
        }}>{[100,250,500,1000,2000].map(n=><option key={n} value={n}>{formatDistance(n)}</option>)}</select>
      </label>
      <button className={armed?'':'primary'} aria-pressed={armed} onClick={armed?disarm:arm}>{armed?'Turn off alert':'Set arrival alert'}</button>
    </div>}
    {armed&&<p className="text-xs text-slate-600">{!location||metres==null?'Alert paused until both locations are current.':!reliable?'GPS accuracy is too low for this radius.':quiet?'Visual alert only. Keep this page open.':'Keep this page open and sound on. The alert uses direct distance.'}</p>}
    {alert&&location&&reliable&&metres!=null&&<div role="alert" className="rounded-xl p-3 bg-emerald-50 text-emerald-900 flex items-center justify-between gap-2">
      <strong>Bus {bus.number} entered your {formatDistance(radius)} area.</strong>
      <button onClick={()=>setAlert(false)}>Dismiss</button>
    </div>}
    <p className="text-xs text-slate-500">Optional. BusBuddy calculates your distance on this device. You can track your bus with location off.</p>
  </section>
}
