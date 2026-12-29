import {useEffect,useRef,useState} from 'react'
import {defaults,failure,maxChars,preferenceKey,providers,receipt,requestFor,selectable,valid} from './translate'
import type {Bridge,Entry,Options,Provider} from './translate'
import type {Messages} from './messages'

const MAX_HISTORY=20
const LOOKUP_TIMEOUT=22000
const RUN_TIMEOUT=120000
type Status=keyof Messages | null
type Draft={input:string;options:Options;result:Entry|null}
async function limited<T>(job:Promise<T>,ms:number) {
  let timer:number|undefined
  const timeout=new Promise<never>((_,reject)=>{
    timer=window.setTimeout(()=>reject(new Error('timeout')),ms)
  })
  try {return await Promise.race([job,timeout])} finally {window.clearTimeout(timer)}
}
export function useTranslate(host:Bridge|undefined) {
  const [list,setList]=useState<Provider[]>([])
  const [options,set]=useState(defaults([],null))
  const [loading,setLoading]=useState(true)
  const [input,setInput]=useState('')
  const [result,setResult]=useState<Entry|null>(null)
  const [history,setHistory]=useState<Entry[]>([])
  const [error,setError]=useState<Status>(null)
  const [warning,warn]=useState<Status>(null)
  const [undo,setUndo]=useState<Draft|null>(null)
  const [busy,setBusy]=useState(false)
  const active=useRef('')
  const serial=useRef(Promise.resolve())
  const lookup=useRef(0)

  function persist(next:Options) {
    if (!host||!selectable(list,next)) return
    serial.current=serial.current.then(async()=>{
      await limited(host.storage.set(preferenceKey,next),LOOKUP_TIMEOUT)
      warn(null)
    }).catch(()=>warn('storage'))
  }
  function configure(next:Options) {
    set(next)
    persist(next)
    setError(null)
  }
  async function refresh(initial=false) {
    const seq=++lookup.current
    setLoading(true)
    setError(null)
    try {
      if(!host) {setError('unavailable');return}
      const prefs=initial?limited(host.storage.get(preferenceKey),LOOKUP_TIMEOUT).then(r=>r.value).catch(()=>{warn('storage');return null}):options
      const [catalog,saved]=await Promise.all([limited(host.ai.providers(),LOOKUP_TIMEOUT),prefs])
      if(seq!==lookup.current) return
      const available=providers(catalog)
      setList(available)
      if(initial) set(defaults(available,saved))
    } catch {
      if(seq===lookup.current) setError('loadFailed')
    } finally {
      if(seq===lookup.current) setLoading(false)
    }
  }
  function edit(text:string) {
    if(result || (!text && input)) setUndo({input,options,result})
    setInput(text)
    setResult(null)
    setError(null)
  }
  function replace(draft:Draft,recover=false) {
    setUndo(recover?null:{input,options,result})
    setInput(draft.input)
    setResult(draft.result)
    configure(draft.options)
  }
  function stop() {
    const id=active.current
    if(!id) return
    active.current=''
    setBusy(false)
    setError('stopped')
    void host?.ai.cancel(id).catch(()=>console.warn('translate.cancel'))
  }
  useEffect(()=>{
    void refresh(true)
    return ()=>{
      lookup.current++
      if(active.current) stop()
    }
  },[host])
  async function execute(id:string) {
    if(!host) throw new Error('unavailable')
    const payload=requestFor(options,input,id)
    if([...input].length+[...payload.system].length>maxChars) throw new Error('tooLong')
    const available=providers(await limited(host.ai.providers(),LOOKUP_TIMEOUT))
    if(active.current!==id) return
    setList(available)
    if(!valid(available,options)) throw new Error('unknownModel')
    const data=await limited(host.ai.complete(payload),RUN_TIMEOUT)
    if(active.current!==id) return
    const entry=receipt(data,options,input,id)
    if(result) setUndo({input,options,result})
    setResult(entry)
    setHistory(items=>[entry,...items].slice(0,MAX_HISTORY))
    persist(options)
  }
  const ready=!!host&&!loading&&valid(list,options)&&!!input.trim()&&options.source!==options.target
  async function run() {
    if(!ready||active.current) return
    const id=crypto.randomUUID?.()??Date.now()+'-'+Math.random()
    active.current=id
    setBusy(true)
    setError(null)
    try {await execute(id)}
    catch(reason) {
      if(active.current!==id) return
      const message=failure(reason)
      if(message==='timeout') stop()
      setError(message)
    } finally {
      if(active.current===id) {active.current='';setBusy(false)}
    }
  }
  return {list,options,configure,refresh,loading,busy,ready,run,stop,input,edit,result,history,
    remove:(id:string)=>setHistory(items=>items.filter(r=>r.id!==id)),
    undo:undo?()=>replace(undo,true):null,replace,error,warning}
}
