/* Team Muse Hub — Developed by Jisan Khan (@emonkhanjisan6), MIT License.
   Standalone local app: data saved in localStorage.
   Muse connection plug-in point: replace localHelperReply() with a real
   Muse connection call when available. */
'use strict';
const MAX_SEATS = 20;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let state = load();
function load(){
  try { return JSON.parse(localStorage.getItem('teamMuseHub')) || fresh(); }
  catch(e){ return fresh(); }
}
function fresh(){ return { members: [], tasks: [], wall: [], chat: [] }; }
function save(){ localStorage.setItem('teamMuseHub', JSON.stringify(state)); }

/* ---------- Tabs ---------- */
document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
  document.querySelectorAll('nav button').forEach(x => x.classList.toggle('active', x === b));
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.id === 'tab-' + b.dataset.tab));
});

/* ---------- Seats (20, Phone/PC) + Muse login/connect + remove ---------- */
function connectedMembers(){ return state.members.filter(m => m.connected); }
function activeMembers(){
  // Kaj prothome connected Muse der kache jabe; keu connected na thakle shob seat.
  const c = connectedMembers();
  return c.length ? c : state.members;
}
$('addMember').onclick = () => {
  const name = $('memberName').value.trim();
  const muse = $('museName').value.trim(), museId = $('museId').value.trim();
  const device = $('deviceType').value;
  if (!name) return alert('Naam dao age');
  if (!muse && !museId) return alert('Muse er naam ba Muse ID dao — login kore connect korte lagbe. Muse ID nije banano unique username (jemn: jisan-phone), official na, password lagbe na.');
  if (state.members.length >= MAX_SEATS) return alert('20 seat full hoye geche');
  if (museId && state.members.some(m => m.museId === museId && m.device === device))
    return alert('Ei Muse ID ei device e already connected ase');
  const member = { id: Date.now(), name, muse: muse || 'Muse', museId, device,
                   connected: true, connectedAt: new Date().toLocaleString() };
  state.members.push(member);
  $('memberName').value = ''; $('museName').value = ''; $('museId').value = '';
  save(); renderSeats(); renderTasks();
  postWall('🟢 ' + name + ' er Muse (' + member.muse + (museId ? ' · ' + museId : '') + ', ' + device +
    ') login kore connect hoise — ekhon se shob connected Muse er sathe connected (' +
    connectedMembers().length + ' jon connected)');
};
window.connectSeat = (memberId) => {
  const m = state.members.find(x => x.id === memberId); if (!m) return;
  if (!m.museId) {
    const id = prompt(m.name + ' er Muse ID / username dao (login). ID nije banano unique username — jemn: jisan-phone / rahim-pc. Official ID na, password lagbe na. Protteke eki ID use korba; phone hole -phone, PC hole -pc lagaba:', '');
    if (id === null) return;
    m.museId = id.trim();
  }
  m.connected = true; m.connectedAt = new Date().toLocaleString();
  save(); renderSeats(); renderTasks();
  postWall('🟢 ' + m.name + ' er Muse (' + m.device + ') login kore connect hoise — ekhon se shob connected Muse er sathe connected (' +
    connectedMembers().length + ' jon connected)');
};
window.disconnectSeat = (memberId) => {
  const m = state.members.find(x => x.id === memberId); if (!m) return;
  if (!confirm(m.name + ' er Muse (' + m.device + ') disconnect korba? Tar osomapto part porer connected Muse er kache relay hobe.')) return;
  m.connected = false;
  reassignPartsFrom(m, 'disconnect hoise');
  save(); renderSeats(); renderTasks();
  postWall('⚪ ' + m.name + ' er Muse (' + m.device + ') disconnect hoise');
};
window.removeSeat = (memberId) => {
  const m = state.members.find(x => x.id === memberId); if (!m) return;
  if (!confirm('Seat remove korba? ' + m.name + ' — ' + m.muse + ' (' + m.device + ') seat theke muche jabe. Tar osomapto part porer connected Muse er kache relay hobe.')) return;
  state.members = state.members.filter(x => x.id !== memberId);
  reassignPartsFrom(m, 'seat remove hoise');
  save(); renderSeats(); renderTasks();
  postWall('🗑️ Seat remove: ' + m.name + ' er Muse (' + m.device + ') bad deya hoise');
};
function reassignPartsFrom(gone, reason){
  // Removed/disconnected Muse er osomapto part porer active Muse ke dao (relay).
  state.tasks.forEach(task => task.parts.forEach(part => {
    if (part.status === 'done' || part.memberId !== gone.id) return;
    const next = nextActiveAfter(gone.id);
    part.history.push(gone.name + ' (' + gone.device + ') ' + reason + ' — part relay hoise');
    part.memberId = next ? next.id : null;
  }));
}
function nextActiveAfter(memberId){
  const pool = activeMembers();
  if (!pool.length) return null;
  const idx = state.members.findIndex(m => m.id === memberId);
  for (let step = 1; step <= state.members.length; step++) {
    const cand = state.members[(idx + step) % state.members.length];
    if (cand && pool.includes(cand)) return cand;
  }
  return pool[0];
}
function renderSeats(){
  const connected = connectedMembers().length;
  $('seatCount').textContent = state.members.length + ' / ' + MAX_SEATS + ' seat · 🟢 ' + connected + ' connected';
  $('connectedInfo').textContent = connected
    ? '🟢 ' + connected + ' ta Muse connected ase — ekta Muse login korlei se shob connected Muse er sathe connect hoye jabe.'
    : 'Ekhono keu connected nai — Muse naam/ID diye login kore connect koro.';
  let html = state.members.map((m, i) =>
    `<div class="seat ${m.connected ? 'connected' : ''}"><b>${i + 1}. ${esc(m.name)}</b>` +
    `<span class="muse">🤖 ${esc(m.muse)}${m.museId ? ' · ' + esc(m.museId) : ''}</span><br>` +
    `<span class="chip">${esc(m.device)}</span> ` +
    `<span class="chip ${m.connected ? 'online' : 'offline'}">${m.connected ? '🟢 Connected' : '⚪ Offline'}</span>` +
    `<div class="row seatbtns">` +
    (m.connected
      ? `<button class="ghost" onclick="disconnectSeat(${m.id})">Disconnect</button>`
      : `<button class="primary" onclick="connectSeat(${m.id})">🔐 Login / Connect</button>`) +
    `<button class="ghost danger" onclick="removeSeat(${m.id})">🗑️ Remove</button></div></div>`).join('');
  for (let i = state.members.length; i < MAX_SEATS; i++)
    html += `<div class="seat empty">Seat ${i + 1} khali</div>`;
  $('seats').innerHTML = html;
}

/* ---------- Tasks: auto-split, round-robin, relay ---------- */
function splitTask(title, body){
  // Heuristic split: lines / numbered points / sentences become parts.
  let chunks = body.split(/\n+/).map(s => s.trim()).filter(Boolean);
  if (chunks.length < 2)
    chunks = body.split(/(?<=[.!?।])\s+/).map(s => s.trim()).filter(s => s.length > 8);
  if (chunks.length < 2)
    chunks = ['Plan / research: ' + title, 'Main kaj: ' + (body || title), 'Check + final sajano: ' + title];
  return chunks.slice(0, 12);
}
$('postTask').onclick = () => {
  const title = $('taskTitle').value.trim(), body = $('taskBody').value.trim();
  if (!title) return alert('Kaj er title dao');
  if (!state.members.length) return alert('Age ontoto ekta seat nao (member add koro)');
  const pool = activeMembers();
  const parts = splitTask(title, body).map((text, i) => ({
    text, memberId: pool[i % pool.length].id, chainPos: 0,
    status: 'doing', result: '', history: []
  }));
  state.tasks.unshift({ id: Date.now(), title, body, parts, created: new Date().toLocaleString() });
  $('taskTitle').value = ''; $('taskBody').value = '';
  save(); renderTasks();
  postWall('🆕 Notun kaj: ' + title + ' (' + parts.length + ' part e vag hoise)');
};
function memberAt(task, part){
  // Assigned Muse by id (purano data te memberIdx thakle seta theke nao).
  if (part.memberId != null)
    return state.members.find(m => m.id === part.memberId) || null;
  if (!state.members.length) return null;
  return state.members[((part.memberIdx || 0) + (part.chainPos || 0)) % state.members.length];
}
window.relayPart = (taskId, partIdx) => {
  const task = state.tasks.find(t => t.id === taskId), part = task.parts[partIdx];
  const from = memberAt(task, part);
  if (!state.members.length) return alert('Age seat nao / Muse connect koro');
  part.history.push((from ? from.name + ' (' + from.device + ')' : 'Keu nai') + ' limit/problem — porer Muse ke dilo');
  part.chainPos = (part.chainPos || 0) + 1;
  const to = from ? nextActiveAfter(from.id) : activeMembers()[0];
  part.memberId = to ? to.id : null;
  save(); renderTasks();
  postWall('🔁 Relay: "' + task.title + '" part ' + (partIdx + 1) + ' ekhon ' +
    (to ? to.name + ' er Muse (' + to.device + ')' : 'karor kache nai — Muse connect koro') + ' korbe');
};
window.finishPart = (taskId, partIdx) => {
  const task = state.tasks.find(t => t.id === taskId), part = task.parts[partIdx];
  const result = prompt('Result likho (part ' + (partIdx + 1) + '):');
  if (result === null) return;
  part.result = result; part.status = 'done';
  save(); renderTasks();
  if (task.parts.every(p => p.status === 'done'))
    postWall('✅ Kaj shesh: ' + task.title + ' — final result board e ase');
};
function renderTasks(){
  $('tasks').innerHTML = state.tasks.map(task => {
    const done = task.parts.filter(p => p.status === 'done').length;
    const pct = Math.round(done / task.parts.length * 100);
    const parts = task.parts.map((p, i) => {
      const m = memberAt(task, p);
      return `<div class="part ${p.status === 'done' ? 'done' : ''}">
        <b>Part ${i + 1}:</b> ${esc(p.text)}<br>
        <span class="who">${p.status === 'done' ? '✅ Done' : m ? '🤖 ' + esc(m.name) + ' er ' + esc(m.muse) + ' (' + esc(m.device) + ')' + (m.connected ? ' 🟢 connected' : ' ⚪ offline') + ' korche' : '⚠️ Keu nai — ekta Muse login kore connect koro, relay chaple part ta tar kache jabe'}</span>
        ${p.history.length ? '<div class="dim">' + p.history.map(esc).join('<br>') + '</div>' : ''}
        ${p.result ? '<div class="result">' + esc(p.result) + '</div>' : ''}
        ${p.status !== 'done' ? `<div class="row">
          <button class="primary" onclick="finishPart(${task.id},${i})">Result diye done koro</button>
          <button class="ghost" onclick="relayPart(${task.id},${i})">Limit/problem — porer Muse ke dao</button></div>` : ''}
      </div>`;
    }).join('');
    const final = done === task.parts.length
      ? `<div class="final"><b>🎉 Final Result — ${esc(task.title)}</b>\n\n` +
        task.parts.map((p, i) => 'Part ' + (i + 1) + ': ' + p.result).join('\n\n') + '</div>' : '';
    return `<div class="task"><h3>${esc(task.title)}</h3>
      <div class="dim">${esc(task.created)} · ${done}/${task.parts.length} part done (${pct}%)</div>
      <div class="progress"><div style="width:${pct}%"></div></div>${parts}${final}</div>`;
  }).join('') || '<div class="card dim">Ekhono kono kaj nai. Upor theke prothom kaj dao.</div>';
}

/* ---------- Wall ---------- */
function postWall(text){
  state.wall.unshift({ text, time: new Date().toLocaleString() });
  save(); renderWall();
}
$('postWall').onclick = () => {
  const t = $('wallText').value.trim(); if (!t) return;
  $('wallText').value = ''; postWall(t);
};
function renderWall(){
  $('wallPosts').innerHTML = state.wall.map(p =>
    `<div class="wallpost">${esc(p.text)}<div class="dim">${esc(p.time)}</div></div>`).join('')
    || '<p class="dim">Wall khali.</p>';
}

/* ---------- Chat (local helper; Muse plug-in point) ---------- */
function localHelperReply(msg){
  // PLUG-IN POINT: ekhane asol Muse connection bosbe.
  // Ekhon eta local helper — asol Muse na, tai label diye deya ase.
  const open = state.tasks.filter(t => t.parts.some(p => p.status !== 'done')).length;
  return 'Local helper (asol Muse ekhono connect hoy nai): message paisi — "' + msg +
    '". Ekhon team e ' + state.members.length + ' seat, 🟢 ' + connectedMembers().length +
    ' Muse connected, choloman kaj ' + open +
    ' ta. Muse connect korle ekhan thekei asol Muse reply dibe.';
}
$('sendChat').onclick = () => {
  const name = $('chatName').value.trim() || 'Guest', text = $('chatText').value.trim();
  if (!text) return;
  state.chat.push({ name, text, helper: false });
  state.chat.push({ name: 'Helper', text: localHelperReply(text), helper: true });
  $('chatText').value = ''; save(); renderChat();
};
function renderChat(){
  $('chatBox').innerHTML = state.chat.map(m =>
    `<div class="chatmsg ${m.helper ? 'helper' : ''}"><b>${esc(m.name)}:</b> ${esc(m.text)}</div>`).join('')
    || '<p class="dim">Chat shuru koro.</p>';
  $('chatBox').scrollTop = $('chatBox').scrollHeight;
}

/* ---------- Init + PWA ---------- */
renderSeats(); renderTasks(); renderWall(); renderChat();
if ('serviceWorker' in navigator && location.protocol.startsWith('http'))
  navigator.serviceWorker.register('sw.js').catch(() => {});
