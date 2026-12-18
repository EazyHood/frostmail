import {build} from 'esbuild'
import {mkdir,readFile,writeFile,copyFile,stat} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'))
await mkdir('docs',{recursive:true})
const bundle=await build({absWorkingDir:process.cwd(),entryPoints:['src/main.mjs'],bundle:true,format:'iife',
  platform:'browser',target:['chrome105','safari16','firefox109'],minify:true,
  legalComments:'inline',write:false,define:{'process.env.NODE_ENV':'"production"'}})
let html=await readFile('src/index.html','utf8')
let fonts=''
let licenses='FROSTMAIL · EAZYHOOD\n\n'
for(const [font,pkg,weight,style] of [
  ['Parcel','barlow-condensed',900,'italic'],
  ['Parcel','barlow-condensed',700,'normal'],
  ['Post','dm-sans',500,'normal'],
  ['Post','dm-sans',700,'normal'],
  ['Heavy','archivo-black',400,'normal']
]){
  const src='node_modules/@fontsource/'+pkg
  const url=src+'/files/'+pkg+'-latin-'+weight+'-'+style+'.woff2'
  const file=await readFile(url)
  fonts+='@font-face{font-family:'+font+';font-weight:'+weight+';font-style:'+style+';font-display:swap;src:url(data:font/woff2;base64,'+file.toString('base64')+') format("woff2")}\n'
  if(!licenses.includes('### '+pkg+'\n'))licenses+='### '+pkg+'\n'+await readFile(src+'/LICENSE','utf8')+'\n'
}
licenses+='### three.js\n'+await readFile('node_modules/three/LICENSE','utf8')
licenses=licenses.replace(/\r\n?/g,'\n')
const css=await readFile('src/print.css','utf8')+'\n'+await readFile('src/atlas.css','utf8')+'\n'+await readFile('src/lantern.css','utf8')+'\n'+await readFile('src/studio.css','utf8')+'\n'+await readFile('src/workshop.css','utf8')
html=html.replace('/*POSTCSS*/',()=>fonts+css).replace('/*CODE*/',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
html=html.replace('<!--CREDITS-->',()=>'<template id="copyright">'+licenses.replaceAll('http://scripts.sil.org/OFL','https://scripts.sil.org/OFL').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template>')
await writeFile('docs/index.html',html.replace(/\r\n?/g,'\n'))
await writeFile('docs/LICENSES.txt',licenses)
await writeFile('docs/.nojekyll','')
console.log('Frostmail HTML',Math.round((await stat('docs/index.html')).size/1024),'KiB')
