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

/* ---------- Seats (20, Phone/PC) ---------- */
$('addMember').onclick = () => {
  const name = $('memberName').value.trim(), muse = $('museName').value.trim() || 'Muse';
  if (!name) return alert('Naam dao age');
  if (state.members.length >= MAX_SEATS) return alert('20 seat full hoye geche');
  state.members.push({ id: Date.now(), name, muse, device: $('deviceType').value });
  $('memberName').value = ''; $('museName').value = '';
  save(); renderSeats();
};
function renderSeats(){
  $('seatCount').textContent = state.members.length + ' / ' + MAX_SEATS + ' seat';
  let html = state.members.map((m, i) =>
    `<div class="seat"><b>${i + 1}. ${esc(m.name)}</b><span class="muse">🤖 ${esc(m.muse)}</span><br><span class="chip">${esc(m.device)}</span></div>`).join('');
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
  const parts = splitTask(title, body).map((text, i) => ({
    text, memberIdx: i % state.members.length, chainPos: 0,
    status: 'doing', result: '', history: []
  }));
  state.tasks.unshift({ id: Date.now(), title, body, parts, created: new Date().toLocaleString() });
  $('taskTitle').value = ''; $('taskBody').value = '';
  save(); renderTasks();
  postWall('🆕 Notun kaj: ' + title + ' (' + parts.length + ' part e vag hoise)');
};
function memberAt(task, part){
  // Relay chain: start at assigned member, then next, wrapping around all seats.
  const idx = (part.memberIdx + part.chainPos) % state.members.length;
  return state.members[idx];
}
window.relayPart = (taskId, partIdx) => {
  const task = state.tasks.find(t => t.id === taskId), part = task.parts[partIdx];
  const from = memberAt(task, part);
  part.history.push(from.name + ' (' + from.device + ') limit/problem — porer Muse ke dilo');
  part.chainPos++;
  const to = memberAt(task, part);
  save(); renderTasks();
  postWall('🔁 Relay: "' + task.title + '" part ' + (partIdx + 1) + ' ekhon ' + to.name + ' er Muse (' + to.device + ') korbe');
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
        <span class="who">${p.status === 'done' ? '✅ Done' : '🤖 ' + esc(m.name) + ' er ' + esc(m.muse) + ' (' + esc(m.device) + ') korche'}</span>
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
    '". Ekhon team e ' + state.members.length + ' seat, choloman kaj ' + open +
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
