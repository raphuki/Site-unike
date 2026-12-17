// 17/12/2026: um link de inscrição para cada recrutador do CRM (unike-facaparte.com.br/<nome>),
// todos pela mesma página (cachorroejoy.js). Os links com arquivo próprio (caio.js, juninho.js...)
// continuam como estão; qualquer outro endereço que não seja de recrutador segue o site normal.
import { responderComAPagina } from './cachorroejoy.js';
import { LINKS_DOS_RECRUTADORES } from './_recrutadores.js';

export const onRequestGet = (contexto) => {
  const link = String(contexto.params.link || '').toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(LINKS_DOS_RECRUTADORES, link)) return contexto.next();
  return responderComAPagina(link);
};
