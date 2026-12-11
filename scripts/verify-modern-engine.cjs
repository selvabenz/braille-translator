const path=require('node:path'),fs=require('node:fs');
(async()=>{
  const root=path.resolve('engine/generated');
  const factory=require(path.join(root,'liblouis.js'));
  const c=await factory({locateFile:name=>path.join(root,name)});
  const raw={capi:c,charSize:()=>c.ccall('lou_charSize','number',[],[]),version:()=>c.ccall('lou_version','string',[],[])};
  c.FS.mkdir('/tables');
  for(const name of fs.readdirSync(path.join(root,'tables')))if(fs.statSync(path.join(root,'tables',name)).isFile())c.FS.writeFile('/tables/'+name,fs.readFileSync(path.join(root,'tables',name)));
  c.ccall('lou_setDataPath','number',['string'],['/']);
  const lock=JSON.parse(fs.readFileSync(path.join(root,'source-lock.json'),'utf8'));
  if(raw.version()!==lock.version)throw new Error('Built engine does not match the locked release version.');
  if(raw.charSize()!==4)throw new Error('Current-engine build must use the configured 32-bit character ABI.');
  const engine=require('../public/safe-engine.js')(raw),core=require('../public/core.js');
  for(const profile of core.languages){const result=core.translate(engine,{text:profile.sample,language:profile.id});if(!result.braille.trim())throw new Error('Empty profile output: '+profile.id);}
  if(core.translate(engine,{text:'abc 123'}).braille!=='⠁⠃⠉ ⠼⠁⠃⠉')throw new Error('Engine fixture failed.');
  for(const fixture of JSON.parse(fs.readFileSync('validation/fixtures.json','utf8')).cases)if(core.translate(engine,{text:fixture.text,language:fixture.profile}).braille!==fixture.expected)throw new Error('Current engine fixture failed: '+fixture.profile+' '+fixture.category);
  fs.writeFileSync(path.join(root,'verified.json'),JSON.stringify({version:raw.version(),charSize:raw.charSize(),profiles:core.languages.length,sourceSha256:lock.sourceSha256}));
  console.log('Modern engine verified:',raw.version());
})().catch(error=>{console.error(error.stack || error.message);process.exitCode=1;});
