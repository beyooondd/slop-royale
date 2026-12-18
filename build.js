import {build} from 'esbuild'
import {mkdirSync,readFileSync as read, writeFileSync as write} from 'node:fs'
const js=(await build({entryPoints:['game.js'],bundle:true,loader:{'.jpg':'dataurl'},format:'iife',write:false,minify:true,target:'es2020'})).outputFiles[0].text
const css=(read('style.css','utf8')+read('royale.css','utf8')+read('arena-ui.css','utf8')+read('pranks.css','utf8')).replace('SCARE_ATLAS',()=> 'data:image/jpeg;base64,'+read('art/scares.jpg').toString('base64')).replace(/RUSSO-(\w+)/g,(_,s)=>'data:font/woff2;base64,'+read('art/russo-one-'+s+'-400-normal.woff2').toString('base64')).replace(/FONT-(\w+)/g,(_,s)=>'data:font/woff2;base64,'+read('art/manrope-'+s+'-wght-normal.woff2').toString('base64'))
const html=read('template.html','utf8').replace('STYLE_HERE',()=>css).replace('SCRIPT_HERE',()=>js)+'\n<!--'+read('THREE-LICENSE')+'\n'+read('RUSSO-LICENSE')+'\n'+read('MANROPE-LICENSE')+'-->'
write('Slop-Royale.html',html)
mkdirSync('public',{recursive:true})
write('public/index.html',html)
