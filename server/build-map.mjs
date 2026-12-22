import { build } from 'esbuild'
// A classic script and relative paths also work when opened from File Explorer.
await build({
  entryPoints:['src/live/mapPreview.ts'],bundle:true,format:'iife',minify:true,
  outfile:'dist-live/map-preview.js',loader:{'.png':'dataurl'},
})

// Keep the same role picker view available from File Explorer without a running server.
const {readFileSync,writeFileSync,readdirSync}=await import('node:fs')
const css=readdirSync('dist-live/assets').find(name=>name.endsWith('.css'))
await build({
  stdin:{contents:`
    import {createRoot} from 'react-dom/client'
    import RolePicker from './src/live/RolePicker'
    const home=location.protocol==='file:'?'http://127.0.0.1:3010/':'./'
    createRoot(document.getElementById('root')).render(<RolePicker
      onChoose={role=>location.href=home+'#signin-'+role}
      onBack={()=>location.href=home} busy={false} message=""/>)
  `,loader:'tsx',resolveDir:process.cwd()},jsx:'automatic',bundle:true,minify:true,
  outfile:'dist-live/roles.js'
})
writeFileSync('dist-live/roles.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BusBuddy | Choose your role</title><link rel="stylesheet" href="./assets/'+css+'"><div id="root"></div><script src="./roles.js"></script></html>')
