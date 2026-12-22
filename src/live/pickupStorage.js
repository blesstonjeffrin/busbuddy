import {coordinate} from '../../server/telemetry.mjs'

export function pickupPoint(value) {
  return coordinate(value) ? {lat:value.lat,lng:value.lng} : null
}

export function pickupKey(account) {
  return 'bb.pickup.v1.'+(account==null?'preview':'student.'+encodeURIComponent(account))
}

export function loadPickup(key) {
  try { return pickupPoint(JSON.parse(localStorage.getItem(key))) }
  catch { return null }
}

export function savePickup(key,value) {
  try {
    if(value===null)localStorage.removeItem(key)
    else {
      const point=pickupPoint(value)
      if(!point)return false
      localStorage.setItem(key,JSON.stringify(point))
    }
    return true
  } catch {return false}
}
