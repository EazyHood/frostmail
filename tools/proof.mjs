// Developer build only. No instrumentation or query parameters in the game.
import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(resolve(dirname(fileURLToPath(import.meta.url)),'..'))
const path=resolve('tmp/proof')
await mkdir(path,{recursive:true})
const source=await readFile('docs/index.html','utf8')
const app=await build({absWorkingDir:process.cwd(),entryPoints:['tools/scenes.mjs'],platform:'browser',bundle:true,format:'iife',write:false})
await writeFile(path+'/index.html',source.replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+app.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>'))
