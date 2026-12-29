import {useEffect,useRef,useState} from 'react'
import {ArrowLeftRight,Check,ChevronDown,CircleCheck,Copy,Cpu,History,LoaderCircle,Shuffle,Square,Undo2,X} from 'lucide-react'
import {examples,localeOf,messages} from './messages'
import type {Messages} from './messages'
import {HistoryPanel,Pick,Picker,Tone} from './Panels'
import {guess,label,languages,stale,valid} from './translate'
import type {Bridge} from './translate'
import {useTranslate} from './useTranslate'

const shortcut=/Mac|iPhone|iPad/i.test(navigator.platform)?'shortcutMac':'shortcutOther'
const getLocale=(host?:Bridge)=>localeOf(host?.getContext()?.locale??navigator.language)
export function App({host}:{host?:Bridge}) {
  const [locale,setLocale]=useState(()=>getLocale(host))
  const t=messages[locale]
  const names=new Intl.DisplayNames(locale,{type:'language'})
  const display=(code:string)=>code==='auto'?t.auto:names.of(code)??code
  const app=useTranslate(host)
  const {options:o,input,result,busy,loading,configure,replace,edit}=app
  const [panel,show]=useState<'model'|'history'|null>(null)
  const [notice,notify]=useState<keyof Messages|null>(null)
  const output=useRef<HTMLDivElement>(null)
  const editor=useRef<HTMLTextAreaElement>(null)
  const sample=useRef(0)
  const detected=result?.detected||guess(input)
  const actualSource=o.source==='auto'?detected:o.source
  const changed=result&&stale(result,o)
  const hasModel=valid(app.list,o)
  const selected=app.list.find(p=>p.id===o.provider)
  const refresh=()=>void app.refresh()
  const close=()=>show(null)

  useEffect(()=>{
    const update=()=>setLocale(getLocale(host))
    window.addEventListener('willdeep:context-changed',update)
    return ()=>window.removeEventListener('willdeep:context-changed',update)
  },[host])
  useEffect(()=>{document.title=t.title;document.documentElement.lang=locale},[t,locale])
  useEffect(()=>{if(!notice)return
    const timer=window.setTimeout(()=>notify(null),2800)
    return ()=>window.clearTimeout(timer)
  },[notice])

  function swap() {
    if(!actualSource||actualSource===o.target) {notify(!actualSource?'specify':'same');return}
    if(result&&(o.source!==result.options.source||o.target!==result.options.target)) {notify('stale');return}
    replace({input:result?.output??input,options:{...o,target:actualSource,source:o.target},result:null})
    editor.current?.focus()
  }
  function example() {
    const input=examples[sample.current++%examples.length]
    replace({input,options:{...o,source:'auto',target:o.target==='en'?'zh-Hans':o.target},result:null})
  }
  async function copy() {
    if(!host||!result) return
    try {await host.clipboard.write(result.output);notify('copied')}
    catch {
      if(!output.current)return
      const range=document.createRange()
      range.selectNodeContents(output.current)
      window.getSelection()?.removeAllRanges()
      window.getSelection()?.addRange(range)
      notify('manual')
    }
  }
  function status(){
    if(loading) return t.loading
    if(app.error) return t[app.error]
    if(!app.list.length) return t.empty
    if(selected&&!selected.models.length) return selected.local?t.emptyLocal:t.noModels
    if(selected&&!o.model) return t.selectModel
    if(!hasModel) return t.lost
    if(o.source===o.target) return t.same
    if(notice&&notice!=='copied') return t[notice]
    if(changed) return t.stale
    if(result&&(!result.actual.provider||!result.actual.model)) return t.fallback
    if(result&&(result.actual.provider!==o.provider||result.actual.model!==o.model)) return t.different
    return app.warning?t[app.warning]:''
  }
  const disabled=busy||loading
  const action=app.error==='failed'||app.error==='timeout'?t.retry:result?t.again:t.translate
  const engine=hasModel?label(o):selected?label({provider:selected.id,model:selected.models.length?t.selectModel:t.pendingModel}):loading?t.loading:t.choose
  return <main>
    <header>
      <button className="sample" title={t.example} aria-label={t.example} disabled={disabled} onClick={example}><Shuffle/><span>{t.example}</span></button>
      <div className="languages">
        <Pick title={t.source} value={o.source} choices={['auto',...languages]} display={display}
          suffix={o.source==='auto'&&detected?display(detected):''}
          disabled={disabled} change={source=>configure({...o,source})}/>
        <button aria-label={t.swap} title={t.swap} disabled={disabled} onClick={swap}><ArrowLeftRight/></button>
        <Pick title={t.target} value={o.target} choices={languages} display={display}
          disabled={disabled} change={target=>configure({...o,target})}/>
      </div>
      <button className="history" title={t.history} aria-label={t.history} disabled={disabled} onClick={()=>show('history')}><History/><span>{t.history}</span></button>
    </header>
    <section className="composer">
      <textarea ref={editor} rows={3} dir="auto" placeholder={t.placeholder} aria-label={t.input} value={input}
        readOnly={busy} onChange={event=>edit(event.target.value)}
        onKeyDown={event=>{
          if(event.nativeEvent.isComposing)return
          if((event.metaKey||event.ctrlKey)&&event.key==='Enter'){event.preventDefault();void app.run()}
          if(busy&&event.key==='Escape')app.stop()
        }}/>
      <div className="actions">
        <button className="engine" disabled={disabled} title={engine} aria-label={engine===t.choose?t.choose:t.choose+' · '+engine}
          onClick={()=>{show('model');refresh()}}><Cpu/><span>{engine}</span><ChevronDown size={13}/></button>
        <div className="buttons">
          {input&&<button title={t.clear} aria-label={t.clear} disabled={busy} onClick={()=>{edit('');editor.current?.focus()}}><X/></button>}
          {busy?<button className="primary" onClick={app.stop}><Square size={12}/>{t.stop}</button>:
            <button className="primary" disabled={!app.ready} onClick={()=>void app.run()}>{action}<kbd>{t[shortcut]}</kbd></button>}
        </div>
      </div>
    </section>
    <section className="result">
      <div className="row">
        <small>{t.result}</small>
        <Tone t={t} value={o.style} disabled={disabled} change={style=>configure({...o,style})}/>
      </div>
      <div aria-live="polite">
        {busy?<p className="pending"><LoaderCircle className="spin"/>{t.pending}</p>:
          result?<div className="translation" dir="auto" lang={result.options.target} ref={output}>{result.output}</div>:<p>{t.waiting}</p>}
      </div>
      {result&&!busy&&<div className="row receipt">
        <small><CircleCheck/>{label(result.actual)||t.fallback}</small>
        <button className="copy" onClick={copy}>{notice==='copied'?<Check/>:<Copy/>}{notice==='copied'?t.copied:t.copy}</button>
      </div>}
      <div className="status" role="status">
        {!busy&&status()}
        {!disabled&&(!hasModel||app.error==='loadFailed')&&host&&<button onClick={refresh}>{t.refresh}</button>}
        {!disabled&&app.undo&&<button onClick={app.undo}><Undo2/>{t.undo}</button>}
      </div>
    </section>
    {panel==='model'&&<Picker t={t} list={app.list} options={o} loading={loading} failed={app.error==='loadFailed'} refresh={refresh} close={close}
      apply={next=>{configure(next);close()}}/>}
    {panel==='history'&&<HistoryPanel t={t} items={app.history} close={close} remove={app.remove}
      restore={row=>{replace({input:row.input,options:row.options,result:row});close()}}/>}
  </main>
}
