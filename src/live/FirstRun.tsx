import {useState} from 'react'
import {BusFront} from 'lucide-react'
import {api} from './types'

export default function FirstRun({done}:{done:()=>void}){
  const [saving,setSaving]=useState(false)
  const [error,setError]=useState('')
  const roles=['Admin','Driver','Student']
  return <main className="bb min-h-screen bg-slate-50 p-4 sm:p-8">
    <form className="panel max-w-2xl mx-auto grid gap-5 p-5 sm:p-8" onSubmit={async event=>{
      event.preventDefault()
      if(saving)return
      const data=new FormData(event.currentTarget)
      const value=(name:string)=>String(data.get(name)??'').trim()
      setSaving(true)
      setError('')
      try{
        await api('/setup',{
          college:value('college'),school:value('school'),number:value('number'),route:value('route'),
          points:['Origin','Gate'].map(k=>({lat:Number(value(k+'Lat')),lng:Number(value(k+'Lng'))})),
          accounts:roles.map(k=>({id:value(k),password:data.get(k+'Password')}))
        })
        done()
      }catch(e:any){
        setError(e.status?e.message:'Could not confirm setup. Refresh before trying again.')
      }finally{setSaving(false)}
    }}>
      <div className="flex gap-2 items-center font-black text-xl"><BusFront className="text-blue-600"/>BusBuddy</div>
      <div><h1 className="font-heading text-2xl font-bold">Set up your first bus</h1>
        <p className="mt-2 text-sm text-slate-600">This local test starts empty. Use your own college, route and account details. The driver starts GPS sharing after sign-in.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <label>College name<input name="school" maxLength={100} required/></label>
        <label>College ID<input name="college" pattern="[A-Za-z0-9_.@\-]+" maxLength={100} required/></label>
        <label>Bus number<input name="number" maxLength={32} required/></label>
        <label>Route name<input name="route" maxLength={90} required/></label>
      </div>
      {['Origin','Gate'].map(k=><fieldset key={k} className="grid grid-cols-2 gap-3">
        <legend className="font-bold mb-2">{k==='Origin'?'Route origin':'College gate'}</legend>
        <label>Latitude<input name={k+'Lat'} type="number" step="any" min={-90} max={90} required/></label>
        <label>Longitude<input name={k+'Lng'} type="number" step="any" min={-180} max={180} required/></label>
      </fieldset>)}
      <div><h2 className="font-bold">Accounts for this bus</h2>
        <p className="text-sm text-slate-600">Use distinct IDs without spaces and a different password of at least 15 characters for each person. Enter passwords only here.</p>
      </div>
      {roles.map(role=><div key={role} className="grid sm:grid-cols-2 gap-3">
        <label>{role} ID<input name={role} autoComplete="off" pattern="[A-Za-z0-9_.@\-]+" maxLength={100} required/></label>
        <label>{role} password<input name={role+'Password'} type="password" autoComplete="new-password" minLength={15} maxLength={128} required/></label>
      </div>)}
      {error&&<div role="alert" className="text-red-700">{error}</div>}
      <button className="primary h-12" disabled={saving}>{saving?'Saving…':'Save and continue to sign-in'}</button>
    </form>
  </main>
}
