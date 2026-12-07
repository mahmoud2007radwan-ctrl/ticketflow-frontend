/* TicketFlow standalone frontend: hash router + in-memory sample data.
   Replace the "data" and "acts" parts with real API calls when you connect a backend. */
(function () {
'use strict';
const TF = window.TicketFlow, $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ago = h => new Date(Date.now() - h * 36e5).toISOString();
const hoursAgo = iso => (Date.now() - new Date(iso)) / 36e5;

const ST = { open: 'Open', assigned: 'Assigned', inprogress: 'In progress', resolved: 'Resolved', closed: 'Closed' };
const PR = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' };
const RL = { Admin: 'Administrator', SupportAgent: 'Support agent', User: 'User' };
const ME = { admin: 'a1', agent: 'g1', user: 'u1' };

const code = id => 'TF-' + String(id).padStart(4, '0');
const initials = n => n.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
const av = (n, sm) => `<span class="avatar${sm ? ' avatar-sm' : ''}">${initials(n)}</span>`;
const person = n => `<span class="person">${av(n, 1)}${esc(n)}</span>`;
const time = (iso, f = 'relative') => `<time datetime="${iso}" data-format="${f}">${new Date(iso).toLocaleString()}</time>`;
const badge = s => `<span class="badge status-${s}">${ST[s]}</span>`;
const prio = p => `<span class="priority priority-${p}"><span class="priority-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${PR[p]}</span>`;
const lower1 = t => t.charAt(0).toLowerCase() + t.slice(1);
const pct = (n, max) => (n * 100 / Math.max(1, max)).toFixed(1);

/* ---------------- some data ---------------- */
let users = [
  { id: 'a1', name: 'mahmoud almshayikh', email: 'mahmoud@ticketflow.local', role: 'Admin', on: true, joined: ago(2400) },
  { id: 'g1', name: 'Omar Khalil', email: 'omar@ticketflow.local', role: 'SupportAgent', on: true, joined: ago(2000) },
  { id: 'g2', name: 'Rami Saleh', email: 'rami@ticketflow.local', role: 'SupportAgent', on: true, joined: ago(1800) },
  { id: 'g3', name: 'Dana Qasem', email: 'dana@ticketflow.local', role: 'SupportAgent', on: false, joined: ago(1500) },
  { id: 'u1', name: 'Sara Nasser', email: 'sara@example.com', role: 'User', on: true, joined: ago(900) },
  { id: 'u2', name: 'Yazan Obeid', email: 'yazan@example.com', role: 'User', on: true, joined: ago(700) },
  { id: 'u3', name: 'Hala Mansour', email: 'hala@example.com', role: 'User', on: true, joined: ago(300) },
  { id: 'u4', name: 'Ali Hassan', email: 'ali@example.com', role: 'User', on: true, joined: ago(100) }
];
let cats = [
  { id: 1, name: 'Technical issue', desc: 'Something is broken or not working as expected.', on: true },
  { id: 2, name: 'Account and access', desc: 'Sign-in problems, permissions and profile changes.', on: true },
  { id: 3, name: 'Billing', desc: 'Invoices, payments and subscription questions.', on: true },
  { id: 4, name: 'Feature request', desc: 'Ideas and suggestions to improve the product.', on: true },
  { id: 5, name: 'General question', desc: '', on: true }
];
const uname = id => (users.find(u => u.id === id) || {}).name || '';
const R = (by, msg, h) => ({ by, msg, at: ago(h) });
function T(id, title, desc, cat, pr, st, by, agent, h, replies = []) {
  const hist = [{ who: by, txt: 'Created the ticket', at: ago(h) }];
  if (agent) hist.push({ who: 'a1', txt: 'Assigned the ticket to ' + uname(agent), at: ago(h - 1) });
  if (['inprogress', 'resolved', 'closed'].includes(st)) hist.push({ who: agent, txt: 'Changed the status from assigned to in progress', at: ago(h - 2) });
  if (['resolved', 'closed'].includes(st)) hist.push({ who: agent, txt: 'Changed the status from in progress to resolved', at: ago(h - 6) });
  return { id, title, desc, cat, pr, st, by, agent, at: ago(h), replies, hist: hist.reverse() };
}
let nextId = 10;
let tickets = [
  T(1, 'Cannot sign in after password reset', 'I reset my password this morning but the new one is rejected.\nI tried two browsers and the same thing happens.', 2, 'high', 'inprogress', 'u1', 'g1', 52, [R('g1', 'Thanks Sara. I can see the reset went through. Could you try again after clearing your cookies?', 50), R('u1', 'Still failing on the second browser too.', 47)]),
  T(2, 'Invoice shows the wrong VAT amount', 'The October invoice applies 16% instead of the 8% rate on my plan.', 3, 'medium', 'assigned', 'u2', 'g2', 30),
  T(3, 'Export to CSV fails on large reports', 'Exporting a report with more than 20,000 rows ends with a blank file.', 1, 'critical', 'open', 'u1', null, 5),
  T(4, 'Request: dark mode for the dashboard', 'Many of us work late. A dark theme would help.', 4, 'low', 'open', 'u3', null, 70),
  T(5, 'Dashboard is slow in the morning', 'Between 8 and 9 the dashboard takes more than 10 seconds to load.', 1, 'high', 'resolved', 'u1', 'g1', 120, [R('g1', 'We added caching for the summary query. It should be much faster now.', 100)]),
  T(6, 'How do I add a teammate?', 'I cannot find where to invite a colleague.', 5, 'low', 'closed', 'u1', 'g3', 200),
  T(7, 'Notification emails arrive twice', 'Every ticket update sends two identical emails.', 1, 'medium', 'inprogress', 'u2', 'g1', 20),
  T(8, 'Update billing address', 'Please change the billing address on my account.', 3, 'low', 'resolved', 'u3', 'g2', 90),
  T(9, 'Cannot upload attachments', 'Uploading a PNG to a ticket shows an error toast.', 1, 'critical', 'assigned', 'u1', 'g1', 8)
];
let notifs = [
  { msg: 'Omar Khalil replied to TF-0001', h: 0.5, unread: true, href: '#/tickets/1' },
  { msg: 'TF-0009 was assigned to Omar Khalil', h: 7, unread: true, href: '#/tickets/9' },
  { msg: 'New ticket TF-0003: Export to CSV fails on large reports', h: 5, unread: true, href: '#/tickets/3' },
  { msg: 'TF-0005 is now resolved', h: 99, unread: false, href: '#/tickets/5' }
];

/* ---------------- state ---------------- */
let role = sessionStorage.getItem('tf-role') || 'admin';
let signed = sessionStorage.getItem('tf-in') === '1';
let filter = { q: '', status: '', priority: '', cat: '' }, lastKey = '';
const me = () => users.find(u => u.id === ME[role]);
const canView = t => role === 'admin' || t.by === me().id || (role === 'agent' && t.agent === me().id);
const canEdit = t => role === 'admin' || (t.by === me().id && t.st === 'open');
function allowed(t) {
  if (role === 'admin') return Object.keys(ST).filter(s => s !== t.st);
  const o = [];
  if (role === 'agent' && t.agent === me().id) {
    if (t.st === 'assigned') o.push('inprogress');
    if (t.st === 'inprogress') o.push('resolved');
    if (t.st === 'resolved') o.push('inprogress', 'closed');
  }
  if (t.by === me().id && t.st === 'resolved') o.push('closed');
  return o;
}
const label = (t, s) => (t.st === 'assigned' && s === 'inprogress' && role === 'agent') ? 'Accept and start'
  : (t.st === 'resolved' && s === 'inprogress') ? 'Reopen' : s === 'resolved' ? 'Mark as resolved'
  : s === 'closed' ? 'Close ticket' : 'Set to ' + ST[s].toLowerCase();

/* ---------------- shared markup ---------------- */
const head = (title, sub, actions) => `<div class="page-header"><div><h1>${title}</h1>${sub ? `<p class="page-sub">${sub}</p>` : ''}</div>${actions ? `<div class="page-actions">${actions}</div>` : ''}</div>`;
const field = (lbl, input, extra = '') => `<div class="field"><label>${lbl}</label>${input}${extra}<span class="field-error"></span></div>`;
const empty = (icon, h, p, btn = '') => `<div class="empty"><span class="empty-icon"><i class="bi ${icon}"></i></span><h2>${h}</h2><p>${p}</p>${btn}</div>`;
const statusPage = (c, h, p) => `<div class="status-page"><span class="status-code">${c}</span><h1>${h}</h1><p>${p}</p><div class="status-actions"><a class="btn btn-primary" href="#/dashboard">Back to dashboard</a></div></div>`;
const confirmAttrs = (title, msg, lbl, tone = 'danger') => `data-confirm="${esc(msg)}" data-confirm-title="${esc(title)}" data-confirm-label="${esc(lbl)}" data-confirm-tone="${tone}"`;

/* ---------------- views ---------------- */
function loginView() {
  return `<div class="auth-head"><h1>Sign in</h1><p>Use your TicketFlow account to continue.</p></div>
  <form data-act="login" novalidate>
    ${field('Email', '<input class="input" type="email" required data-label="Email" value="sara@example.com" />')}
    ${field('Password', '<input class="input" type="password" required data-label="Password" value="Password1" />')}
    <label class="check"><input type="checkbox" /><span>Keep me signed in</span></label>
    <button type="submit" class="btn btn-primary btn-block btn-lg">Sign in</button>
  </form>
  <p class="auth-switch">New to TicketFlow? <a href="#/register">Create an account</a></p>
  <p class="auth-switch hint">Preview as: ${['admin', 'agent', 'user'].map(r => `<a href="#/dashboard" data-role="${r}">${r}</a>`).join(' · ')}</p>`;
}
function registerView() {
  return `<div class="auth-head"><h1>Create your account</h1><p>Submit tickets and follow their progress in one place.</p></div>
  <form data-act="register" novalidate>
    ${field('Full name', '<input class="input" required minlength="2" data-label="Full name" />')}
    ${field('Email', '<input class="input" type="email" required data-label="Email" />')}
    ${field('Password', '<input id="rp" class="input" type="password" required minlength="8" data-label="Password" />', '<span class="hint">At least 8 characters, with an uppercase letter, a lowercase letter and a number.</span>')}
    ${field('Confirm password', '<input class="input" type="password" required data-match="#rp" data-label="Confirm password" />')}
    <button type="submit" class="btn btn-primary btn-block btn-lg">Create account</button>
  </form>
  <p class="auth-switch">Already have an account? <a href="#/login">Sign in</a></p>`;
}

function dashboardView() {
  const vis = tickets.filter(t => role === 'admin' || (role === 'agent' ? t.agent === me().id : t.by === me().id));
  const n = (...s) => vis.filter(t => s.includes(t.st)).length;
  const active = vis.filter(t => !['resolved', 'closed'].includes(t.st));
  const stats = role === 'admin' ? [['Total tickets', vis.length, users.length + ' accounts'], ['Unassigned', active.filter(t => !t.agent).length, 'Waiting for an agent'], ['In progress', n('inprogress'), 'Being worked on'], ['Resolved', n('resolved', 'closed'), 'Resolved or closed'], ['Critical', active.filter(t => t.pr === 'critical').length, 'Active, highest priority']]
    : role === 'agent' ? [['Assigned to me', vis.length, 'All time'], ['Waiting for you', n('assigned'), 'Accept to start work'], ['In progress', n('inprogress'), 'Being worked on'], ['Resolved', n('resolved', 'closed'), 'Resolved or closed']]
    : [['My tickets', vis.length, 'All time'], ['Waiting', n('open', 'assigned'), 'Not started yet'], ['In progress', n('inprogress'), 'Support is on it'], ['Resolved', n('resolved', 'closed'), 'Resolved or closed']];
  const days = [6, 5, 4, 3, 2, 1, 0].map(d => ({ l: new Date(Date.now() - d * 864e5).toLocaleDateString(undefined, { weekday: 'short' }), c: vis.filter(t => Math.floor(hoursAgo(t.at) / 24) === d).length }));
  const dMax = Math.max(1, ...days.map(d => d.c));
  const pr = ['critical', 'high', 'medium', 'low'].map(p => [p, active.filter(t => t.pr === p).length]);
  const pMax = Math.max(1, ...pr.map(p => p[1]));
  const catRows = cats.map(c => [c.name, vis.filter(t => t.cat === c.id).length]).filter(r => r[1]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const cMax = Math.max(1, ...catRows.map(r => r[1]));
  const recent = [...vis].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 6);
  const listHref = role === 'admin' ? '#/tickets' : role === 'agent' ? '#/tickets/assigned' : '#/tickets/mine';
  return head(`Welcome back, ${esc(me().name.split(' ')[0])}`, role === 'admin' ? 'Here is what is happening across all tickets.' : role === 'agent' ? 'Here is the work assigned to you.' : 'Here is where your requests stand.',
    `<a class="btn btn-secondary" href="${listHref}"><i class="bi bi-inboxes"></i>${role === 'admin' ? 'All tickets' : role === 'agent' ? 'Assigned tickets' : 'My tickets'}</a>${role !== 'agent' ? '<a class="btn btn-primary" href="#/tickets/new"><i class="bi bi-plus-lg"></i>New ticket</a>' : ''}`) + `
  <section class="stats">${stats.map(s => `<div class="stat"><span class="stat-label">${s[0]}</span><span class="stat-value" data-count="${s[1]}">${s[1]}</span><span class="stat-hint">${s[2]}</span></div>`).join('')}</section>
  <div class="dash-grid"><div class="stack">
    <section class="card" data-chart><div class="card-header"><h2>Status</h2><span class="card-meta">${vis.length} tickets</span></div><div class="card-body">
      <div class="segbar">${Object.keys(ST).filter(s => n(s)).map(s => `<span class="segbar-part status-${s}" style="--w:${pct(n(s), vis.length)}%" title="${ST[s]}: ${n(s)}"></span>`).join('')}</div>
      <ul class="legend">${Object.keys(ST).map(s => `<li><span class="legend-dot status-${s}"></span><span class="legend-label">${ST[s]}</span><span class="legend-value">${n(s)}</span></li>`).join('')}</ul></div></section>
    <section class="card" data-chart><div class="card-header"><h2>Created in the last 7 days</h2></div><div class="card-body"><div class="columns">${days.map(d => `<div class="column"><span class="column-value">${d.c}</span><span class="column-bar"><span class="column-fill" style="--h:${pct(d.c, dMax)}%"></span></span><span class="column-label">${d.l}</span></div>`).join('')}</div></div></section>
    <section class="card"><div class="card-header"><h2>Recent tickets</h2><a class="link" href="${listHref}">View all</a></div><div class="table-wrap"><table class="table table-clickable"><thead><tr><th>Ticket</th><th>Priority</th><th>Status</th><th>Created</th></tr></thead><tbody>${recent.map(t => `<tr data-row-href="#/tickets/${t.id}"><td class="cell-title"><span class="ticket-code">${code(t.id)}</span><a class="row-link" href="#/tickets/${t.id}">${esc(t.title)}</a></td><td>${prio(t.pr)}</td><td>${badge(t.st)}</td><td class="text-2 nowrap">${time(t.at)}</td></tr>`).join('')}</tbody></table></div></section>
  </div><div class="stack">
    <section class="card" data-chart><div class="card-header"><h2>Needs attention</h2><span class="card-meta">By priority</span></div><div class="card-body"><ul class="bars">${pr.map(p => `<li><span class="bars-label">${PR[p[0]]}</span><span class="bars-track"><span class="bars-fill tone-${p[0]}" style="--w:${pct(p[1], pMax)}%"></span></span><span class="bars-value">${p[1]}</span></li>`).join('')}</ul><p class="hint">Counts tickets that are not resolved or closed.</p></div></section>
    <section class="card" data-chart><div class="card-header"><h2>Top categories</h2></div><div class="card-body">${catRows.length ? `<ul class="bars">${catRows.map(r => `<li><span class="bars-label">${esc(r[0])}</span><span class="bars-track"><span class="bars-fill bars-neutral" style="--w:${pct(r[1], cMax)}%"></span></span><span class="bars-value">${r[1]}</span></li>`).join('')}</ul>` : '<p class="muted">Nothing yet.</p>'}</div></section>
  </div></div>`;
}

function scopeTickets(scope) {
  let rows = tickets.filter(t => scope === 'all' ? true : scope === 'mine' ? t.by === me().id : t.agent === me().id);
  const q = filter.q.trim().toLowerCase();
  return rows.filter(t => (!q || (t.title + ' ' + code(t.id) + ' ' + uname(t.by)).toLowerCase().includes(q)) && (!filter.status || t.st === filter.status) && (!filter.priority || t.pr === filter.priority) && (!filter.cat || String(t.cat) === filter.cat)).sort((a, b) => new Date(b.at) - new Date(a.at));
}
function tableView(scope) {
  const rows = scopeTickets(scope), has = filter.q || filter.status || filter.priority || filter.cat;
  if (!rows.length) return has ? empty('bi-funnel', 'No tickets match these filters', 'Try a different search term or clear the filters.')
    : scope === 'assigned' ? empty('bi-inbox', 'Nothing assigned to you', 'When an administrator assigns a ticket to you, it will show up here.')
    : scope === 'mine' ? empty('bi-inbox', 'You have not created a ticket yet', 'Describe your problem and a support agent will pick it up.', '<a class="btn btn-primary" href="#/tickets/new"><i class="bi bi-plus-lg"></i>New ticket</a>')
    : empty('bi-inbox', 'No tickets yet', 'New tickets will appear here as soon as users submit them.');
  return `<div class="card"><div class="table-wrap"><table class="table table-clickable"><thead><tr><th>Ticket</th><th>Category</th>${scope !== 'mine' ? '<th>Requester</th>' : ''}<th>Priority</th><th>Status</th>${scope !== 'assigned' ? '<th>Assigned to</th>' : ''}<th>Created</th></tr></thead><tbody>${rows.map(t => `<tr data-row-href="#/tickets/${t.id}"><td class="cell-title"><span class="ticket-code">${code(t.id)}</span><a class="row-link" href="#/tickets/${t.id}">${esc(t.title)}</a></td><td class="text-2">${esc(cats.find(c => c.id === t.cat).name)}</td>${scope !== 'mine' ? `<td>${person(uname(t.by))}</td>` : ''}<td>${prio(t.pr)}</td><td>${badge(t.st)}</td>${scope !== 'assigned' ? `<td>${t.agent ? person(uname(t.agent)) : '<span class="text-3">Unassigned</span>'}</td>` : ''}<td class="text-2 nowrap">${time(t.at)}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function listView(scope) {
  const H = { all: ['All tickets', 'Every ticket in the system. Assign, review and follow up.'], mine: ['My tickets', 'Requests you have submitted and where they stand.'], assigned: ['Assigned tickets', 'Tickets assigned to you. Accept them and keep requesters updated.'] }[scope];
  const sel = (f, ph, opts) => `<select class="select" data-f="${f}" aria-label="${ph}"><option value="">${ph}</option>${opts.map(o => `<option value="${o[0]}"${String(filter[f]) === String(o[0]) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>`;
  return head(H[0], H[1], scope !== 'assigned' ? '<a class="btn btn-primary" href="#/tickets/new"><i class="bi bi-plus-lg"></i>New ticket</a>' : '') + `
  <form class="toolbar" onsubmit="return false"><div class="search"><i class="bi bi-search"></i><input type="search" class="input" data-f="q" value="${esc(filter.q)}" placeholder="Search by title, ID or requester" aria-label="Search tickets" autocomplete="off" /></div>
  ${sel('status', 'All statuses', Object.entries(ST))}${sel('priority', 'All priorities', Object.entries(PR))}${sel('cat', 'All categories', cats.map(c => [c.id, esc(c.name)]))}</form>
  <div id="tbl">${tableView(scope)}</div>`;
}

function formView(t) {
  const e = !!t, v = t || { title: '', desc: '', cat: '', pr: 'medium' };
  return head(e ? `Edit ticket <span class="ticket-code ticket-code-lg">${code(t.id)}</span>` : 'New ticket', e ? 'Changes are recorded in the ticket history.' : 'Tell us what is wrong. A support agent will pick it up and reply here.') + `
  <div class="form-narrow"><form data-act="saveTicket" novalidate><input type="hidden" name="id" value="${e ? t.id : ''}" /><div class="card"><div class="card-body stack">
    ${field('Title', `<input class="input" name="title" required minlength="5" maxlength="150" data-label="Title" value="${esc(v.title)}" placeholder="Summarize the problem in one line" />`)}
    <div class="field-row">${field('Category', `<select class="select" name="cat" required data-label="Category"><option value="">Select a category</option>${cats.filter(c => c.on || c.id === v.cat).map(c => `<option value="${c.id}"${c.id === v.cat ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`)}
    <div class="field"><span class="label">Priority</span><div class="segmented" role="radiogroup">${Object.entries(PR).map(([k, n]) => `<label class="seg"><input type="radio" name="pr" value="${k}"${k === v.pr ? ' checked' : ''} /><span>${n}</span></label>`).join('')}</div></div></div>
    ${field('Description', `<textarea class="textarea" name="desc" rows="8" required minlength="10" maxlength="4000" data-label="Description" placeholder="What happened, what you expected, and any steps to reproduce it.">${esc(v.desc)}</textarea>`)}
  </div><div class="card-footer card-footer-split"><a class="btn btn-ghost" href="${e ? '#/tickets/' + t.id : '#/tickets/mine'}">Cancel</a><button type="submit" class="btn btn-primary">${e ? 'Save changes' : 'Create ticket'}</button></div></div></form></div>`;
}

function detailsView(t) {
  const back = role === 'admin' ? ['#/tickets', 'All tickets'] : role === 'agent' ? ['#/tickets/assigned', 'Assigned tickets'] : ['#/tickets/mine', 'My tickets'];
  const acts = allowed(t), agents = users.filter(u => u.role === 'SupportAgent' && (u.on || u.id === t.agent));
  return `<div class="page-header page-header-top"><div class="page-header-main"><a class="back-link" href="${back[0]}"><i class="bi bi-arrow-left"></i>${back[1]}</a>
    <div class="title-row"><span class="ticket-code ticket-code-lg">${code(t.id)}</span><h1>${esc(t.title)}</h1></div>
    <div class="meta-row">${badge(t.st)}${prio(t.pr)}<span class="meta-text">${esc(cats.find(c => c.id === t.cat).name)}</span></div></div>
    <div class="page-actions">${canEdit(t) ? `<a class="btn btn-secondary" href="#/tickets/${t.id}/edit"><i class="bi bi-pencil"></i>Edit</a><form data-act="delTicket" ${confirmAttrs('Delete ' + code(t.id) + '?', 'This permanently deletes the ticket, its replies and its history. You cannot undo this.', 'Delete ticket')}><input type="hidden" name="id" value="${t.id}" /><button type="submit" class="btn btn-danger-ghost"><i class="bi bi-trash3"></i>Delete</button></form>` : ''}</div></div>
  <div class="details-grid"><div class="stack">
    <section class="card"><div class="card-body"><div class="prose">${esc(t.desc)}</div></div></section>
    <section class="card"><div class="card-header"><h2>Conversation</h2><span class="card-meta">${t.replies.length} repl${t.replies.length === 1 ? 'y' : 'ies'}</span></div>
      ${t.replies.length ? `<ol class="thread">${t.replies.map(r => `<li class="message">${av(uname(r.by))}<div class="message-body"><div class="message-head"><strong>${esc(uname(r.by))}</strong><span class="tag${r.by === t.by ? '' : ' tag-accent'}">${r.by === t.by ? 'Requester' : 'Support'}</span><span class="message-time">${time(r.at)}</span></div><div class="prose">${esc(r.msg)}</div></div></li>`).join('')}</ol>` : '<div class="card-body"><p class="muted">No replies yet.</p></div>'}
      ${t.st !== 'closed' ? `<form data-act="reply" class="reply-form" novalidate><input type="hidden" name="id" value="${t.id}" /><div class="field"><label class="sr-only">Your reply</label><textarea class="textarea" name="msg" rows="4" required minlength="2" maxlength="4000" placeholder="Write a reply" data-label="Reply"></textarea><span class="field-error"></span></div><div class="reply-actions"><button type="submit" class="btn btn-primary"><i class="bi bi-send"></i>Send reply</button></div></form>` : '<div class="card-footer"><p class="muted">This ticket is closed, so new replies are turned off.</p></div>'}
    </section></div>
  <aside class="stack">
    ${acts.length ? `<section class="card"><div class="card-header"><h2>Update status</h2></div><div class="card-body stack-sm">${acts.map(s => `<form data-act="status"><input type="hidden" name="id" value="${t.id}" /><input type="hidden" name="s" value="${s}" /><button type="submit" class="btn ${['resolved', 'inprogress'].includes(s) ? 'btn-primary' : 'btn-secondary'} btn-block">${label(t, s)}</button></form>`).join('')}</div></section>` : ''}
    <section class="card"><div class="card-header"><h2>Details</h2></div><dl class="kv">
      <div><dt>Requester</dt><dd>${person(uname(t.by))}${role !== 'user' ? `<span class="kv-sub">${esc(users.find(u => u.id === t.by).email)}</span>` : ''}</dd></div>
      <div><dt>Assigned to</dt><dd>${t.agent ? person(uname(t.agent)) : '<span class="text-3">Not assigned yet</span>'}</dd></div>
      <div><dt>Created</dt><dd>${time(t.at, 'datetime')}</dd></div></dl></section>
    ${role === 'admin' && t.st !== 'closed' ? `<section class="card"><div class="card-header"><h2>Assignment</h2></div><form data-act="assign"><input type="hidden" name="id" value="${t.id}" /><div class="card-body stack-sm"><select class="select" name="agent" aria-label="Support agent"><option value="">Unassigned</option>${agents.map(a => `<option value="${a.id}"${a.id === t.agent ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select><button type="submit" class="btn btn-secondary btn-block">Save assignment</button></div></form></section>` : ''}
    <section class="card"><div class="card-header"><h2>History</h2></div><ol class="timeline">${t.hist.map(h => `<li><p><strong>${esc(uname(h.who))}</strong> ${esc(lower1(h.txt))}</p><span class="timeline-time">${time(h.at)}</span></li>`).join('')}</ol></section>
  </aside></div>`;
}

const activeBadge = on => on ? '<span class="badge status-resolved">Active</span>' : '<span class="badge status-closed">Deactivated</span>';
const toggleForm = (u, ret) => `<form data-act="toggleUser" ${confirmAttrs(u.on ? 'Deactivate this account?' : 'Activate this account?', u.on ? `${u.name} will no longer be able to sign in. Their tickets and history stay as they are.` : `${u.name} will be able to sign in again.`, u.on ? 'Deactivate' : 'Activate', u.on ? 'danger' : 'primary')}><input type="hidden" name="id" value="${u.id}" /><button type="submit" class="btn btn-ghost btn-sm">${u.on ? 'Deactivate' : 'Activate'}</button></form>`;
const who = u => `<span class="person person-stacked">${av(u.name)}<span><span class="person-name">${esc(u.name)}</span><span class="person-sub">${esc(u.email)}</span></span></span>`;

function usersView() {
  return head('Users', 'Everyone with access to TicketFlow. Deactivate an account to block sign-in without losing its history.', '<a class="btn btn-secondary" href="#/agents"><i class="bi bi-headset"></i>Support agents</a>') + `
  <div class="toolbar"><div class="search"><i class="bi bi-search"></i><input type="search" class="input" data-rowfilter="#tbl-users" placeholder="Search by name or email" aria-label="Search users" /></div></div>
  <div class="card"><div class="table-wrap"><table class="table" id="tbl-users"><thead><tr><th>User</th><th>Role</th><th>Tickets</th><th>Status</th><th>Joined</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>${users.map(u => `<tr><td>${who(u)}</td><td><span class="tag">${RL[u.role]}</span></td><td class="text-2">${tickets.filter(t => u.role === 'SupportAgent' ? t.agent === u.id : t.by === u.id).length}</td><td>${activeBadge(u.on)}</td><td class="text-2 nowrap">${time(u.joined, 'date')}</td><td class="cell-actions">${u.id === me().id ? '<span class="text-3">You</span>' : toggleForm(u)}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function agentsView() {
  const ag = users.filter(u => u.role === 'SupportAgent');
  return head('Support agents', 'Agents work on the tickets you assign to them.') + `<div class="split-grid">
  <section class="card"><div class="card-header"><h2>Team</h2><span class="card-meta">${ag.length} agents</span></div><div class="table-wrap"><table class="table"><thead><tr><th>Agent</th><th>Active tickets</th><th>Resolved</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>${ag.map(u => `<tr><td>${who(u)}</td><td class="text-2">${tickets.filter(t => t.agent === u.id && ['assigned', 'inprogress'].includes(t.st)).length}</td><td class="text-2">${tickets.filter(t => t.agent === u.id && ['resolved', 'closed'].includes(t.st)).length}</td><td>${activeBadge(u.on)}</td><td class="cell-actions">${toggleForm(u)}</td></tr>`).join('')}</tbody></table></div></section>
  <section class="card"><div class="card-header"><h2>Add a support agent</h2></div><form data-act="addAgent" novalidate><div class="card-body stack">
    ${field('Full name', '<input class="input" name="name" required minlength="2" data-label="Full name" autocomplete="off" />')}
    ${field('Email', '<input class="input" name="email" type="email" required data-label="Email" autocomplete="off" />')}
    ${field('Temporary password', '<input class="input" name="pw" type="password" required minlength="8" data-label="Temporary password" autocomplete="new-password" />', '<span class="hint">Share it with the agent. They can change it in Profile settings.</span>')}
  </div><div class="card-footer"><button type="submit" class="btn btn-primary">Create agent</button></div></form></section></div>`;
}
function categoriesView(editId) {
  const ed = cats.find(c => c.id === +editId), f = ed || { id: '', name: '', desc: '', on: true };
  return head('Categories', 'Group tickets so they reach the right people. Deactivate a category to hide it from new tickets.') + `<div class="split-grid">
  <section class="card"><div class="card-header"><h2>All categories</h2><span class="card-meta">${cats.length} total</span></div><div class="table-wrap"><table class="table"><thead><tr><th>Category</th><th>Tickets</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>${cats.map(c => { const n = tickets.filter(t => t.cat === c.id).length; return `<tr class="${ed && ed.id === c.id ? 'is-selected' : ''}"><td><span class="person-name">${esc(c.name)}</span>${c.desc ? `<span class="person-sub">${esc(c.desc)}</span>` : ''}</td><td class="text-2">${n}</td><td>${c.on ? '<span class="badge status-resolved">Active</span>' : '<span class="badge status-closed">Inactive</span>'}</td><td class="cell-actions"><a class="btn btn-ghost btn-sm" href="#/categories/edit/${c.id}">Edit</a><form data-act="delCat" ${confirmAttrs('Delete this category?', n ? `This category is used by ${n} ticket(s) and cannot be deleted. Deactivate it instead.` : `${c.name} will be removed.`, 'Delete')}><input type="hidden" name="id" value="${c.id}" /><button type="submit" class="btn btn-ghost btn-sm text-danger">Delete</button></form></td></tr>`; }).join('')}</tbody></table></div></section>
  <section class="card"><div class="card-header"><h2>${ed ? 'Edit category' : 'Add a category'}</h2>${ed ? '<a class="link" href="#/categories">Cancel</a>' : ''}</div><form data-act="saveCat" novalidate><input type="hidden" name="id" value="${f.id}" /><div class="card-body stack">
    ${field('Name', `<input class="input" name="name" required minlength="2" maxlength="60" data-label="Name" value="${esc(f.name)}" autocomplete="off" />`)}
    ${field('Description', `<textarea class="textarea" name="desc" rows="3" maxlength="250">${esc(f.desc)}</textarea>`)}
    <label class="check"><input type="checkbox" name="on"${f.on ? ' checked' : ''} /><span>Available for new tickets</span></label>
  </div><div class="card-footer"><button type="submit" class="btn btn-primary">${ed ? 'Save changes' : 'Add category'}</button></div></form></section></div>`;
}
function profileView() {
  const u = me();
  return head('Profile settings', 'Manage your personal details and password.') + `<div class="settings-grid">
  <section class="card"><div class="card-header"><h2>Personal details</h2></div><form data-act="profile" novalidate><div class="card-body stack">
    ${field('Full name', `<input class="input" name="name" required minlength="2" data-label="Full name" value="${esc(u.name)}" />`)}
    <div class="field"><label>Email</label><input class="input" value="${esc(u.email)}" disabled /><span class="hint">Your email is your sign-in name and cannot be changed here.</span></div>
    ${field('Phone number', '<input class="input" type="tel" data-label="Phone number" />')}
  </div><div class="card-footer"><button type="submit" class="btn btn-primary">Save changes</button></div></form></section>
  <div class="stack"><section class="card"><div class="card-header"><h2>Account</h2></div><dl class="kv"><div><dt>Role</dt><dd>${RL[u.role]}</dd></div><div><dt>Member since</dt><dd>${time(u.joined, 'date')}</dd></div></dl></section>
  <section class="card"><div class="card-header"><h2>Change password</h2></div><form data-act="password" novalidate><div class="card-body stack">
    ${field('Current password', '<input class="input" type="password" required data-label="Current password" />')}
    ${field('New password', '<input id="np" class="input" type="password" required minlength="8" data-label="New password" />')}
    ${field('Confirm new password', '<input class="input" type="password" required data-match="#np" data-label="Confirm new password" />')}
  </div><div class="card-footer"><button type="submit" class="btn btn-secondary">Update password</button></div></form></section></div></div>`;
}

/* ---------------- actions (swap these for API calls) ---------------- */
const log = (t, txt) => t.hist.unshift({ who: me().id, txt, at: new Date().toISOString() });
const byId = id => tickets.find(t => t.id === +id);
const acts = {
  login() { signed = true; sessionStorage.setItem('tf-in', '1'); go('#/dashboard'); },
  register(f) { signed = true; role = 'user'; sessionStorage.setItem('tf-in', '1'); sessionStorage.setItem('tf-role', role); TF.toast('Your account is ready. Welcome to TicketFlow.', 'success'); go('#/dashboard'); },
  saveTicket(f) {
    const d = { title: f.get('title').trim(), desc: f.get('desc').trim(), cat: +f.get('cat'), pr: f.get('pr') };
    if (f.get('id')) { const t = byId(f.get('id')); Object.assign(t, d); log(t, 'Updated the ticket details'); TF.toast('Ticket updated.', 'success'); go('#/tickets/' + t.id); }
    else { const t = T(nextId++, d.title, d.desc, d.cat, d.pr, 'open', me().id, null, 0); tickets.unshift(t); TF.toast('Ticket created. We will keep you updated.', 'success'); go('#/tickets/' + t.id); }
  },
  delTicket(f) { tickets = tickets.filter(t => t.id !== +f.get('id')); TF.toast('Ticket deleted.', 'success'); go(role === 'admin' ? '#/tickets' : '#/tickets/mine'); },
  reply(f) { const t = byId(f.get('id')); t.replies.push({ by: me().id, msg: f.get('msg').trim(), at: new Date().toISOString() }); TF.toast('Reply sent.', 'success'); render(); },
  status(f) { const t = byId(f.get('id')), s = f.get('s'); if (['assigned', 'inprogress'].includes(s) && !t.agent) return TF.toast('Assign an agent before moving the ticket to this status.', 'error'); log(t, `Changed the status from ${ST[t.st].toLowerCase()} to ${ST[s].toLowerCase()}`); t.st = s; TF.toast('Status updated.', 'success'); render(); },
  assign(f) { const t = byId(f.get('id')), a = f.get('agent'); if ((a || null) === t.agent) return TF.toast('Nothing to change.', 'error'); t.agent = a || null; if (a) { if (['open', 'inprogress'].includes(t.st)) t.st = 'assigned'; log(t, 'Assigned the ticket to ' + uname(a)); } else { if (['assigned', 'inprogress'].includes(t.st)) t.st = 'open'; log(t, 'Removed the assigned agent'); } TF.toast(a ? 'Ticket assigned.' : 'Agent removed.', 'success'); render(); },
  toggleUser(f) { const u = users.find(x => x.id === f.get('id')); u.on = !u.on; TF.toast(u.on ? 'Account activated.' : 'Account deactivated.', 'success'); render(); },
  addAgent(f) { const email = f.get('email').trim(); if (users.some(u => u.email === email)) return TF.toast('An account with this email address already exists.', 'error'); users.push({ id: 'g' + (users.length + 1), name: f.get('name').trim(), email, role: 'SupportAgent', on: true, joined: new Date().toISOString() }); TF.toast(`${f.get('name').trim()} can now sign in as a support agent.`, 'success'); render(); },
  saveCat(f) { const name = f.get('name').trim(), id = +f.get('id'); if (cats.some(c => c.name.toLowerCase() === name.toLowerCase() && c.id !== id)) return TF.toast('A category with this name already exists.', 'error'); const d = { name, desc: f.get('desc').trim(), on: f.has('on') }; if (id) Object.assign(cats.find(c => c.id === id), d); else cats.push({ id: Math.max(...cats.map(c => c.id)) + 1, ...d }); TF.toast(id ? 'Category updated.' : 'Category created.', 'success'); go('#/categories'); render(); },
  delCat(f) { const id = +f.get('id'); if (tickets.some(t => t.cat === id)) return TF.toast('That category is used by tickets. Deactivate it instead.', 'error'); cats = cats.filter(c => c.id !== id); TF.toast('Category deleted.', 'success'); render(); },
  profile(f) { me().name = f.get('name').trim(); TF.toast('Profile updated.', 'success'); render(); },
  password() { TF.toast('Password changed.', 'success'); render(); }
};

/* ---------------- shell and router ---------------- */
function go(h) { if (location.hash === h) render(); else location.hash = h; }
function nav() {
  const L = (h, i, t, on) => `<a class="nav-link${on ? ' is-active' : ''}" href="${h}" title="${t}"><i class="bi ${i}"></i><span>${t}</span></a>`, h = location.hash;
  let s = L('#/dashboard', 'bi-grid-1x2', 'Dashboard', h.startsWith('#/dashboard'));
  if (role === 'admin') s += L('#/tickets', 'bi-inboxes', 'All tickets', h === '#/tickets');
  if (role === 'agent') s += L('#/tickets/assigned', 'bi-person-workspace', 'Assigned tickets', h.startsWith('#/tickets/assigned'));
  else s += L('#/tickets/mine', 'bi-ticket-detailed', 'My tickets', h.startsWith('#/tickets/mine')) + L('#/tickets/new', 'bi-plus-square', 'New ticket', h.startsWith('#/tickets/new'));
  if (role === 'admin') s += '<p class="nav-group">Administration</p>' + L('#/users', 'bi-people', 'Users', h.startsWith('#/users')) + L('#/agents', 'bi-headset', 'Support agents', h.startsWith('#/agents')) + L('#/categories', 'bi-tags', 'Categories', h.startsWith('#/categories'));
  $('#nav').innerHTML = s;
  const u = me();
  $('#side-foot').innerHTML = `<a class="nav-link${h.startsWith('#/profile') ? ' is-active' : ''}" href="#/profile" title="Profile settings"><i class="bi bi-gear"></i><span>Profile settings</span></a><div class="user-chip">${av(u.name)}<span class="user-chip-text"><span class="user-chip-name">${esc(u.name)}</span><span class="user-chip-role">${RL[u.role]}</span></span></div>`;
  $('#top-avatar').textContent = initials(u.name);
  $('#user-menu').innerHTML = `<div class="menu-header"><span class="menu-header-name">${esc(u.name)}</span><span class="menu-header-sub">${esc(u.email)}</span></div>
    <div class="menu-header"><span class="menu-header-sub">Preview as</span></div>${['admin', 'agent', 'user'].map(r => `<button type="button" class="menu-item" data-role="${r}"><i class="bi ${r === role ? 'bi-check2' : 'bi-person'}"></i>${r[0].toUpperCase() + r.slice(1)}</button>`).join('')}
    <div class="menu-header"></div><a class="menu-item" href="#/profile"><i class="bi bi-gear"></i>Profile settings</a><a class="menu-item" href="#/login" data-logout><i class="bi bi-box-arrow-right"></i>Sign out</a>`;
}
function notifs$() {
  $('#notif-badge').hidden = !notifs.some(n => n.unread);
  $('#notif-badge').textContent = notifs.filter(n => n.unread).length;
  $('#notif-list').innerHTML = notifs.map(n => `<a class="notif-item${n.unread ? ' is-unread' : ''}" href="${n.href}"><span class="notif-dot"></span><div><span class="notif-text">${esc(n.msg)}</span><time class="notif-time" datetime="${ago(n.h)}" data-format="relative"></time></div></a>`).join('');
}
function enhance() {
  TF.localizeTimes(document);
  const reduce = TF.reduceMotion;
  document.querySelectorAll('[data-count]').forEach(el => { const to = +el.dataset.count; if (reduce || !to) return; let s = null; const step = ts => { s = s || ts; const p = Math.min((ts - s) / 800, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }; el.textContent = '0'; requestAnimationFrame(step); });
  requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('[data-chart]').forEach(c => c.classList.add('is-ready'))));
}
function render() {
  TF.hideLoading();
  const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean), [a, b, c] = p;
  if (!a) return go('#/login');
  const auth = a === 'login' || a === 'register';
  if (!auth && !signed) return go('#/login');
  $('#auth').hidden = !auth; $('#shell').hidden = auth;
  if (auth) { $('#auth-view').innerHTML = a === 'login' ? loginView() : registerView(); document.title = (a === 'login' ? 'Sign in' : 'Create account') + ' - TicketFlow'; return; }

  const key = p.slice(0, 2).join('/'); if (key !== lastKey) { filter = { q: '', status: '', priority: '', cat: '' }; lastKey = key; }
  const denied = () => [statusPage('403', 'You do not have access to this page', 'Your account does not have permission to view this content. If you think this is a mistake, ask an administrator.'), 'Access denied'];
  const adminOnly = fn => role === 'admin' ? fn() : denied();
  let out, title, t;
  if (a === 'dashboard') [out, title] = [dashboardView(), 'Dashboard'];
  else if (a === 'tickets') {
    if (!b) [out, title] = adminOnly(() => [listView('all'), 'All tickets']);
    else if (b === 'mine') [out, title] = role === 'agent' ? denied() : [listView('mine'), 'My tickets'];
    else if (b === 'assigned') [out, title] = role === 'agent' ? [listView('assigned'), 'Assigned tickets'] : denied();
    else if (b === 'new') [out, title] = role === 'agent' ? denied() : [formView(), 'New ticket'];
    else if (!(t = byId(b))) [out, title] = [statusPage('404', 'We could not find that page', 'The link may be broken, or the ticket or page may have been removed.'), 'Page not found'];
    else if (!canView(t)) [out, title] = denied();
    else if (c === 'edit') [out, title] = canEdit(t) ? [formView(t), 'Edit ' + code(t.id)] : denied();
    else [out, title] = [detailsView(t), code(t.id)];
  }
  else if (a === 'users') [out, title] = adminOnly(() => [usersView(), 'Users']);
  else if (a === 'agents') [out, title] = adminOnly(() => [agentsView(), 'Support agents']);
  else if (a === 'categories') [out, title] = adminOnly(() => [categoriesView(c), 'Categories']);
  else if (a === 'profile') [out, title] = [profileView(), 'Profile settings'];
  else [out, title] = [statusPage('404', 'We could not find that page', 'The link may be broken, or the page may have been removed.'), 'Page not found'];

  $('#view').innerHTML = out; document.title = title + ' - TicketFlow';
  const sec = { dashboard: 'Overview', tickets: 'Tickets', users: 'Administration', agents: 'Administration', categories: 'Administration', profile: 'Account' }[a] || 'TicketFlow';
  $('#crumbs').innerHTML = `<span>${sec}</span>${title !== sec ? `<i class="bi bi-chevron-right"></i><span class="crumb-current">${esc(title)}</span>` : ''}`;
  nav(); notifs$(); enhance();
  document.getElementById('shell').classList.remove('nav-open'); document.body.style.overflow = '';
  window.scrollTo(0, 0);
}

/* ---------------- events ---------------- */
document.addEventListener('submit', e => {
  const f = e.target; if (e.defaultPrevented) return; e.preventDefault();
  delete f.dataset.submitting; delete f.dataset.confirmed; TF.hideLoading();
  f.querySelectorAll('.is-loading').forEach(b => { b.classList.remove('is-loading'); b.removeAttribute('aria-busy'); });
  if (f.dataset.act && acts[f.dataset.act]) acts[f.dataset.act](new FormData(f));
});
const onFilter = e => {
  const el = e.target.closest('[data-f]'); if (el) { filter[el.dataset.f] = el.value; $('#tbl').innerHTML = tableView(location.hash.includes('mine') ? 'mine' : location.hash.includes('assigned') ? 'assigned' : 'all'); enhance(); }
  const rf = e.target.closest('[data-rowfilter]'); if (rf) document.querySelectorAll(rf.dataset.rowfilter + ' tbody tr').forEach(r => { r.hidden = !r.textContent.toLowerCase().includes(rf.value.trim().toLowerCase()); });
};
document.addEventListener('input', onFilter); document.addEventListener('change', onFilter);
document.addEventListener('click', e => {
  const r = e.target.closest('[data-role]');
  if (r) { role = r.dataset.role; signed = true; sessionStorage.setItem('tf-role', role); sessionStorage.setItem('tf-in', '1'); if (location.hash.startsWith('#/login')) location.hash = '#/dashboard'; else go('#/dashboard'); render(); }
  if (e.target.closest('[data-logout]')) { signed = false; sessionStorage.removeItem('tf-in'); }
  if (e.target.closest('#mark-read')) { notifs.forEach(n => n.unread = false); notifs$(); enhance(); }
  if (e.target.closest('.menu-item') || e.target.closest('.notif-item')) document.querySelectorAll('[data-dropdown-menu]').forEach(m => { m.hidden = true; });
});
window.addEventListener('hashchange', render);
render();
})();
