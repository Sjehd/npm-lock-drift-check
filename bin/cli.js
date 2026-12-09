#!/usr/bin/env node
'use strict';
const path=require('node:path');const {auditDirectory}=require('../src/audit');
function main(args){const json=args.includes('--json'),target=path.resolve(args.find(x=>!x.startsWith('--'))||'.');let result;try{result=auditDirectory(target);}catch(error){const out={directory:target,issues:[{severity:'error',code:'audit-error',message:error.message}]};if(json)process.stdout.write(JSON.stringify(out,null,2)+'\n');else process.stderr.write(error.message+'\n');return 2;}const errors=result.issues.filter(x=>x.severity==='error').length,warnings=result.issues.length-errors;if(json)process.stdout.write(JSON.stringify(result,null,2)+'\n');else{for(const issue of result.issues)process.stdout.write((issue.severity==='error'?'ERROR ':'WARN ')+issue.message+'\n');process.stdout.write('Lockfile audit: '+errors+' error(s), '+warnings+' warning(s).\n');}return errors?1:0;}
if(require.main===module){try{process.exitCode=main(process.argv.slice(2));}catch(e){process.stderr.write(e.message+'\n');process.exitCode=2;}}
module.exports={main};
