import React,{useEffect,useRef,useState} from 'react'
import L from 'leaflet'
import type {Point} from './types'
import {distance} from '../../server/telemetry.mjs'
import {formatDistance} from './studentLocation'
import {loadPickup,pickupKey,pickupPoint,savePickup} from './pickupStorage'

type Props={
  mapRef:{current:L.Map|null}
  account?:string
  bus?:Point|null
  onFocus:()=>void
  onEdit?:(editing:boolean)=>void
}
export default function Pickup({mapRef,account,bus,onFocus,onEdit}:Props){
  const key=pickupKey(account)
  const [saved,setSaved]=useState<Point|null>(()=>loadPickup(key))
  const [draft,setDraft]=useState<Point|null>(null)
  const [editing,setEditing]=useState(false)
  const [issue,setIssue]=useState('')
  const marker=useRef<L.Marker|null>(null)
  const point=editing?draft:saved
  useEffect(()=>{
    // The parent creates its Leaflet map in a mount effect.
    const map=mapRef.current
    if(!map)return
    const place=(e:L.LeafletMouseEvent)=>{
      setDraft(pickupPoint(e.latlng.wrap()))
      if(map.getZoom()<15)map.setView(e.latlng,17)
    }
    if(editing){
      map.on('click',place)
      map.getContainer().classList.add('bb-picking')
    }
    if(point){
      const pin=L.marker(point,{
        title:'My pickup',draggable:editing,zIndexOffset:1200,
        icon:L.divIcon({className:'bb-pickup-pin',iconSize:[30,38],iconAnchor:[15,38],
          html:'<svg viewBox="0 0 30 38" width="30" height="38"><path fill="#c0265e" stroke="white" stroke-width="2" d="M15 37C12 32 1 23 1 15a14 14 0 0 1 28 0c0 8-11 17-14 22Z"/><circle cx="15" cy="15" r="5" fill="white"/></svg>'})
      }).addTo(map).bindTooltip(editing?'Drag to adjust':'My pickup',{permanent:true,direction:'top',offset:[0,-36]})
      pin.on('dragend',()=>setDraft(pickupPoint(pin.getLatLng().wrap())))
      marker.current=pin
    }
    return ()=>{
      map.off('click',place)
      map.getContainer().classList.remove('bb-picking')
      marker.current?.remove()
      marker.current=null
    }
  },[point,editing,mapRef])
  function edit(value:boolean){
    setIssue('')
    setDraft(value?saved:null)
    setEditing(value)
    onEdit?.(value)
    if(value){onFocus();if(saved)mapRef.current?.setView(saved,18)}
  }
  function commit(value:Point|null){
    if(!savePickup(key,value)){
      setIssue('Browser storage unavailable. Allow site storage and retry.')
      return
    }
    setSaved(value)
    edit(false)
  }
  return <section className="bb-pickup">
    <div role="status">
      <strong>{editing?'Tap the map or drag the pink pin':saved?'My pickup':'Pickup location'}</strong>
      <div>{issue|| (point ? point.lat.toFixed(6)+', '+point.lng.toFixed(6)+(bus?' · Bus '+formatDistance(distance(bus,point))+' away in a straight line':''):'Choose a spot even with GPS off.')}</div>
      <small>{account==null?'Saved in this browser for preview only.':'Saved in this browser for your account. Not sent to the driver.'}</small>
    </div>
    <div className="bb-pickup-actions">
      {editing?<><button onClick={()=>setDraft(pickupPoint(mapRef.current!.getCenter().wrap()))}>Use map center</button>
        <button className="primary" disabled={!draft} onClick={()=>commit(draft)}>Save pickup</button>
        <button onClick={()=>edit(false)}>Cancel</button></>:<>
        {saved&&<button onClick={()=>{onFocus();mapRef.current?.setView(saved,18)}}>Show pickup</button>}
        <button className="primary" onClick={()=>edit(true)}>{saved?'Edit pickup':'Mark pickup'}</button>
        {saved&&<button onClick={()=>{if(window.confirm('Remove your saved pickup?'))commit(null)}}>Remove</button>}
      </>}
    </div>
  </section>
}
