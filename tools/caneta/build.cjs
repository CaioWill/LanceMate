// SPDX-License-Identifier: AGPL-3.0-only
// Usado só no laboratório. O app continua sem etapa de compilação.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dir=__dirname, load=file=>fs.readFileSync(path.join(dir,file),'utf8');
const bytes=fs.readFileSync(process.argv[2]);
if(bytes.length!==5689784||crypto.createHash('sha256').update(bytes).digest('hex')!=='43db407cee241db9ec009a0469e370c5cc68f37568352d6739f46ccf02701692') throw Error('Grape 3.0 incorreto');
const es=require('esbuild');
if(es.version!=='0.25.12')throw Error('Use esbuild 0.25.12');
const source=es.buildSync({absWorkingDir:dir,entryPoints:['worker.js'],bundle:true,write:false,format:'iife',target:'es2020',charset:'utf8'}).outputFiles[0].text;
const worker='// FineNotes © Joost, GPL-3.0-or-later, 47f9017. Adaptador LanceMate, AGPL-3.0-only.\n'+source;
fs.writeFileSync(path.join(dir,'leitor.js'),worker);
const legal=['grape/NOTICE','grape/LICENSE','finenotes/LICENSE','../../LICENSE'].map(file=>file+'\n'+load(file)).join('\n\n');
const html=load('page.html')
  .replace('LEGAL_HERE',()=>legal.replaceAll('&','&amp;').replaceAll('<','&lt;'))
  .replace('MODEL_HERE',()=>bytes.toString('base64'))
  .replace('WORKER_HERE',()=>JSON.stringify(worker).replaceAll('<','\\u003c'))
  .replace('LAB_HERE',()=>load('lab.js'));
fs.writeFileSync(process.argv[3],html);
