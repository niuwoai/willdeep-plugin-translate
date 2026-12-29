import { build } from 'esbuild'
import { mkdir, readFile, writeFile, mkdtemp, rename, rm } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Languages } from 'lucide-react'

const read = path => readFile(path, 'utf8')
const {name,version} = JSON.parse(await read('package.json'))
const app = await build({
  entryPoints: ['src/main.tsx'], write: false, bundle: true, format: 'iife',
  target: 'es2022', minify: true, legalComments: 'inline',
  define: {'process.env.NODE_ENV': '"production"'}
})
const css = await read('src/style.css')
const page = `<!doctype html>
<html lang="zh-Hans"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="version" content="${version}"><title>Willdeep</title>
<style>${css}</style></head><body><div id="root"></div>
<script>${app.outputFiles[0].text.replaceAll(/<\/script/gi, '<\\/script')}</script></body></html>`

const target = await mkdtemp('.translate-build-')
const json = (path, value) => writeFile(target+'/'+path,JSON.stringify(value,null,2)+'\n')
for (const folder of ['ui','.codex-plugin','.willdeep-plugin/locales']) {
  await mkdir(target+'/'+folder,{recursive:true})
}
await json('.codex-plugin/plugin.json',{
  name,version,interface:{displayName:'快译'},
  description:'使用 Willdeep 已配置的 AI 供应商和模型翻译文本。'
})
await json('.willdeep-plugin/plugin.json',{
  schemaVersion:1,permissions:['ai.chat','ai.magpie','clipboard.write'],
  contributes:{
    destinations:[{id:'translate',titleKey:'translate.title',icon:'ui/languages.svg',mainPage:'translate.main',defaultPinned:true}],
    pages:[{id:'translate.main',runtime:'localWeb',entryPath:'ui/index.html'}],
    commands:[{id:'translate.open',titleKey:'translate.open',handler:{type:'navigate',destination:'translate'}}],
    menus:{commandPalette:['translate.open']}
  }
})
for (const [locale,title,open] of [['zh-Hans','快译','打开快译'],['en','Quick Translate','Open Quick Translate'],['ja','クイック翻訳','クイック翻訳を開く']]) {
  await json('.willdeep-plugin/locales/'+locale+'.json',{'translate.title':title,'translate.open':open})
}
await writeFile(target+'/ui/index.html',page)
await writeFile(target+'/ui/languages.svg',renderToStaticMarkup(createElement(Languages,{color:'#748398',size:32})))
const licenses = await Promise.all(['react','react-dom','scheduler','lucide-react'].map(async pkg=>pkg+'\n'+await read('node_modules/'+pkg+'/LICENSE')))
await writeFile(target+'/ui/licenses.txt',licenses.join('\n'))
await rm('dist',{force:true,recursive:true})
await rename(target,'dist')
console.log(name,version,Buffer.byteLength(page),'bytes')
