/* Configuração e funções comuns da loja de ingressos */
const CFG = {
  url: 'https://ayujesuaysfcuaylyrdf.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF5dWplc3VheXNmY3VheWx5cmRmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5MDg1MTksImV4cCI6MjExMjQ4NDUxOX0.wn2j7ezAozuXA-7nN84bvSxsCzeo6IumwRSec2WprpI',
  tz: 'America/Campo_Grande'
};
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const LS = {
  get(k, d) { try { const v = localStorage.getItem('ing_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ing_' + k, JSON.stringify(v)); } catch (e) {} }
};
async function rpc(fn, args = {}) {
  const r = await fetch(CFG.url + '/rest/v1/rpc/' + fn, {
    method: 'POST',
    headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' },
    body: JSON.stringify(args)
  });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
  if (!r.ok) throw new Error((j && j.message) || 'Erro de conexão');
  return j;
}
async function fnc(name, body, isForm) {
  const r = await fetch(CFG.url + '/functions/v1/' + name, {
    method: 'POST',
    headers: isForm ? { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key }
                    : { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' },
    body: isForm ? body : JSON.stringify(body)
  });
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error(j.erro || 'Erro de conexão');
  return j;
}
const fmt = {
  dia(iso) { if (!iso) return ''; const s = new Date(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: CFG.tz }); return s.charAt(0).toUpperCase() + s.slice(1); },
  curto(iso) { return iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', timeZone: CFG.tz }).replace('.', '') : ''; },
  hora(iso) { return iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: CFG.tz }).replace(':', 'h') : ''; },
  diaHora(iso) { return iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: CFG.tz }) : ''; },
  // para os campos de data do painel: ISO -> "aaaa-mm-ddThh:mm" no horário de MS
  input(iso) { if (!iso) return ''; return new Date(iso).toLocaleString('sv-SE', { timeZone: CFG.tz }).slice(0, 16).replace(' ', 'T'); },
  // "aaaa-mm-ddThh:mm" digitado no horário de MS -> ISO
  iso(v) { return v ? v + ':00-04:00' : ''; }
};
const tel = {
  limpa: v => String(v || '').replace(/\D/g, '').slice(0, 11),
  mostra(v) { const d = tel.limpa(v); if (d.length < 3) return d; if (d.length < 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`; if (d.length < 11) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`; return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; }
};
function lembrarPedido(id, festa) {
  const l = LS.get('pedidos', []).filter(p => p.id !== id);
  l.unshift({ id, festa, em: Date.now() }); LS.set('pedidos', l.slice(0, 30));
}
