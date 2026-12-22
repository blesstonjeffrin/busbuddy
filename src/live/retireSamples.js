import signatures from './legacySignatures.json' with {type:'json'}

// Old demo sessions could change telemetry without editing the vehicle identity.
const transient = new Set(['currentLat','currentLng','speedKmH','lastUpdated','status',
  'etaMinutes','distanceRemainingKm','heading','occupancy'])
async function signature(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value))
  const hash = await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}

export async function retireSamples(storage) {
  const prefix = 'busbuddy_'
  const collections = {buses:'buses_v4',schools:'schools_v4',drivers:'driver_accounts_v2',trips:'driver_trips_v2'}
  for (const [type, suffix] of Object.entries(collections)) {
    const key=prefix+suffix
    try {
      const original=storage.getItem(key)
      if (!original) continue
      const rows=JSON.parse(original)
      if (!Array.isArray(rows)) continue
      const matches=await Promise.all(rows.map(async row=>{
        if(!row||typeof row!=='object')return false
        const data=type==='buses'?Object.fromEntries(Object.entries(row).filter(([k])=>!transient.has(k))):row
        return signatures[type].includes(await signature(data))
      }))
      const kept=rows.filter((_,i)=>!matches[i])
      if(kept.length===rows.length||original!==storage.getItem(key))continue
      if (kept.length)storage.setItem(key,JSON.stringify(kept))
      else storage.removeItem(key)
    } catch { /* Leave unreadable data alone. */ }
  }
  for(const suffix of ['transport_user_session','driver_session_v4']){
    const key=prefix+suffix
    try{
      const original=storage.getItem(key)
      if (!original)continue
      const session=JSON.parse(original)
      if(signatures.sessions.includes(await signature([session.busId,session.busNumber])) &&
        original===storage.getItem(key))storage.removeItem(key)
    }catch{ /* No dependency on browser storage. */ }
  }
}
