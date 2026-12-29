import { useRef,useState } from 'react'
import type { ReactNode } from 'react'
import {Check,ChevronDown,Cpu,RotateCw,Search,SlidersHorizontal,Trash2,X} from 'lucide-react'
import type { Messages } from './messages'
import { gateway, isGroup, label, selectable, styles } from './translate'
import type { Entry,Options,Provider,Style } from './translate'

type PickProps<T extends string>={
  title:string; value:T; choices:readonly T[]; change:(value:T)=>void
  display:(value:T)=>string; icon?:ReactNode; disabled?:boolean; suffix?:string
}
export function Pick<T extends string>({title,value,choices,change,display,icon,disabled,suffix}:PickProps<T>) {
  return <label className="field" title={display(value)}>
    {icon}<span>{display(value)}</span>{suffix&&<small>{suffix}</small>}<ChevronDown size={13}/>
    <select aria-label={title} value={value} disabled={disabled} onChange={event=>{
      const option=choices.find(key=>key===event.target.value)
      if(option) change(option)
    }}>
      {choices.map(key=><option key={key} value={key}>{display(key)}</option>)}
    </select>
  </label>
}

type StyleProps={t:Messages;value:Style;change:(style:Style)=>void;disabled?:boolean}
export function Tone({t,...props}:StyleProps) {
  return <Pick {...props} title={t.style} choices={styles} icon={<SlidersHorizontal/>} display={key=>t[key]}/>
}

type PanelProps={title:string;close:()=>void;t:Messages;children:ReactNode;drawer?:boolean}
function Panel({title,close,t,children,drawer}:PanelProps) {
  return <dialog aria-label={title} className={drawer?'drawer':''} onCancel={close}
    ref={node=>{if(node&&!node.open)node.showModal()}}
    onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <section>
      <div className="row"><h2>{title}</h2><button aria-label={t.close} onClick={close}><X/></button></div>
      {children}
    </section>
  </dialog>
}
type ProviderListProps={t:Messages;list:Provider[];selected:string;choose:(item:Provider)=>void}
function ProviderList({t,list,selected,choose}:ProviderListProps) {
  return <div className="providers" role="radiogroup" aria-label={t.provider}>
    {list.map(item=>{
      const name=item.name===item.id?item.id:label({provider:item.name,model:item.id})
      const kind=item.local?t.local:gateway(item.id)?t.gateway:null
      return <label key={item.id}>
        <input type="radio" name="provider" value={item.id} checked={item.id===selected}
          aria-label={name} onChange={()=>choose(item)}/>
        <span dir="auto">{name}</span>
        {kind&&<small>{kind}</small>}
        {item.active&&<small className="default">{t.defaultProvider}</small>}
        {!item.models.length&&<small>{t.pendingModel}</small>}
      </label>
    })}
  </div>
}
const SEARCH_THRESHOLD=8
type SearchProps={t:Messages;matches:string[];value:string;change:(value:string)=>void;query:string;search:(query:string)=>void}
function ModelSearch({t,matches,value,change,query,search}:SearchProps) {
  return <>
    <label className="model-search"><Search/>
      <input type="search" value={query} aria-label={t.searchModel} placeholder={t.searchModel}
        onChange={event=>search(event.target.value)}/>
    </label>
    {matches.length?<div key={query} className="model-list" role="radiogroup" aria-label={t.model}>
      {matches.map(id=><label key={id}>
        <input type="radio" name="model" aria-label={id} value={id} checked={id===value} onChange={()=>change(id)}/>
        <span dir="auto">{id}</span>{isGroup(id)&&<small>{t.group}</small>}
      </label>)}
    </div>:<p role="status">{t.noMatch}</p>}
  </>
}
type PickerProps={t:Messages;list:Provider[];options:Options;apply:(o:Options)=>void;close:()=>void;refresh:()=>void;loading:boolean;failed:boolean}
export function Picker({t,list,options,apply,close,refresh,loading,failed}:PickerProps) {
  const [draft,setDraft]=useState(options)
  const [query,search]=useState('')
  const remembered=useRef(new Map([[options.provider,options.model]]))
  const provider=list.find(p=>p.id===draft.provider)
  const models=provider?.models??[]
  const model=models.includes(draft.model)?draft.model:provider?.primary??''
  const message=provider?(provider.local?t.emptyLocal:t.noModels):list.length?t.selectProvider:t.empty
  const change=(next:Provider)=>{
    search('')
    setDraft({...draft,provider:next.id,model:remembered.current.get(next.id)??next.primary})
  }
  const pickModel=(value:string)=>{
    remembered.current.set(draft.provider,value)
    setDraft({...draft,model:value})
  }
  const searchable=models.length>=SEARCH_THRESHOLD||provider?.catalogLoaded===true
  const term=query.trim().toLowerCase()
  const rank=(id:string)=>id===options.model&&draft.provider===options.provider?0:isGroup(id)?1:2
  const matches=searchable?models.filter(id=>id.toLowerCase().includes(term)).sort((a,b)=>rank(a)-rank(b)):models
  const filteredOut=searchable&&!matches.includes(model)
  return <Panel title={t.choose} close={close} t={t}>
    <div className="row"><small>{t.provider} · {list.length}</small><button onClick={refresh} disabled={loading} title={t.refresh} aria-label={t.refresh}><RotateCw className={loading?'spin':''}/></button></div>
    {failed&&<p role="alert">{t.loadFailed}</p>}
    {list.length>0&&<ProviderList list={list} t={t} selected={draft.provider} choose={change}/>}
    <small>{t.model}{searchable&&<span> · {matches.length} / {models.length}</span>}</small>
    {!loading&&!failed&&provider&&gateway(provider.id)&&!provider.catalogLoaded&&
      <p role="status">{provider.catalogLoaded===false?t.catalogOffline:t.presetsOnly}</p>}
    {provider&&model?searchable?
      <ModelSearch t={t} value={model} change={pickModel} matches={matches} query={query} search={search}/>:
      <Pick title={t.model} value={model} choices={models} display={x=>x} icon={<Cpu/>} change={pickModel}/>:
      <p role="status">{loading?t.loading:message}</p>}
    <small>{t.style}</small>
    <Tone t={t} value={draft.style} change={style=>setDraft({...draft,style})}/>
    <button className="primary" disabled={loading||failed||filteredOut||!selectable(list,{...draft,model})}
      onClick={()=>apply({...draft,model})}><Check/>{t.apply}</button>
  </Panel>
}
type HistoryProps={t:Messages;items:Entry[];close:()=>void;restore:(row:Entry)=>void;remove:(id:string)=>void}
export function HistoryPanel({t,items,close,restore,remove}:HistoryProps) {
  return <Panel title={t.history} close={close} t={t} drawer>
    <p>{t.temporary}</p>
    {!items.length&&<p>{t.none}</p>}
    {items.map(item=><div className="row record" key={item.id}>
      <button className="restore" onClick={()=>restore(item)}>
        <span dir="auto">{item.input}</span>
        <span dir="auto">{item.output}</span>
        <small>{label(item.actual)}</small>
      </button>
      <button title={t.remove} aria-label={t.remove} onClick={()=>remove(item.id)}><Trash2/></button>
    </div>)}
  </Panel>
}
