import {createGpsFilter} from './gpsFilter.js'
import {coordinate,distance,freshMs} from '../../server/telemetry.mjs'

// This module has no transport or storage dependency. Positions stay in browser memory.
export function observeStudent(geo, report, clock=Date.now) {
  const filter=createGpsFilter(Infinity)
  let stopped=false, watch, retry, latest=0, generation=0
  function clear(){
    generation++
    clearTimeout(retry)
    if(watch!=null)geo.clearWatch(watch)
    watch=undefined
  }
  function stop(){stopped=true; clear()}
  function begin(){
    if(stopped)return
    clear()
    const current=generation
    // Also recover if the device returns only invalid or expired readings.
    retry=setTimeout(begin,22000)
    try {
      const id=geo.watchPosition(({timestamp,coords})=>{
        if(stopped||current!==generation)return
        const point={lat:coords.latitude,lng:coords.longitude,accuracy:coords.accuracy,time:timestamp}
        if(!coordinate(point)||!Number.isFinite(point.accuracy)||point.accuracy<=0||
           !Number.isFinite(timestamp)||timestamp<=latest||timestamp>clock()+5000||clock()-timestamp>freshMs)return
        const result=filter(point,coords.speed)
        if(!result.point)return
        latest=timestamp
        report(result.point,'')
        // Stationary devices sometimes emit only once. Never refresh a stored timestamp.
        clearTimeout(retry)
        retry=setTimeout(begin,22000)
      },error=>{
        if(stopped||current!==generation)return
        if(error.code===1){
          stop()
          report(null,'Location blocked. Allow location in site settings, then retry.')
          return
        }
        clear()
        report(null,error.code===3?'Location timed out. Retrying…':'Location unavailable. Retrying…')
        retry=setTimeout(begin,6000)
      },{enableHighAccuracy:true,maximumAge:0,timeout:15000})
      if(stopped||current!==generation)geo.clearWatch(id)
      else watch=id
    }catch{
      stop()
      report(null,'Location unavailable. Use HTTPS or localhost and allow location.')
    }
  }
  begin()
  return stop
}

export function freshPoint(p,now){
  return p && now-p.time<=freshMs && p.time<=now+5000 ? p : null
}

export function nearbyBuses(vehicles,reference,km,now){
  return vehicles.filter(v=>v.state==='Active' && freshPoint(v.position,now))
    .map(v=>({v,metres:distance(reference,v.position)}))
    .filter(x=>x.metres<=km*1000)
    .sort((a,b)=>a.metres-b.metres).map(x=>x.v)
}

export function formatDistance(m){
  return m<1000?Math.round(m)+' m':(m/1000).toFixed(2)+' km'
}

// Latch through a signal dropout. A real exit beyond the uncertainty band rearms it.
export function crossing(inside,metres,radius,uncertainty){
  if(metres==null||!Number.isFinite(metres)||!Number.isFinite(uncertainty)||uncertainty>radius/2)return inside
  return inside ? metres<=radius+Math.max(40,uncertainty) : metres<=radius
}
