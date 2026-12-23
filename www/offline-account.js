// Mode offline: akun disimpan di perangkat ini saja (bukan server).
(() => {
  const real = window.fetch.bind(window), KEY = 'offline-accounts-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { users: {}, sessions: {} }; } catch { return { users: {}, sessions: {} }; } };
  const rand = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  async function hash(text) {
    if (crypto.subtle) return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))), b => b.toString(16).padStart(2, '0')).join('');
    let h = 5381; for (const c of text) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return String(h);
  }
  const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
  const view = u => ({ username: u.username, birthday: u.birthday, gender: u.gender });
  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url || input, location.href);
    const route = url.pathname.match(/\/api\/account\/(signup|login|me|logout)$/)?.[1];
    if (!route) return real(input, init);
    try {
      const db = load(), token = new Headers(init.headers || {}).get('x-app-session');
      if (route === 'me') {
        const user = db.users[db.sessions[token]];
        return user ? json({ account: view(user) }) : json({ error: 'Please log in to continue.' }, 401);
      }
      if (route === 'logout') { delete db.sessions[token]; localStorage.setItem(KEY, JSON.stringify(db)); return json({ ok: true }); }
      const body = JSON.parse(init.body || '{}');
      const username = String(body.username ?? '').trim(), password = String(body.password ?? ''), id = username.toLowerCase();
      let user = Object.hasOwn(db.users, id) ? db.users[id] : null;
      if (route === 'signup') {
        if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return json({ error: 'Use 3–20 letters, numbers, or underscores for your username.' }, 400);
        if (password.length < 8 || password.length > 128) return json({ error: 'Your password must be 8–128 characters.' }, 400);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(body.birthday || '')) return json({ error: 'Choose a valid birthday.' }, 400);
        if (user || id === 'roblox') return json({ error: 'That username is already taken.' }, 409);
        const salt = rand();
        user = db.users[id] = { username, birthday: body.birthday, gender: body.gender || '', salt, hash: await hash(salt + password) };
      } else if (!user || user.hash !== await hash(user.salt + password)) return json({ error: 'Username or password is incorrect.' }, 401);
      const session = rand(); db.sessions[session] = id;
      localStorage.setItem(KEY, JSON.stringify(db));
      return json({ account: view(user), token: session, expiresAt: Date.now() + 2592e6 }, route === 'signup' ? 201 : 200);
    } catch { return json({ error: 'Penyimpanan di perangkat tidak bisa dipakai.' }, 500); }
  };
})();

// Gambar yang tidak ada: pakai gambar game yang ada, atau bentuk polos.
document.addEventListener('error', e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || img.dataset.fallback) return;
  img.dataset.fallback = '1';
  const src = img.getAttribute('src') || '', game = src.match(/games\/(?:icon_(\d+)|wide_(\d+)_\d)\.png/);
  img.style.objectFit = 'cover';
  const plain = () => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420"><rect width="420" height="420" fill="#e3e8ef"/><path d="M210 80l120 65v130l-120 65-120-65V145z" fill="#8a9bb5"/></svg>');
  const id = game && (game[1] || game[2]);
  const wide = id && (window.__wide || {})[id];
  img.addEventListener('error', () => { img.src = plain(); }, { once: true });
  img.src = wide || plain();
}, true);
window.__wide = {"9689581": "images/Thumbnails/games/wide_9689581_0.png", "69184822": "images/Thumbnails/games/wide_69184822_1.png", "292439477": "images/Thumbnails/games/wide_292439477_0.png", "277751860": "images/Thumbnails/games/wide_277751860_0.png", "258258996": "images/Thumbnails/games/wide_258258996_0.png", "205224386": "images/Thumbnails/games/wide_205224386_0.png", "192800": "images/Thumbnails/games/wide_192800_0.png", "189707": "images/Thumbnails/games/wide_189707_0.png", "183364845": "images/Thumbnails/games/wide_183364845_1.png", "164051105": "images/Thumbnails/games/wide_164051105_0.png", "155615604": "images/Thumbnails/games/wide_155615604_0.png", "142823291": "images/Thumbnails/games/wide_142823291_0.png"};
