import { readFileSync } from 'node:fs';
import { paginaDosParceiros } from './functions/parceiros.js';
import { camposOpcionais } from './functions/cachorroejoy.js';
import { linkDosParceiros, fichaDoEnvio } from './functions/api/inscricao-crm.js';
const html = paginaDosParceiros(readFileSync('/tmp/fp.html','utf8'));
if (!html) { console.log('FALHOU: pagina null'); process.exit(1); }
const f = camposOpcionais(html);
for (const k of ['id="w_quem"','q_cl7','Quem te indicou?',"setErr('quem'","link=parceiros&quem=",'const R={']) console.log(k, f.includes(k));
for (const q of ['foragido','chapolin','cl7','x','']) { const l = linkDosParceiros('https://x/api/inscricao-crm?link=parceiros&quem='+q); console.log(q, l && l.recrutador, l && fichaDoEnvio({at:'@teste',tel:'11999998888'}, undefined, 'id', l).history[0]); }
// sintaxe do script final
const scripts=[...f.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
for (const s of scripts) { try { new Function(s); console.log('script ok', s.length); } catch(e) { console.log('SCRIPT ERRO', e.message); } }
