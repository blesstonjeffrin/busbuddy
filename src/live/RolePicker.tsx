import {BusFront,GraduationCap, Building2, ChevronRight} from 'lucide-react'
import type {Fleet} from './types'
const roles=[
  {id:'student',title:'Student',text:'Track your bus and set arrival alerts',icon:GraduationCap,color:'bg-blue-50 text-blue-700'},
  {id:'driver',title:'Driver',text:'Start a trip and share your bus location',icon:BusFront,color:'bg-emerald-50 text-emerald-700'},
  {id:'admin',title:'Admin',text:'Monitor buses and review trip history',icon:Building2,color:'bg-violet-50 text-violet-700'}
] as const

export default function RolePicker({active,onChoose,onBack,message,busy}:{
  active?:Fleet['role'];onChoose:(role:Fleet['role'])=>void;onBack:()=>void;message:string;busy:boolean
}){
  return <main className="bb min-h-screen bg-slate-50 grid place-items-center p-5">
    <section className="panel max-w-lg w-full grid gap-4 p-6 sm:p-9">
      <div className="flex gap-2 items-center text-xl font-black"><span className="bg-blue-600 rounded-xl p-2 text-white"><BusFront/></span>BusBuddy</div>
      <div className="py-2"><h1 className="text-3xl font-bold tracking-tight">Choose your role</h1>
        <p className="text-sm mt-2 text-slate-600">{active?'Continue with your assigned role or sign out to switch accounts.':'Select a role to sign in with your college account.'}</p></div>
      {roles.map(({id,title,text,icon:Icon,color})=><button key={id} disabled={busy||!!active&&active!==id}
        className="role-card" onClick={()=>onChoose(id)}>
        <span className={'p-3 rounded-xl '+color}><Icon size={26}/></span>
        <span className="flex-1"><strong className="block text-lg">{title}</strong>
          <span className="text-sm font-normal text-slate-600">{text}</span></span>
        <ChevronRight size={18}/></button>)}
      {message&&<p role="alert" className="text-sm text-red-700">{message}</p>}
      <button disabled={busy} onClick={onBack}>{active?'Sign out':'Back to sign in'}</button>
    </section>
  </main>
}
