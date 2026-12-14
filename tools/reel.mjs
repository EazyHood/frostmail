// Internal real-time engine capture. Only ever run on loopback, separate
// from the offline release. No recorder or network code in the play build.
import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(resolve(dirname(fileURLToPath(import.meta.url)),'..'))
const path=resolve('tmp/studio')
await mkdir(path,{recursive:true})
const source=await readFile('docs/index.html','utf8')
const app=await build({absWorkingDir:process.cwd(),entryPoints:['tools/film.mjs'],platform:'browser',bundle:true,format:'iife',write:false})
await writeFile(path+'/index.html',source.replace(/<script>[\s\S]*<\/script>/,()=>'<script>'+app.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>'))
