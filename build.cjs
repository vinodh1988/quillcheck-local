const fs = require('node:fs');
const read = path => fs.readFileSync('node_modules/' + path,'utf8');
fs.writeFileSync('THIRD-PARTY.txt', ['dictionary-en/license','nspell/license','is-buffer/LICENSE']
  .map(path => path + '\n\n' + read(path)).join('\n\n'));
require('esbuild').buildSync({
  entryPoints:['source.js'], bundle:true, minify:true, format:'iife',
  globalName:'QuillCheck', outfile:'quillcheck.js',
  loader:{'.aff':'text','.dic':'text'},
  footer:{js:'if(typeof module==="object" && module.exports)module.exports=QuillCheck;'}
});
