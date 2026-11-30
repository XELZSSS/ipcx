import { reply } from '../_lib/http.js';

export const onRequestGet = ({ request }) => reply({ ip: request.headers.get('cf-connecting-ip') || '' });