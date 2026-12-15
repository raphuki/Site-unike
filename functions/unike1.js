// Link /unike1 (14/12/2026). Na página aparece só "Unike", sem foto; o recrutador de verdade de
// cada ficha está em api/inscricao-crm.js. A página e o envio estão em cachorroejoy.js.
import { responderComAPagina } from './cachorroejoy.js';

export const onRequestGet = () => responderComAPagina('unike1');
