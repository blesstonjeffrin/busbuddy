import {coordinate, distance, freshMs, plausibleMotion} from '../../server/telemetry.mjs'

// Browser accuracy is a radius in metres, not a satellite signal measurement.
export function gpsQuality(m) {
  if (!Number.isFinite(m) || m <= 0) return 'GPS unavailable'
  return (m <= 10 ? 'Strong' : m <= 25 ? 'Good' : m <= 50 ? 'Fair' : 'Weak') +
    ' GPS (±' + Math.ceil(m) + ' m)'
}

// One instance per watch session. Never advance the clock on rejected input.
export function createGpsFilter(maxAccuracy = 100) {
  let raw, estimate, variance, anchor, count, stationary
  return function sample(p, speed = p.speed) {
    const a = p.accuracy
    if (!coordinate(p) || !Number.isFinite(p.time) || !Number.isFinite(a) ||
        a <= 0 || a > maxAccuracy) return {error: gpsQuality(a) + '. Waiting for a better reading.'}
    if (speed != null && (!Number.isFinite(speed) || speed < 0 || speed > 50))
      return {error: 'Invalid GPS speed. Checking again.'}
    const dt = raw ? (p.time - raw.time) / 1000 : Infinity
    if (dt <= 0) return {error: 'Waiting for a newer GPS reading.'}
    const measurement = Math.max(1, a) ** 2
    if (dt > freshMs / 1000) {
      raw = estimate = anchor = {...p}
      variance = measurement
      count = 1
      stationary = false
      return {point: estimate, stationary}
    }
    // Avoid replacing a precise fix with a sudden coarse network location.
    const limit = Math.max(stationary ? 25 : 40, raw.accuracy * 3)
    if (a > limit && (dt < 15 || stationary && !(speed > 0.8)))
      return {error: gpsQuality(a) + '. Accuracy dropped. Retrying.'}
    if (!plausibleMotion(raw, p, speed))
      return {error: 'GPS jump ignored. Checking again.'}

    // Compare against a fixed anchor so a succession of small steps can unlock it.
    const offset = distance(anchor, p)
    const band = Math.max(2, Math.min(8, (anchor.accuracy + a) * 0.45))
    // A noisier reading whose radius still contains the parked bus is weak
    // evidence of movement. A measured departure overrides the wider band.
    const radius = stationary && a > anchor.accuracy * 1.5 ? Math.max(band, a) : band
    const moving = speed > 0.8 || offset > radius
    const improved = a < raw.accuracy * 0.6
    if (moving || improved) {
      stationary = false
      anchor = p
      count = 1
    } else if (++count >= 3 && p.time - anchor.time >= 4000) {
      stationary = true
    }

    // Independent random-walk Kalman axes sharing a horizontal variance (m²).
    // Let genuine motion raise process noise to limit lag at road speeds.
    const step = distance(estimate, p)
    const noise = moving ? Math.max(step, (speed ?? 0) * dt, a * 2) : 0.7 * dt
    const predicted = variance + noise ** 2
    const gain = stationary ? 0 : predicted / (predicted + measurement)
    variance = (1 - gain) * predicted
    const delta = ((p.lng - estimate.lng + 540) % 360) - 180
    let lng = estimate.lng + gain * delta
    if (lng > 180) lng -= 360
    if (lng < -180) lng += 360
    estimate = {...p, lat: estimate.lat + gain * (p.lat - estimate.lat), lng}
    if (stationary && 'speed' in p) estimate.speed = 0
    raw = p
    return {point: estimate, stationary}
  }
}

// Only retain a point this browser already received for the same active trip.
// Do not put this display-only fallback into live map, ETA or alarm calculations.
export function lastReliable(bus, previous, now) {
  if (!['Active', 'Temporarily Offline'].includes(bus.state)) return
  const valid = p => p && p.accuracy > 0 && p.accuracy <= 50 && now - p.time <= 600000
  if (valid(bus.position)) return bus.position
  if (previous && (previous.id !== bus.id || previous.startedAt !== bus.startedAt ||
      bus.last == null || (bus.startedAt == null && previous.last !== bus.last))) return
  const cached = previous ? previous.lastReliable ?? previous.position : bus.lastReliable
  if (valid(cached) && (bus.last == null || cached.time <= bus.last)) return cached
}
