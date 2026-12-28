// The desktop file and the installed web app use the exact same document.
// Only the source template and an asset index are required on the server.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, extname } from 'node:path'
import {createHash} from 'node:crypto'
const dist = new URL('../../public/is4/', import.meta.url)
const read = (name,encoding='utf8') => readFileSync(new URL(name,dist),encoding)
const types={'.woff':'font/woff','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg'}
const version=Number(read('offline.js').match(/\bkitVersion=(\d+)\b/)?.[1])
const shell=read('index.html')
const tags=[...shell.matchAll(/(?:src|href)="[^"]+\.(?:js|css)(?:\?v=(\d+))?"/g)]
if(!version||!tags.length||tags.some(tag=>Number(tag[1])!==version)){
  throw Error('Update the script and stylesheet revision in index.html to match kitVersion in offline.js.')
}
const assets=[], urls=[]
function encode(name){
  const type=types[extname(name)]
  if(!type)throw Error('Unhandled asset '+name)
  let id=assets.findIndex(e=>e.file===name)
  if(id<0){
    const buf=read(name,null)
    id=assets.push({file:name,type,size:buf.length})-1
    urls.push('data:'+type+';base64,'+buf.toString('base64'))
  }
  return '@@PACK_'+id+'@@'
}
const css=name=>read(name).replace(/url\(([-\w./]+)\)/g,(_,name)=>'url('+encode(name)+')')
const licenses=['OFL.txt','Montserrat-license.txt'].map(f=>'\n<!--\n'+read(f)+'\n-->').join('')
const policy="default-src 'none'; img-src data: blob:; font-src data:; media-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'"
const template=shell
  .replace(/<script data-web-only>[\s\S]*?<\/script>\n/,'')
  .replace('<html lang="en">','<html lang="en" data-edition="offline">')
  .replace('<meta charset="utf-8">','<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="'+policy+'">')
  .replace(/<link rel="manifest" [^>]*>\n/,'')
  .replace(/<link rel="stylesheet" href="([\w.-]+\.css)(?:\?v=\d+)?">/g,(_,name)=>'<style>'+css(name)+'</style>'+(name==='style.css'?licenses:''))
  .replace(/(src|href)="(art\/[\w.-]+)"/g,(_,key,file)=>key+'="'+encode(file)+'"')
  .replace(/<script src="([\w.]+)(?:\?v=\d+)?"><\/script>/g, (_,file)=>{
    const source=read(file).replace(/'((?:art|audio)\/[\w.-]+)'/g,(_,path)=>"'"+encode(path)+"'")
    return '<script>\n'+source+'\n</script>'
  })
const parts=template.split(/@@PACK_(\d+)@@/g)
const doc=parts.map((s,i)=>i%2?urls[+s]:s).join('')
const external=doc.match(/(?:src|href)="(?!data:|#)|'(?:art|audio)\/|url\((?!data:|#)/)
if(external)throw Error('Unexpected external asset '+doc.slice(external.index,external.index+100))
const kit={version,size:Buffer.byteLength(doc),digest:createHash('sha256').update(doc).digest('hex'),parts,assets}
if(process.argv.includes('--kit')||process.argv.includes('--kit-only')){
  writeFileSync(new URL('flight-kit.json',dist),JSON.stringify(kit))
  writeFileSync(new URL('release.json',dist),JSON.stringify({version})+'\n')
  console.log('Updated flight-kit.json · v'+version+' · '+assets.length+' assets')
}
if(process.argv.includes('--kit-only'))process.exit(0)
const output=resolve(process.argv.slice(2).find(arg=>!arg.startsWith('--'))||'Into-Space-4.html')
writeFileSync(output,doc)
console.log('Wrote '+output+' ('+kit.size+' bytes, '+assets.length+' local resources)')
