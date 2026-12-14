// スマホ版 Nook：Pixscope 本体のかわりに、Googleドライブの「Pixscope同期/data.json」と読み書きする
// （PCのPixscopeと同じ data.json を使う。Nookは項目ごとに新しいほうを使ってまぜる）
(function () {
  'use strict';
  const CLIENT_ID = (window.NOOK_CONFIG || {}).clientId || '';
  const SCOPE = 'https://www.googleapis.com/auth/drive';
  const DEVICE = 'スマホ';
  const FOLDER = 'Pixscope同期';
  const API = 'https://www.googleapis.com/drive/v3';
  const UP = 'https://www.googleapis.com/upload/drive/v3';

  // ---------- このスマホに置いておくもの ----------
  const ls = {
    get(k, fb) {
      try {
        const v = JSON.parse(localStorage.getItem('nook.' + k));
        return v == null ? fb : v;
      } catch {
        return fb;
      }
    },
    set(k, v) {
      try { localStorage.setItem('nook.' + k, JSON.stringify(v)); } catch {}
    },
  };
  const obj = (v) => {
    try {
      const x = typeof v === 'string' ? JSON.parse(v) : v;
      return x && typeof x === 'object' && !Array.isArray(x) ? x : {};
    } catch {
      return {};
    }
  };
  const arr = (v) => {
    try {
      const x = typeof v === 'string' ? JSON.parse(v) : v;
      return Array.isArray(x) ? x : [];
    } catch {
      return [];
    }
  };

  let study = ls.get('study', null);      // Nook のデータ（最後にドライブとそろえたもの＋スマホでの変更）
  let fields = ls.get('fields', {});      // 項目ごとの「最後に変えた時間」
  let tasksBase = ls.get('tasks', []);    // ドライブの課題
  let taskOps = ls.get('taskOps', []);    // スマホでした課題の変更（まだドライブに送ってない）
  let look = ls.get('look', { theme: 'gray', dark: 'light' });
  let pageReady = false;                  // Nook に最初のデータを渡したか

  // ---------- Nook（このページ）とのやりとり ----------
  const post = (d) => window.postMessage(Object.assign({ type: 'pixscope-home-data' }, d), '*');
  const isDark = () => look.dark === 'dark' || (look.dark === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  function sendLook() {
    post({ theme: look.theme || 'gray', dark: isDark() });
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && bg) meta.content = bg;
  }
  function taskList() {
    return applyOps(tasksBase, taskOps)
      .filter((t) => !t.done)
      .sort((a, b) => new Date(a.due) - new Date(b.due))
      .map((t) => ({ id: t.id, title: t.title, due: t.due }));
  }
  function sendAll(replace) {
    sendLook();
    if (study) {
      if (!pageReady) {
        post({ study, tasks: taskList() });
        pageReady = true;
      } else if (replace) post({ studyReplace: study, tasks: taskList() });
      else post({ tasks: taskList() });
    } else post({ tasks: taskList() });
  }

  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data) return;
    const d = e.data;
    if (d.type === 'pixscope-study-save' && d.data && typeof d.data === 'object') {
      // ドライブのデータを渡す前の保存（最初の飾りつけなど）は使わない
      if (!pageReady || !study) return;
      const now = Date.now();
      let changed = false;
      for (const k of new Set([...Object.keys(study), ...Object.keys(d.data)])) {
        if (JSON.stringify(study[k]) !== JSON.stringify(d.data[k])) {
          fields[k] = now;
          changed = true;
        }
      }
      if (!changed) return;
      study = JSON.parse(JSON.stringify(d.data));
      ls.set('study', study);
      ls.set('fields', fields);
      schedulePush(2500);
    }
    if (d.type === 'pixscope-task-done') {
      taskOps.push({ op: 'done', id: d.id });
      ls.set('taskOps', taskOps);
      schedulePush(1000);
    }
    if (d.type === 'pixscope-open-tasks') openTasks();
    if (d.type === 'pixscope-room-fs') {
      // 授業フォルダやAIはPCの中にあるので、スマホでは使えない
      const result = /^ai/.test(d.op) ? { error: 'AIにたのむのは、PCのPixscopeでできるよ' } : null;
      window.postMessage({ type: 'pixscope-room-fs-res', reqId: d.reqId, result }, '*');
    }
    if (d.type === 'pixscope-open-settings' || d.type === 'pixscope-open-study') {}
  });

  // ---------- 課題 ----------
  function applyOps(base, ops) {
    const list = JSON.parse(JSON.stringify(base));
    for (const o of ops) {
      if (o.op === 'add' && !list.some((t) => t.id === o.task.id)) list.push(o.task);
      if (o.op === 'done') {
        const t = list.find((x) => x.id === o.id);
        if (t) t.done = true;
      }
      if (o.op === 'del') {
        const i = list.findIndex((x) => x.id === o.id);
        if (i >= 0) list.splice(i, 1);
      }
    }
    return list;
  }

  // ---------- Google ログイン ----------
  let token = ls.get('token', null); // { v, exp }
  const hasToken = () => token && token.v && token.exp > Date.now() + 60 * 1000;
  let tokenClient = null;
  let tokenWait = null;
  function gisReady() {
    return new Promise((resolve) => {
      const t = setInterval(() => {
        if (window.google && google.accounts && google.accounts.oauth2) {
          clearInterval(t);
          resolve();
        }
      }, 100);
    });
  }
  async function login(prompt) {
    if (!CLIENT_ID) {
      setState('err', 'クライアントIDが入ってないよ');
      return false;
    }
    await gisReady();
    if (!tokenClient) {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPE,
        callback: (r) => {
          if (r && r.access_token) {
            token = { v: r.access_token, exp: Date.now() + (Number(r.expires_in) || 3600) * 1000 };
            ls.set('token', token);
            ls.set('signedIn', true);
          }
          if (tokenWait) tokenWait(!!(r && r.access_token));
          tokenWait = null;
        },
        error_callback: () => {
          if (tokenWait) tokenWait(false);
          tokenWait = null;
        },
      });
    }
    return new Promise((resolve) => {
      tokenWait = resolve;
      tokenClient.requestAccessToken({ prompt: prompt == null ? '' : prompt });
    });
  }

  async function gfetch(url, opt) {
    if (!hasToken()) throw Object.assign(new Error('no token'), { auth: true });
    const r = await fetch(url, Object.assign({ cache: 'no-store' }, opt, {
      headers: Object.assign({ Authorization: 'Bearer ' + token.v }, (opt && opt.headers) || {}),
    }));
    if (r.status === 401) {
      token = null;
      ls.set('token', null);
      throw Object.assign(new Error('auth'), { auth: true });
    }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r;
  }
  const q = (s) => encodeURIComponent(s);
  async function fileId() {
    let id = ls.get('fileId', null);
    if (id) return id;
    const f = await (await gfetch(`${API}/files?q=${q(`name='${FOLDER}' and mimeType='application/vnd.google-apps.folder' and trashed=false`)}&fields=files(id)&spaces=drive`)).json();
    if (!f.files || !f.files.length) throw Object.assign(new Error('folder'), { nofile: true });
    for (const folder of f.files) {
      const r = await (await gfetch(`${API}/files?q=${q(`'${folder.id}' in parents and name='data.json' and trashed=false`)}&fields=files(id)&spaces=drive`)).json();
      if (r.files && r.files.length) {
        id = r.files[0].id;
        ls.set('fileId', id);
        return id;
      }
    }
    throw Object.assign(new Error('file'), { nofile: true });
  }
  async function readRemote() {
    const id = await fileId();
    try {
      const r = await gfetch(`${API}/files/${id}?alt=media`);
      const d = await r.json();
      return d && d.items ? d : { version: 1, items: {} };
    } catch (e) {
      if (/HTTP 404/.test(e.message)) ls.set('fileId', null);
      throw e;
    }
  }
  async function writeRemote(d) {
    const id = await fileId();
    await gfetch(`${UP}/files/${id}?uploadType=media`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify(d),
    });
  }

  // ---------- まぜる（PCのPixscopeと同じやり方） ----------
  function mergeFields(lv, lf, rv, rf, rbase) {
    const value = {};
    const f = {};
    for (const k of new Set([...Object.keys(lv), ...Object.keys(rv)])) {
      const lt = lf[k] != null ? lf[k] : 0;
      const rt = rf[k] != null ? rf[k] : rbase;
      if (k in lv && (!(k in rv) || lt >= rt)) {
        value[k] = lv[k];
        f[k] = lt;
      } else {
        value[k] = rv[k];
        f[k] = rt;
      }
    }
    return { value, fields: f };
  }

  let busy = false;
  let again = false;
  let pushTimer = 0;
  let lastSync = ls.get('lastSync', 0);
  function schedulePush(ms) {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => sync(), ms);
  }
  async function sync() {
    clearTimeout(pushTimer);
    pushTimer = 0;
    if (busy) {
      again = true;
      return;
    }
    if (!hasToken()) {
      setState(study ? 'login' : 'first');
      return;
    }
    if (!navigator.onLine) {
      setState('offline');
      return;
    }
    busy = true;
    setState('busy');
    try {
      const remote = await readRemote();
      let dirty = false;
      let replace = false;

      // Nook
      const r = remote.items.study;
      if (r || study) {
        const m = mergeFields(study ? obj(study) : {}, study ? fields : {}, obj(r && r.value), (r && r.fields) || {}, (r && r.updated) || 0);
        const merged = JSON.stringify(m.value);
        if (!study || JSON.stringify(study) !== merged) replace = true;
        study = m.value;
        fields = m.fields;
        ls.set('study', study);
        ls.set('fields', fields);
        if (!r || JSON.stringify(obj(r.value)) !== merged || JSON.stringify(r.fields || {}) !== JSON.stringify(fields)) {
          remote.items.study = { value: merged, updated: Math.max(1, ...Object.values(fields)), by: DEVICE, fields };
          dirty = true;
        }
      }

      // 課題：ドライブの最新に、スマホでの変更をかさねる
      const rt = remote.items.tasks;
      tasksBase = arr(rt && rt.value);
      if (taskOps.length) {
        tasksBase = applyOps(tasksBase, taskOps);
        remote.items.tasks = { value: JSON.stringify(tasksBase), updated: Date.now(), by: DEVICE };
        dirty = true;
      }
      const opsSent = taskOps.length;

      // 見た目
      const th = remote.items.theme;
      const dk = remote.items.darkMode;
      look = { theme: (th && th.value) || look.theme || 'gray', dark: (dk && dk.value) || look.dark || 'light' };
      ls.set('look', look);

      if (dirty) {
        remote.updated = Date.now();
        remote.by = DEVICE;
        await writeRemote(remote);
      }
      taskOps = taskOps.slice(opsSent);
      ls.set('taskOps', taskOps);
      ls.set('tasks', tasksBase);
      lastSync = Date.now();
      ls.set('lastSync', lastSync);
      sendAll(replace);
      renderTasksSheet();
      setState('ok');
      hideGate();
    } catch (e) {
      if (e.auth) setState(study ? 'login' : 'first');
      else if (e.nofile) setState('err', 'ドライブに「Pixscope同期」が見つからないよ');
      else setState(navigator.onLine ? 'err' : 'offline', navigator.onLine ? 'うまく同期できなかった…' : '');
    } finally {
      busy = false;
      if (again) {
        again = false;
        schedulePush(500);
      }
    }
  }

  // ---------- 画面：同期のようす ----------
  const css = document.createElement('style');
  css.textContent = `
  #nk-sync{position:fixed;z-index:80;top:calc(8px + env(safe-area-inset-top));right:10px;font:12px var(--font,inherit);
    padding:5px 10px;background:var(--panel);color:var(--ink);box-shadow:0 0 0 2px var(--frame),3px 3px 0 0 var(--shadow);border:0;cursor:pointer}
  #nk-sync.warn{background:var(--accent);color:#fff}
  #nk-gate{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:24px;
    background:color-mix(in srgb,var(--bg) 88%,transparent)}
  #nk-gate .box{max-width:340px;text-align:center;background:var(--panel);padding:22px 20px;box-shadow:0 0 0 3px var(--frame),5px 5px 0 0 var(--shadow)}
  #nk-gate img{height:min(34vh,220px);width:auto;image-rendering:pixelated}
  #nk-gate p{line-height:1.7;margin:10px 0 16px;color:var(--ink)}
  #nk-gate .muted{font-size:12px;color:var(--muted);margin:12px 0 0}
  #nk-tasks{position:fixed;inset:0;z-index:85;display:flex;align-items:flex-end;background:rgba(0,0,0,.28)}
  #nk-tasks .sheet{width:100%;max-height:80vh;overflow:auto;background:var(--panel);padding:16px 16px calc(16px + env(safe-area-inset-bottom));
    box-shadow:0 -3px 0 0 var(--frame)}
  #nk-tasks h2{margin:0 0 10px;font-size:16px}
  #nk-tasks ul{list-style:none;margin:0 0 14px;padding:0}
  #nk-tasks li{display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:2px dotted var(--frame)}
  #nk-tasks li .t{flex:1;min-width:0}
  #nk-tasks li .d{display:block;font-size:11px;color:var(--muted)}
  #nk-tasks li.soon .d{color:#d0607a}
  #nk-tasks li button{background:none;border:0;color:var(--muted);font-size:16px;padding:4px 6px}
  #nk-tasks form{display:grid;grid-template-columns:1fr;gap:8px}
  #nk-tasks input{font:inherit;font-size:16px;padding:8px;background:var(--soft);color:var(--ink);border:0;box-shadow:0 0 0 2px var(--frame)}
  #nk-tasks .row{display:flex;gap:8px;justify-content:flex-end}
  `;
  document.head.append(css);

  const pill = document.createElement('button');
  pill.id = 'nk-sync';
  pill.addEventListener('click', async () => {
    if (!hasToken()) {
      if (await login('')) sync();
    } else sync();
  });
  document.body.append(pill);

  let state = '';
  function setState(s, msg) {
    state = s;
    pill.classList.toggle('warn', s === 'login' || s === 'err');
    const t = lastSync ? new Date(lastSync) : null;
    const hm = t ? `${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}` : '';
    pill.textContent = {
      busy: '☁ 同期中…',
      ok: '☁ 同期ずみ',
      login: '🔑 タップしてつなぐ',
      first: '🔑 つなぐ',
      offline: '📴 オフライン' + (hm ? `（${hm}）` : ''),
      err: '⚠ ' + (msg || 'エラー'),
    }[s] || '';
    pill.title = msg || (hm ? `最後の同期 ${hm}` : '');
    if (s === 'first') showGate();
  }

  // はじめての人：Googleでつなぐ画面
  let gate = null;
  function showGate() {
    if (gate) return;
    gate = document.createElement('div');
    gate.id = 'nk-gate';
    gate.innerHTML = `<div class="box"><img src="study/full.png" alt="">
      <p>PCのPixscopeとつなげるよ。<br>同期に使ってるGoogleアカウントで<br>ログインしてね。</p>
      <button class="btn" id="nk-login">🔑 Googleでつなぐ</button>
      <p class="muted">日記やメモは、きみのGoogleドライブの<br>「Pixscope同期」だけに保存されるよ</p></div>`;
    document.body.append(gate);
    gate.querySelector('#nk-login').addEventListener('click', async () => {
      if (await login(ls.get('signedIn', false) ? '' : 'consent')) sync();
    });
  }
  function hideGate() {
    if (gate) gate.remove();
    gate = null;
  }

  // ---------- 課題シート ----------
  let sheet = null;
  function openTasks() {
    if (sheet) return;
    sheet = document.createElement('div');
    sheet.id = 'nk-tasks';
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const def = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T23:59`;
    sheet.innerHTML = `<div class="sheet"><div class="row" style="justify-content:space-between;align-items:center">
      <h2>📝 課題メモ</h2><button class="btn small" id="nk-tclose">とじる</button></div>
      <ul id="nk-tlist"></ul>
      <form id="nk-tform"><input id="nk-ttitle" placeholder="課題の名前" autocomplete="off">
      <input id="nk-tdue" type="datetime-local" value="${def}">
      <div class="row"><button class="btn" type="submit">追加</button></div></form></div>`;
    document.body.append(sheet);
    sheet.addEventListener('click', (e) => { if (e.target === sheet) closeTasks(); });
    sheet.querySelector('#nk-tclose').addEventListener('click', closeTasks);
    sheet.querySelector('#nk-tform').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = sheet.querySelector('#nk-ttitle').value.trim();
      const due = sheet.querySelector('#nk-tdue').value;
      if (!title || !due) return;
      taskOps.push({ op: 'add', task: { id: Date.now(), title, due, done: false, n1d: false, n1h: false } });
      ls.set('taskOps', taskOps);
      sheet.querySelector('#nk-ttitle').value = '';
      renderTasksSheet();
      post({ tasks: taskList() });
      schedulePush(800);
    });
    renderTasksSheet();
  }
  function closeTasks() {
    if (sheet) sheet.remove();
    sheet = null;
  }
  function renderTasksSheet() {
    if (!sheet) return;
    const ul = sheet.querySelector('#nk-tlist');
    ul.textContent = '';
    const list = applyOps(tasksBase, taskOps).filter((t) => !t.done).sort((a, b) => new Date(a.due) - new Date(b.due));
    if (!list.length) ul.innerHTML = '<li class="muted">いまは課題はないよ</li>';
    for (const t of list) {
      const li = document.createElement('li');
      const due = new Date(t.due);
      if (due - Date.now() < 86400000) li.className = 'soon';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.addEventListener('change', () => {
        if (!cb.checked) return;
        taskOps.push({ op: 'done', id: t.id });
        ls.set('taskOps', taskOps);
        renderTasksSheet();
        post({ tasks: taskList() });
        schedulePush(800);
      });
      const tx = document.createElement('span');
      tx.className = 't';
      tx.textContent = t.title;
      const sm = document.createElement('span');
      sm.className = 'd';
      sm.textContent = isNaN(due) ? '' : `${due.getMonth() + 1}/${due.getDate()} ${String(due.getHours()).padStart(2, '0')}:${String(due.getMinutes()).padStart(2, '0')} まで`;
      tx.append(sm);
      const del = document.createElement('button');
      del.textContent = '×';
      del.title = '消す';
      del.addEventListener('click', () => {
        if (!confirm(`「${t.title}」を消す？`)) return;
        taskOps.push({ op: 'del', id: t.id });
        ls.set('taskOps', taskOps);
        renderTasksSheet();
        post({ tasks: taskList() });
        schedulePush(800);
      });
      li.append(cb, tx, del);
      ul.append(li);
    }
  }

  // ---------- はじまり ----------
  // まずはスマホに残ってるデータで表示して、それからドライブとそろえる
  setTimeout(() => {
    sendAll(false);
    if (hasToken()) sync();
    else setState(study ? 'login' : 'first');
  }, 50);
  setInterval(() => {
    if (document.visibilityState === 'visible' && hasToken()) sync();
  }, 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (hasToken()) {
        if (Date.now() - lastSync > 15 * 1000) sync();
      } else if (state !== 'first') setState(study ? 'login' : 'first');
    } else if (taskOps.length || pushTimer) sync(); // 閉じる前に送る
  });
  window.addEventListener('online', () => sync());
  window.addEventListener('offline', () => setState('offline'));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', sendLook);
})();
