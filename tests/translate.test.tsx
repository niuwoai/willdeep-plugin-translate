import {afterEach,beforeAll,describe,expect,it,vi} from 'vitest'
import {act,cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react'
import {App} from '../src/App'
import {defaults,providers,receipt,requestFor,valid} from '../src/translate'
import type {Bridge} from '../src/translate'

const catalog={providers:[
  {providerID:'local',models:['shared','compact','compact'],flashModel:'compact'},
  {providerID:'work',models:['shared','full'],isActive:true},
  {providerID:'empty',models:[]}
]}
const result={text:'[en]\n你好',providerID:'work',model:'shared'}
const list=providers(catalog)
const initial=defaults(list,null)
const button=(name:string|RegExp)=>screen.getByRole('button',{name})
const input=()=>screen.getByRole('textbox',{name:'原文'})
const enter=(value='Hello')=>fireEvent.change(input(),{target:{value}})
const run=()=>fireEvent.click(button(/^翻译 /))
async function openPicker() {
  await act(async()=>{fireEvent.click(button(/选择翻译模型/))})
  return within(screen.getByRole('dialog'))
}
const profiles=[
  {providerID:'magpie',isActive:true,isLocal:false,models:['shared']},
  {providerID:'ollama',isLocal:true,models:[]},
  {providerID:'demo-local',models:['shared']},
  {providerID:'team-demo',models:['one','two']},
  {providerID:'team-review',models:['three','two']}
]
function bridge() {
  return {
    getContext:()=>({locale:'zh-CN'}),
    storage:{get:vi.fn().mockResolvedValue({value:null}),set:vi.fn().mockResolvedValue({ok:true})},
    ai:{providers:vi.fn().mockResolvedValue(catalog),complete:vi.fn().mockResolvedValue(result),cancel:vi.fn().mockResolvedValue({cancelled:true})},
    clipboard:{write:vi.fn().mockResolvedValue({ok:true})}
  } satisfies Bridge
}
async function setup(host=bridge()) {
  render(<App host={host}/>)
  await screen.findByRole('button',{name:/选择翻译模型 · work · shared/})
  return host
}
beforeAll(()=>{
  HTMLDialogElement.prototype.showModal=function(){this.open=true}
})
afterEach(cleanup)

describe('模型与请求',()=>{
  it('优先使用活动档案并按档案去重',()=>{
    expect(initial.provider).toBe('work')
    expect(list[0].models).toEqual(['shared','compact'])
    expect(valid(list,{provider:'work',model:'compact'})).toBe(false)
  })
  it('已失效的模型不回退到其他供应商',()=>{
    expect(valid(list,defaults(list,{provider:'removed',model:'shared'}))).toBe(false)
  })
  it('活动本地档案没有模型时保留选择',()=>{
    const available=providers({providers:[{...profiles[1],isActive:true},catalog.providers[0]]})
    expect(defaults(available,null)).toMatchObject({provider:'ollama',model:''})
    expect(valid(available,defaults(available,null))).toBe(false)
  })
  it('仅提供默认模型的档案也能选择，明确的非空清单优先',()=>{
    const available=providers({providers:[{providerID:'new',flashModel:'default'},{providerID:'other',models:['one'],flashModel:'old'}]})
    expect(available.map(p=>p.models)).toEqual([['default'],['one']])
  })
  it('原文作为独立用户消息，保留换行和占位符',()=>{
    const raw='Test $1\n<code>test</code>'
    const req=requestFor({...initial,source:'en',target:'ja',style:'formal'},raw,'sample')
    expect(req.messages).toEqual([{role:'user',content:raw}])
    expect(req.system).toContain('Japanese')
    expect(req.system).not.toContain(raw)
    expect(req.system).toContain('formal')
  })
  it('手选语言时保留译文开头的语言标记',()=>{
    expect(receipt(result,{...initial,source:'en'},'input','id').output).toBe(result.text)
  })
  it('拒绝只有语言标签的空译文',()=>{
    expect(()=>receipt({...result,text:'[en]\n '},initial,'input','id')).toThrow('emptyResponse')
  })
})
describe('快译页面',()=>{
  it('从 127 项里搜索并选中 Magpie 路由组，按原始完整 ID 调用',async()=>{
    const host=bridge()
    const models=[...Array.from({length:126},(_,index)=>'test/model-'+index),'group/demo-route']
    const provider={providerID:'magpie',models,magpieCatalogLoaded:true,isActive:true}
    host.ai.providers.mockResolvedValue({providers:[provider,profiles[2]]})
    render(<App host={host}/>)
    await screen.findByRole('button',{name:/magpie · test\/model-0/})
    enter()
    const panel=await openPicker()
    const group=within(panel.getByRole('radiogroup',{name:'模型'}))
    expect(group.getAllByRole('radio')).toHaveLength(127)
    const filter=panel.getByRole('searchbox')
    const apply=panel.getByRole('button',{name:'应用设置'}) as HTMLButtonElement
    fireEvent.change(filter,{target:{value:'nothing-here'}})
    expect(apply.disabled).toBe(true)
    expect(panel.getByText(/找不到匹配/)).toBeTruthy()
    fireEvent.change(filter,{target:{value:' DEMO-ROUTE '}})
    expect(apply.disabled).toBe(true)
    fireEvent.click(panel.getByRole('radio',{name:'group/demo-route'}))
    expect(apply.disabled).toBe(false)
    fireEvent.click(apply)
    host.ai.complete.mockResolvedValue({...result,providerID:'magpie',model:'group/demo-route'})
    run()
    await screen.findByText('你好')
    expect(host.ai.complete).toHaveBeenCalledWith(expect.objectContaining({provider:'magpie',model:'group/demo-route'}))
    host.ai.providers.mockResolvedValue({providers:[{...provider,models:['test/model-0']}]})
    fireEvent.click(button(/^重新翻译 /))
    await screen.findByText(/原模型已不可用/)
    expect(host.ai.complete).toHaveBeenCalledTimes(1)
  })
  it('网关目录失败时仅提供预设，切换到 demo-local 后取消目录提示',async()=>{
    const host=await setup()
    host.ai.providers.mockResolvedValue({providers:[{...profiles[0],magpieCatalogLoaded:false},profiles[2]]})
    const panel=await openPicker()
    fireEvent.click(panel.getByRole('radio',{name:'magpie'}))
    expect(panel.getByText(/未能读取 Magpie/)).toBeTruthy()
    expect(panel.getAllByRole('option',{name:'shared'})).toHaveLength(1)
    fireEvent.click(panel.getByRole('radio',{name:'demo-local'}))
    expect(panel.queryByText(/未能读取 Magpie/)).toBeNull()
  })
  it('切换供应商与模型后使用明确的两个参数，偏好不携带正文',async()=>{
    const host=await setup()
    enter()
    const panel=await openPicker()
    fireEvent.click(panel.getByRole('radio',{name:'local'}))
    expect(panel.queryByRole('option',{name:'full'})).toBeNull()
    fireEvent.change(panel.getByLabelText('模型'),{target:{value:'shared'}})
    fireEvent.click(panel.getByRole('button',{name:'应用设置'}))
    expect(host.ai.complete).not.toHaveBeenCalled()
    run()
    await screen.findByText('你好')
    expect(host.ai.complete).toHaveBeenCalledWith(expect.objectContaining({provider:'local',model:'shared'}))
    expect(screen.getByText(/宿主返回的供应商/)).toBeTruthy()
    expect(JSON.stringify(host.storage.set.mock.calls)).not.toContain('Hello')
  })
  it('打开时取回全部档案，切换同名模型时显式指定 demo-local 和 magpie',async()=>{
    const host=await setup()
    host.ai.providers.mockResolvedValue({providers:profiles})
    enter()
    for(const provider of ['demo-local','magpie']){
      const panel=await openPicker()
      expect(panel.getAllByRole('radio').map(item=>item.getAttribute('aria-label'))).toEqual(profiles.map(p=>p.providerID))
      fireEvent.click(panel.getByRole('radio',{name:provider}))
      fireEvent.click(panel.getByRole('button',{name:'应用设置'}))
      host.ai.complete.mockResolvedValueOnce({...result,providerID:provider,text:provider})
      fireEvent.click(button(/^(重新)?翻译 /))
      await screen.findByText(provider)
      expect(host.ai.complete).toHaveBeenLastCalledWith(expect.objectContaining({provider,model:'shared'}))
    }
  })
  it('本地空档案能保存和恢复，配置模型后仅向该档案发送',async()=>{
    const host=await setup()
    host.ai.providers.mockResolvedValue({providers:profiles})
    const panel=await openPicker()
    fireEvent.click(panel.getByRole('radio',{name:'ollama'}))
    expect(panel.getByText(/请先在本机安装模型/)).toBeTruthy()
    fireEvent.click(panel.getByRole('button',{name:'应用设置'}))
    await waitFor(()=>expect(host.storage.set).toHaveBeenCalledWith(expect.any(String),expect.objectContaining({provider:'ollama',model:''})))
    cleanup()
    host.storage.get.mockResolvedValue({value:host.storage.set.mock.calls[0][1]})
    render(<App host={host}/>)
    await screen.findByRole('button',{name:/ollama · 待配置模型/})
    enter()
    fireEvent.keyDown(input(),{key:'Enter',metaKey:true})
    expect((button(/^翻译 /) as HTMLButtonElement).disabled).toBe(true)
    expect(host.ai.complete).not.toHaveBeenCalled()
    const reopened=await openPicker()
    host.ai.providers.mockResolvedValue({providers:[profiles[0],{...profiles[1],models:['installed']}]})
    fireEvent.click(reopened.getByRole('button',{name:'刷新模型列表'}))
    await reopened.findByRole('option',{name:'installed'})
    fireEvent.click(reopened.getByRole('button',{name:'应用设置'}))
    run()
    await screen.findByText('你好')
    expect(host.ai.complete).toHaveBeenCalledWith(expect.objectContaining({provider:'ollama',model:'installed'}))
  })
  it('刷新后原档案消失时要求明确重新选择',async()=>{
    const host=await setup()
    host.ai.providers.mockResolvedValue({providers:profiles})
    const panel=await openPicker()
    expect(panel.queryByRole('radio',{checked:true})).toBeNull()
    expect((panel.getByRole('button',{name:'应用设置'}) as HTMLButtonElement).disabled).toBe(true)
  })
  it('同一档案移除旧模型时保留档案，阻止发送',async()=>{
    const host=await setup()
    host.ai.providers.mockResolvedValue({providers:[{providerID:'work',models:[]},catalog.providers[0]]})
    enter()
    run()
    await screen.findByText(/原模型已不可用/)
    expect(host.ai.complete).not.toHaveBeenCalled()
    expect(button(/work · 待配置模型/)).toBeTruthy()
  })
  it('发送前档案失效时阻止调用',async()=>{
    const host=await setup()
    enter()
    host.ai.providers.mockResolvedValueOnce({providers:[catalog.providers[0]]})
    run()
    await screen.findByText(/原模型已不可用/)
    expect(host.ai.complete).not.toHaveBeenCalled()
  })
  it('停止后不会用迟到结果覆盖新译文',async()=>{
    const host=await setup()
    let finish:(v:unknown)=>void=()=>undefined
    host.ai.complete.mockImplementationOnce(()=>new Promise(resolve=>{finish=resolve}))
    enter()
    run()
    await waitFor(()=>expect(host.ai.complete).toHaveBeenCalledTimes(1))
    fireEvent.click(button('停止'))
    expect(host.ai.cancel).toHaveBeenCalledWith(host.ai.complete.mock.calls[0][0].streamID)
    enter('Hi')
    run()
    await screen.findByText('你好')
    await act(async()=>finish({...result,text:'迟到的译文'}))
    expect(screen.queryByText('迟到的译文')).toBeNull()
  })
  it('输入法组合不触发快捷键，成功后只复制译文',async()=>{
    const host=await setup()
    enter()
    fireEvent.keyDown(input(),{key:'Enter',ctrlKey:true,isComposing:true})
    expect(host.ai.complete).not.toHaveBeenCalled()
    fireEvent.keyDown(input(),{key:'Enter',metaKey:true})
    fireEvent.click(await screen.findByRole('button',{name:'复制译文'}))
    await screen.findByText('已复制')
    expect(host.clipboard.write).toHaveBeenCalledWith('你好')
  })
  it('超长输入在本地拦截',async()=>{
    const host=await setup()
    enter('a'.repeat(32000))
    run()
    await screen.findByText(/文本过长/)
    expect(host.ai.complete).not.toHaveBeenCalled()
  })
  it('错误时不显示原始错误信息且可以手动重试',async()=>{
    const host=await setup()
    host.ai.complete.mockRejectedValueOnce(new Error('upstream private detail'))
    enter()
    run()
    await screen.findByText(/翻译失败/)
    expect(screen.queryByText(/upstream/)).toBeNull()
    fireEvent.click(button(/^重试/))
    await screen.findByText('你好')
    expect(host.ai.complete).toHaveBeenCalledTimes(2)
  })
  it('交换语言使用回执中的源语言，并可从历史恢复',async()=>{
    const host=await setup()
    enter()
    run()
    await screen.findByText('你好')
    fireEvent.click(button('互换语言'))
    expect((input() as HTMLTextAreaElement).value).toBe('你好')
    expect((screen.getByLabelText('目标语言') as HTMLSelectElement).value).toBe('en')
    fireEvent.click(button('历史记录'))
    fireEvent.click(button(/Hello 你好/))
    expect((input() as HTMLTextAreaElement).value).toBe('Hello')
    expect(host.ai.complete).toHaveBeenCalledTimes(1)
  })
  it('空目录时提供刷新且禁用翻译',async()=>{
    const host=bridge()
    host.ai.providers.mockResolvedValueOnce({providers:[]})
    render(<App host={host}/>)
    await screen.findByText(/暂无可用模型/)
    enter()
    expect((button(/^翻译 /) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(button('刷新模型列表'))
    await screen.findByRole('button',{name:'选择翻译模型'})
    expect((await openPicker()).getAllByRole('radio')).toHaveLength(3)
  })
})
