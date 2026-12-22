// The persistent BusBuddy service owns sessions, trip state and SQLite.
// Vercel only forwards approved same-origin operations to that HTTPS service.
export default async function gateway(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  const fail = (status, error) => res.status(status).json({error})
  const route = req.query.route
  const post = req.method === 'POST'
  const allowed = post
    ? /^(login|logout|bus\/[\w.@-]{1,100}\/(start|end|cancel|fix|sos))$/
    : /^(status|fleet|bus\/[\w.@-]{1,100}\/(history|route))$/
  if ((!post && req.method !== 'GET') || typeof route !== 'string' || !allowed.test(route))
    return fail(404, 'Unknown operation')
  const origin = 'https://' + req.headers.host
  if (req.headers['x-busbuddy'] !== '1' || (post && (req.headers.origin !== origin ||
      !/^application\/json(?:;|$)/i.test(req.headers['content-type'] || ''))))
    return fail(403, 'Invalid request origin')
  const backend = process.env.BB_API_ORIGIN
  if (!backend || !URL.canParse(backend) || new URL(backend).origin !== backend ||
      !backend.startsWith('https://') || backend === origin) {
    if (route === 'status') return res.json({ready:false, setup:false})
    return fail(503, 'Tracking server is not configured.')
  }
  const headers = {'X-BusBuddy':'1', 'Content-Type':'application/json', Origin:backend}
  const session = req.headers.cookie?.split(/;\s*/).find(c => /^__Host-bb=[a-f0-9]{64}$/.test(c))
  if (session) headers.Cookie = session
  try {
    const response = await fetch(backend + '/api/' + route, {
      method:req.method, headers, body:post ? JSON.stringify(req.body) : undefined,
      redirect:'error', signal:AbortSignal.timeout(7000)
    })
    const data = await response.json()
    const cookie = response.headers.get('set-cookie')
    if (cookie?.startsWith('__Host-bb=')) res.setHeader('Set-Cookie',cookie)
    return res.status(response.status).json(data)
  } catch {
    return fail(502, 'Tracking server unavailable.')
  }
}
