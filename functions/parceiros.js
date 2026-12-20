// 20/12/2026 (Marcus): link único dos parceiros (/parceiros). A pessoa escolhe no começo quem a
// indicou — Foragido, Chapolin ou CL7 — e a ficha entra no CRM no nome do recrutador escolhido,
// igual ao link individual de cada um (que continua existindo).
// A página é a mesma dos outros links (ver cachorroejoy.js); aqui ela ganha a escolha obrigatória.
import { RECRUTADORES, paginaDoLink, camposOpcionais } from './cachorroejoy.js';

const PAGINA = 'https://faca-parte-unike.unikeshop.workers.dev/';
export const OPCOES_DOS_PARCEIROS = [
  { valor: 'foragido', nome: 'Foragido' },
  { valor: 'chapolin', nome: 'Chapolin' },
  { valor: 'cl7', nome: 'CL7' },
];

const CAMPO_DO_ARROBA = '<div class="f" id="w_at">';
const CONFERENCIA_DO_ARROBA = "ok=setErr('at',at.length<3?'Coloque seu @ do TikTok.':'')&&ok;";
const ENVIO = "fetch('/api/inscricao-crm?link=parceiros'";

const ESTILO = `<style>
.quem{margin:0 0 14px}
.quem>p.t{font-size:14px;font-weight:700;color:var(--ink,#140b2e);margin:0 0 8px}
.quem .ops{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.quem label{display:flex;align-items:center;justify-content:center;min-height:46px;padding:8px;border:1.5px solid var(--line,rgba(109,40,217,.14));border-radius:14px;background:var(--glass,rgba(255,255,255,.72));font-weight:700;font-size:14px;color:var(--ink,#140b2e);cursor:pointer;text-align:center;transition:border-color .15s,background .15s}
.quem input{position:absolute;opacity:0;pointer-events:none}
.quem input:checked+label{border-color:var(--v1,#6d28d9);background:rgba(109,40,217,.10);color:var(--v1,#6d28d9)}
.quem input:focus-visible+label{outline:2px solid var(--v1,#6d28d9);outline-offset:2px}
.quem.bad label{border-color:#e11d48}
.quem .err{margin:6px 2px 0}
</style>`;

const BLOCO = `<div class="quem" id="w_quem" role="radiogroup" aria-labelledby="t_quem"><p class="t" id="t_quem">Quem te indicou?</p><div class="ops">${
  OPCOES_DOS_PARCEIROS.map((o) => `<input type="radio" name="quem" id="q_${o.valor}" value="${o.valor}"><label for="q_${o.valor}">${o.nome}</label>`).join('')
}</div><p class="err" id="e_quem"></p></div>`;

const ESCOLHIDO = "((document.querySelector('input[name=quem]:checked')||{}).value||'')";

export function paginaDosParceiros(original) {
  const html = paginaDoLink(original, 'parceiros');
  if (!html || !html.includes(CAMPO_DO_ARROBA) || !html.includes(CONFERENCIA_DO_ARROBA) || !html.includes(ENVIO)) return null;
  return html
    .replace('</head>', `${ESTILO}</head>`)
    .replace(CAMPO_DO_ARROBA, `${BLOCO}${CAMPO_DO_ARROBA}`)
    .replace(CONFERENCIA_DO_ARROBA, `${CONFERENCIA_DO_ARROBA}ok=setErr('quem',${ESCOLHIDO}?'':'Escolha quem te indicou.')&&ok;`)
    .replace(ENVIO, `fetch('/api/inscricao-crm?link=parceiros&quem='+encodeURIComponent(${ESCOLHIDO})`)
    .replace('</body>', `<script>document.querySelectorAll('input[name=quem]').forEach(function(i){i.addEventListener('change',function(){document.getElementById('w_quem').classList.remove('bad');document.getElementById('e_quem').textContent='';});});</script></body>`);
}

export async function onRequestGet() {
  try {
    if (!RECRUTADORES.parceiros) throw new Error('sem parceiros');
    const resposta = await fetch(PAGINA, { headers: { accept: 'text/html' } });
    if (!resposta.ok) throw new Error('pagina ' + resposta.status);
    const html = paginaDosParceiros(await resposta.text());
    if (!html) throw new Error('o formulario mudou');
    return new Response(camposOpcionais(html), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  } catch (erro) {
    // Sem a escolha a ficha não teria dono: aqui a página não cai para a genérica.
    console.error('parceiros:', erro && erro.message);
    return new Response('Página temporariamente indisponível. Tente de novo em alguns minutos.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
}
