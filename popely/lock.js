/* Popely – Passwortschutz. Die Seiten, Bilder und Dateien liegen verschlüsselt (AES-GCM) als .bin im Repo.
   Der Schlüssel entsteht im Browser aus dem Passwort (PBKDF2). Ohne Passwort ist nichts lesbar. MIT. */
(function () {
  'use strict';
  const SALT = 'EOfJR7K2VyMWjYb8NrGosA==', ITER = 250000, STORE = 'popely-pw';
  // Verschlüsselte Dateien: Original-Pfad → .bin-Pfad (relativ zu /popely/)
  const ASSETS = {"karten-data.js": "p/a00.bin", "fragen-data.js": "p/a01.bin", "files/Popely_Brett_A1.pdf": "p/a02.bin", "files/Popely_Karten_v3.pdf": "p/a03.bin", "files/Popely_Lego_Buehne.pdf": "p/a04.bin", "files/Popely_Pacht_Projekte_Marker.pdf": "p/a05.bin", "files/Popely_Regeln_Preistafel.pdf": "p/a06.bin", "files/Popely_Regeln_Preistafel_v2.pdf": "p/a07.bin", "img/brett.jpg": "p/a08.bin", "img/familie.jpg": "p/a09.bin", "img/karten.jpg": "p/a10.bin", "img/lego.jpg": "p/a11.bin", "img/turm.jpg": "p/a12.bin", "img/welt.jpg": "p/a13.bin"};
  const PAGE = document.currentScript.dataset.page;
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const norm = pw => pw.trim().toLowerCase().replace(/\s+/g, '');
  async function keyFor(pw) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(norm(pw)), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(SALT), iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  }
  async function open(key, path) {
    const r = await fetch(path, { cache: 'no-cache' });
    if (!r.ok) throw new Error('missing ' + path);
    const buf = new Uint8Array(await r.arrayBuffer());
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12)));
  }
  const MIME = { jpg: 'image/jpeg', pdf: 'application/pdf', js: 'text/javascript' };
  async function show(key) {
    let html = new TextDecoder().decode(await open(key, 'p/' + PAGE + '.bin'));
    const used = Object.keys(ASSETS).filter(a => html.includes(a));
    await Promise.all(used.map(async a => {
      const data = await open(key, ASSETS[a]);
      const url = URL.createObjectURL(new Blob([data], { type: MIME[a.split('.').pop()] || 'application/octet-stream' }));
      html = html.split(a).join(url);
    }));
    document.open(); document.write(html); document.close();
  }
  async function tryPw(pw, remember) {
    const key = await keyFor(pw);
    await show(key);
    if (remember) try { localStorage.setItem(STORE, pw); } catch (e) {}
  }
  const f = document.getElementById('f'), pw = document.getElementById('pw'), msg = document.getElementById('msg'), rem = document.getElementById('rem'), go = document.getElementById('go');
  const busy = on => { go.disabled = on; go.textContent = on ? 'Wird geöffnet …' : 'Öffnen'; };
  f.onsubmit = async e => {
    e.preventDefault(); msg.textContent = ''; busy(true);
    try { await tryPw(pw.value, rem.checked); }
    catch (x) { busy(false); msg.textContent = 'Das Passwort stimmt nicht.'; pw.select(); }
  };
  let saved = null; try { saved = localStorage.getItem(STORE); } catch (e) {}
  if (saved) { busy(true); tryPw(saved, true).catch(() => { busy(false); try { localStorage.removeItem(STORE); } catch (e) {} }); }
  else pw.focus();
})();
