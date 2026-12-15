const fs=require('fs'),path=require('path'),cp=require('child_process');
const root=path.join(__dirname,'..','src');let failed=0;
function walk(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,item.name);if(item.isDirectory())walk(p);else if(p.endsWith('.js')){try{cp.execFileSync(process.execPath,['--check',p],{stdio:'pipe'});console.log('OK',path.relative(root,p));}catch(e){failed++;console.error('FAIL',p,e.stderr?.toString()||e.message);}}}}
walk(root);for(const f of ['server.js']){try{cp.execFileSync(process.execPath,['--check',path.join(__dirname,'..',f)],{stdio:'pipe'});console.log('OK',f);}catch(e){failed++;console.error('FAIL',f,e.stderr?.toString()||e.message);}}
if(failed)process.exit(1);console.log('Syntax validation passed.');
