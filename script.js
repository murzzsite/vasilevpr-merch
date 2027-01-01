const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/962Z8BE2NN';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · Event Hunt · поиск подрядчиков для мероприятий"],
    ["max_2/channel", "MAX · HR за работой"],
    ["max_3/channel", "MAX · Клуб директоров: бизнес, маркетинг и менеджмент"],
    ["max_4/channel", "MAX · N:OW"],
    ["max_5/channel", "MAX · B2B Маркетинг: от хаоса к системе"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const nbsp = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  /* ===== каталог ===== */
  const TEE = 'M30 8 10 22 18 36 26 32V90H74V32L82 36 90 22 70 8C66 16 34 16 30 8Z';
  const SHAPES = {
    tee: [TEE],
    vest: ['M32 8 22 18 24 90H76L78 18 68 8C64 20 36 20 32 8Z', 'M50 24V90'],
    cap: ['M14 64C14 38 32 26 52 26 72 26 86 40 86 64Z', 'M62 64H96C96 74 80 76 62 71Z', 'M52 26V64'],
    panama: ['M32 60 35 32C45 26 57 26 67 32L70 60Z', 'M12 62C30 53 70 53 88 62 82 74 18 74 12 62Z'],
    jacket: ['M34 10 12 24 16 78 28 76 30 90H70L72 76 84 78 88 24 66 10 50 20Z', 'M50 20V90'],
    hood: ['M36 12C40 22 60 22 64 12L84 24 90 70 76 72 74 90H26L24 72 10 70 16 24Z', 'M36 12C36 4 64 4 64 12', 'M38 62H62L60 78H40Z'],
    bag: ['M22 38H78L83 92H17Z', 'M36 38C36 10 64 10 64 38'],
    plaid: ['M10 24H90V72H10Z', 'M10 40H90M10 56H90M34 24V72M62 24V72', 'M14 72V82M26 72V82M38 72V82M50 72V82M62 72V82M74 72V82M86 72V82'],
    hoodie2: ['M32 10 8 22 14 72 28 70 28 90H72V70L86 72 92 22 68 10C62 20 38 20 32 10Z', 'M28 70H72'],
    scarf: ['M50 10 90 50 50 90 10 50Z', 'M50 24 76 50 50 76 24 50Z'],
    souv: ['M30 16H70Q76 16 76 22V84Q76 90 70 90H30Q24 90 24 84V22Q24 16 30 16Z', 'M50 24m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0']
  };
  const LOGO = '<circle cx="50" cy="52" r="6" fill="none" stroke="#E8531F" stroke-width="2.4"/><rect x="41" y="63" width="18" height="2.4" rx="1.2" fill="#E8531F"/>';
  const PRODUCTS = [
    ['Жилетки', 'vest', 'пошив и нанесение'],
    ['Футболки', 'tee', 'пошив и нанесение'],
    ['Бейсболки', 'cap', 'пошив и нанесение'],
    ['Панамы', 'panama', 'пошив и нанесение'],
    ['Ветровки', 'jacket', 'пошив и нанесение'],
    ['Шопперы', 'bag', 'пошив и нанесение'],
    ['Пледы', 'plaid', 'пошив и нанесение'],
    ['Толстовки', 'hood', 'пошив и нанесение'],
    ['Худи', 'hood', 'пошив и нанесение'],
    ['Свитшоты', 'hoodie2', 'пошив и нанесение'],
    ['Платки', 'scarf', 'пошив и нанесение'],
    ['Сувениры из металла и пластика', 'souv', 'нанесение']
  ];
  const shapeSVG = key => SHAPES[key].map((d, i) => i === 0
    ? `<path d="${d}" fill="#1D4ED8" fill-opacity=".92" stroke="#101A26" stroke-width="1.6" stroke-linejoin="round"/>`
    : `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${key === 'plaid' || key === 'souv' ? '0' : '3 3'}"/>`).join('') + (key === 'tee' || key === 'vest' || key === 'hood' || key === 'hoodie2' || key === 'jacket' ? LOGO : '');

  /* бегущая строка */
  const tk = $('#ticker');
  if (tk) {
    const one = PRODUCTS.map(p => `<span>${p[0].toLowerCase()}</span>`).join('');
    tk.innerHTML = one + one;
  }

  /* список с превью */
  const pl = $('#plist'), pvS = $('#pvShape'), pvC = $('#pvCap');
  if (pl) {
    PRODUCTS.forEach((p, i) => {
      const li = document.createElement('li');
      li.innerHTML = `<button type="button" data-i="${i}">${p[0]}<span>${p[2]}</span></button>`;
      pl.appendChild(li);
    });
    const show = i => {
      $$('button', pl).forEach((b, k) => b.classList.toggle('on', k === i));
      pvS.style.opacity = 0; pvS.style.transform = 'scale(.9)';
      setTimeout(() => { pvS.innerHTML = shapeSVG(PRODUCTS[i][1]); pvC.textContent = PRODUCTS[i][0]; pvS.style.opacity = 1; pvS.style.transform = 'none'; }, reduce ? 0 : 120);
    };
    pl.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
    pl.addEventListener('focusin', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
    pl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
    pvS.style.transformOrigin = '50px 50px';
    pvS.innerHTML = shapeSVG('vest'); pvC.textContent = PRODUCTS[0][0]; $$('button', pl)[0].classList.add('on');
  }

  /* точки: 1000 + 2 */
  const dots = $('#dots');
  if (dots) {
    let h = '';
    for (let i = 0; i < 28; i++) h += '<svg class="t" viewBox="0 0 100 100"><use href="#i-tee"/></svg>';
    h += '<svg class="v" viewBox="0 0 100 100"><use href="#i-vest"/></svg><svg class="v" viewBox="0 0 100 100"><use href="#i-vest"/></svg>';
    dots.innerHTML = h;
  }

  /* ===== сцена по скроллу ===== */
  const scene = $('#scene');
  if (scene) {
    const stage = $('#stage');
    const mFill = $('#mFill'), mOut = $('#mOut'), mLogo = $('#mLogo'), mSweep = $('#mSweep'), main = $('#main');
    const fabric = $('#fabric'), grid = $('#grid'), vLab = $('#vLab');
    const count = $('#count'), num = $('#num'), stamp = $('#stamp');
    const caps = $$('.cap', scene), rail = $$('#rail i');
    const COLS = 10, ROWS = 6, N = COLS * ROWS, S1 = .46;
    const cell = i => ({ x: 48 + (i % COLS) * 56, y: 126 + Math.floor(i / COLS) * 58 });
    const uses = [];
    for (let i = 0; i < N; i++) {
      const u = document.createElementNS(NS, 'use');
      const vest = i >= N - 2;
      u.setAttribute('href', vest ? '#i-vest' : '#i-tee');
      u.setAttribute('fill', vest ? '#E8531F' : '#1D4ED8');
      u.setAttribute('width', 100); u.setAttribute('height', 100);
      u.style.opacity = 0;
      grid.appendChild(u); uses.push(u);
    }
    // стартовое положение главной футболки: крупно по центру
    const BIG = { s: 4.4, x: 80, y: 34.8 };
    const place = (g, k) => {
      const c = cell(0);
      const s = lerp(BIG.s, S1, k);
      const tx = lerp(BIG.x, c.x - 50 * S1, k), ty = lerp(BIG.y, c.y - 49 * S1, k);
      main.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(3)})`);
    };
    let step = -1, last = -1;
    const render = p => {
      // 0 - .18 раскрой: контур рисуется по ткани
      const d = clamp(p / .16);
      mOut.style.strokeDashoffset = (1000 * (1 - easeOut(d))).toFixed(1);
      mOut.style.opacity = p > .6 ? clamp(1 - (p - .6) / .1) : 1;
      // .18 - .36 пошив: заливка, ткань уходит
      const f = clamp((p - .17) / .16);
      mFill.setAttribute('fill-opacity', f.toFixed(3));
      fabric.style.opacity = (1 - clamp((p - .2) / .18)).toFixed(3);
      // .38 - .56 нанесение
      const pr = clamp((p - .38) / .16);
      mLogo.style.clipPath = `inset(0 0 ${((1 - easeInOut(pr)) * 100).toFixed(1)}% 0)`;
      mSweep.setAttribute('opacity', pr > 0 && pr < 1 ? 1 : 0);
      mSweep.setAttribute('transform', `translate(0 ${(easeInOut(pr) * 24).toFixed(2)})`);
      // .58 - .84 партия
      const g = clamp((p - .58) / .26);
      place(g, easeInOut(clamp(g * 2.2)));
      for (let i = 0; i < N - 2; i++) {
        if (i === 0) { uses[0].style.opacity = 0; continue; }
        const t = clamp((g - .3 - (i / N) * .55) / .22);
        const c = cell(i), sc = S1 * (.25 + .75 * easeOut(t));
        uses[i].setAttribute('transform', `translate(${(c.x - 50 * sc).toFixed(2)} ${(c.y - 49 * sc).toFixed(2)}) scale(${sc.toFixed(3)})`);
        uses[i].style.opacity = t.toFixed(3);
      }
      const q = clamp((p - .86) / .07);
      for (let i = N - 2; i < N; i++) {
        const k = clamp(q * 1.6 - (i - (N - 2)) * .5);
        const c = cell(i), sc = S1 * (1.05 * easeOut(k) + .0001);
        uses[i].setAttribute('transform', `translate(${(c.x - 50 * sc).toFixed(2)} ${(c.y - 49 * sc).toFixed(2)}) scale(${sc.toFixed(3)})`);
        uses[i].style.opacity = k.toFixed(3);
      }
      vLab.setAttribute('opacity', q.toFixed(3));
      count.style.opacity = g > 0 ? 1 : 0;
      num.textContent = nbsp(Math.max(1, Math.round(1 + 999 * easeOut(clamp(g / .9)))));
      stamp.classList.toggle('on', p > .93);
      // подписи
      const s = p < .17 ? 0 : p < .37 ? 1 : p < .57 ? 2 : p < .86 ? 3 : 4;
      if (s !== step) { step = s; caps.forEach((c, i) => c.classList.toggle('on', i === s)); rail.forEach((r, i) => r.classList.toggle('on', i <= s)); }
    };
    const progress = () => {
      const r = scene.getBoundingClientRect(), h = r.height - innerHeight + 68;
      return clamp(-r.top / Math.max(1, h));
    };
    if (reduce) {
      scene.classList.add('is-static');
      render(1);
    } else {
      let tick = false;
      const upd = () => { tick = false; const p = progress(); if (p !== last) { last = p; render(p); } };
      addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
      addEventListener('resize', upd);
      render(progress());
    }
  }

  /* ===== калькулятор ===== */
  const form = $('#leadForm');
  if (form) {
    const prodBox = $('#prod');
    PRODUCTS.forEach(p => {
      const l = document.createElement('label'); l.className = 'chip';
      l.innerHTML = `<input type="checkbox" class="pr" value="${p[0]}"><span>${p[0].replace('Сувениры из металла и пластика', 'Сувениры (металл, пластик)')}</span>`;
      prodBox.appendChild(l);
    });
    const qty = $('#qty'), sum = $('#sum');
    const val = (grp) => ($('.is-active', grp) || {}).dataset?.val || '';
    const state = () => {
      const prods = $$('.pr:checked').map(i => i.value.toLowerCase().replace('сувениры из металла и пластика', 'сувениры (металл, пластик)'));
      const q = parseInt(qty.value.replace(/\D/g, ''), 10) || 0;
      let term = val($('#pTerm'));
      if (term === 'К дате') { const d = $('#dateIn').value; term = d ? 'К дате: ' + d.split('-').reverse().join('.') : 'К дате (уточним)'; }
      const opts = $$('.opt:checked').map(i => i.dataset.val);
      return { prods, q, app: val($('#pApp')), term, opts };
    };
    let prev = {};
    const paint = () => {
      const s = state();
      const rows = {
        prod: s.prods.length ? s.prods.join(', ') : 'не выбрано',
        qty: s.q ? nbsp(s.q) + ' шт.' : 'уточним',
        app: s.app, term: s.term,
        opt: s.opts.length ? s.opts.join('; ') : 'обычные'
      };
      Object.keys(rows).forEach(k => {
        const li = $(`[data-k="${k}"]`, sum), b = $('b', li);
        if (b.textContent !== rows[k]) { b.textContent = rows[k]; if (!reduce && prev[k] !== undefined) { li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash'); } }
      });
      prev = rows;
      return s;
    };
    form.addEventListener('change', e => {
      if (e.target.name === 'qq') qty.value = e.target.value;
      paint();
    });
    qty.addEventListener('input', () => { qty.value = qty.value.replace(/\D/g, '').slice(0, 7); $$('input[name="qq"]').forEach(r => { r.checked = r.value === qty.value; }); paint(); });
    const bump = d => { const v = (parseInt(qty.value, 10) || 0); const st = v >= 1000 ? 500 : v >= 100 ? 50 : 10; qty.value = Math.max(0, v + d * st) || ''; $$('input[name="qq"]').forEach(r => { r.checked = r.value === qty.value; }); paint(); };
    $('#qm').addEventListener('click', () => bump(-1));
    $('#qp').addEventListener('click', () => bump(1));
    const hookPill = id => {
      const g = $(id);
      g.addEventListener('click', e => {
        const b = e.target.closest('[data-pill-item]'); if (!b) return;
        $$('[data-pill-item]', g).forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-checked', x === b); });
        if (id === '#pTerm') $('#dateBox').classList.toggle('on', b.dataset.val === 'К дате');
        paint();
      });
      $$('[data-pill-item]', g).forEach(x => x.setAttribute('aria-checked', x.classList.contains('is-active')));
    };
    hookPill('#pApp'); hookPill('#pTerm');
    $('#dateIn').addEventListener('change', paint);
    $('#cmpBtn') && $('#cmpBtn').addEventListener('click', () => { $('#optCmp').checked = true; paint(); });
    paint();

    form.addEventListener('submit', async e => {
      e.preventDefault();
      {
        const fields = e.currentTarget.elements;
        if (fields._gotcha.value || e.currentTarget.querySelector('button[type="submit"]').disabled) return;
        const feedback = document.getElementById('msg');
        const contactField = fields.contact;
        const value = contactField.value.trim();
        const digits = value.replace(/\D/g, '');
        const phone = /^\+?[\d\s().–—-]+$/.test(value) && digits.length >= 8 && digits.length <= 15
          && (!/^\+7/.test(value) || digits.length === 11);
        const handle = /[\p{L}]/u.test(value) && value.length >= 3 && !/^(?:https?:\/\/)?t\.me\/?$/i.test(value);
        if (!fields.name.value.trim()) {
          feedback.textContent = 'Укажите, как к вам обращаться.';
          fields.name.focus();
          return;
        }
        if (!phone && !handle) {
          feedback.textContent = 'Укажите полный номер телефона или ник в Telegram.';
          contactField.focus();
          return;
        }
      }
      const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
      const fd = {}; new FormData(form).forEach((v, k) => { fd[k] = v; });
      if (fd._gotcha) return;
      msg.className = 'fm__msg'; msg.textContent = '';
      if (!String(fd.name || '').trim() || !String(fd.contact || '').trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
      if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
      const s = paint();
      const parts = [
        'Изделия: ' + (s.prods.length ? s.prods.join(', ') : 'не выбраны'),
        'Тираж: ' + (s.q ? s.q + ' шт.' : 'уточнить'),
        'Нанесение: ' + s.app,
        'Срок: ' + s.term,
        'Условия: ' + (s.opts.length ? s.opts.join('; ') : 'обычные')
      ];
      if (String(fd.org || '').trim()) parts.push('Организация: ' + fd.org.trim());
      if (String(fd.comment || '').trim()) parts.push('Комментарий: ' + fd.comment.trim());
      const payload = { name: fd.name.trim(), phone: fd.contact.trim(), contact: fd.contact.trim(), comment: parts.join('. ') };
      const attribution = new URLSearchParams(location.search);
      for (const field of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
        const value = attribution.get(field);
        if (value) payload[field] = value.slice(0, 100);
      }
      btn.disabled = true; btn.textContent = 'Отправляем...';
      const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
      try {
        const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(withChecklistSource(payload)), signal: ctrl.signal });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const receipt = await r.json();
        if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
        msg.className = 'fm__msg ok'; msg.textContent = 'Заявка отправлена. Свяжемся с вами.';
        form.reset(); $$('.pr').forEach(c => { c.checked = false; }); qty.value = ''; paint();
      } catch (err) {
        console.warn('lead failed', err);
        msg.textContent = 'Не удалось подтвердить отправку. Данные остались в форме. Позвоните: ';
        const a = document.createElement('a'); a.href = 'tel:+79109395322'; a.textContent = '+7 910 939-53-22';
        msg.append(a, '.');
      } finally {
        clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
      }
    });
  }
})();
