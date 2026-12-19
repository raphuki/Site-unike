// GET /api/verificar-arroba?u=fulano → {"existe": true|false|null}. Usado pelo CRM (cadastro manual e
// página do recrutador) para conferir o @ antes de salvar. Ver ../_arroba.js.
import { arrobaExisteNoTikTok } from '../_arroba.js';

export async function onRequestGet({ request }) {
  const u = new URL(request.url).searchParams.get('u') || '';
  const existe = await arrobaExisteNoTikTok(u);
  return new Response(JSON.stringify({ existe }), {
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': '*' },
  });
}
