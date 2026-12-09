'use strict';
const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const os=require('node:os');const path=require('node:path');const {compare,auditDirectory}=require('../src/audit');
function sample(){return[{name:'demo',version:'1.2.0',dependencies:{a:'^1.0.0'},devDependencies:{b:'~2.0.0'}},{name:'demo',version:'1.2.0',lockfileVersion:3,packages:{'':{name:'demo',version:'1.2.0',dependencies:{a:'^1.0.0'},devDependencies:{b:'~2.0.0'}}}}];}
test('accepts matching package metadata and dependency specs',()=>assert.deepEqual(compare(...sample()),[]));
test('detects missing root lock entries',()=>{const [m,l]=sample();delete l.packages[''].dependencies.a;assert.ok(compare(m,l).some(x=>x.code==='missing-lock-entry'));});
test('detects dependency spec drift',()=>{const [m,l]=sample();l.packages[''].dependencies.a='^2.0.0';assert.ok(compare(m,l).some(x=>x.code==='spec-mismatch'));});
test('warns about extra root lock entries',()=>{const [m,l]=sample();l.packages[''].dependencies.unused='1.0.0';assert.ok(compare(m,l).some(x=>x.code==='extra-lock-entry'));});
test('checks dev and optional dependencies',()=>{const [m,l]=sample();m.optionalDependencies={c:'3.x'};assert.ok(compare(m,l).some(x=>x.section==='optionalDependencies'&&x.code==='missing-lock-entry'));});
test('flags unsupported lockfile versions',()=>{const [m,l]=sample();l.lockfileVersion=1;assert.ok(compare(m,l).some(x=>x.code==='unsupported-lockfile'));});
test('flags package name and version mismatches',()=>{const [m,l]=sample();l.packages[''].version='9.0.0';assert.ok(compare(m,l).some(x=>x.code==='metadata-mismatch'&&x.field==='version'));});
test('requires packages root metadata',()=>{const [m,l]=sample();delete l.packages[''];assert.ok(compare(m,l).some(x=>x.code==='missing-root-package'));});
test('reads project files from a directory',()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lock-drift-'));try{const [m,l]=sample();fs.writeFileSync(path.join(dir,'package.json'),JSON.stringify(m));fs.writeFileSync(path.join(dir,'package-lock.json'),JSON.stringify(l));assert.deepEqual(auditDirectory(dir).issues,[]);}finally{fs.rmSync(dir,{recursive:true,force:true});}});
test('rejects invalid manifest shape',()=>assert.throws(()=>compare([],{}),/package.json/));
