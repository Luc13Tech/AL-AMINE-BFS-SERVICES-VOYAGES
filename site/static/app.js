/* AL AMINE BFS VOYAGES — interactions du site (sans dépendance) */
(() => {
  'use strict';
  const CFG = window.ABV || {};
  const L = CFG.i18n || {};
  const lang = CFG.lang || 'fr';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NUM = { fr: 'fr-FR', en: 'en-US', ar: 'ar' };
  const money = (n, cur = 'FCFA') =>
    `${new Intl.NumberFormat(NUM[lang], { numberingSystem: 'latn' }).format(Math.round(n || 0)).replace(/ | /g, ' ')} ${cur}`;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmtDate = (d) =>
    d ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : NUM[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d)) : '';
  const ICON_CHECK = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg>';
  const ICON_WA =
    '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M8.5 8.5c.2 2.6 2.4 5 5 5.5l1.2-1.2 1.8.8c-.2 1.1-1.1 1.9-2.3 1.9-3.6 0-6.9-3.3-6.9-6.9 0-1.2.8-2.1 1.9-2.3l.8 1.8z" fill="currentColor" stroke="none"/></svg>';

  async function api(path, body) {
    const res = await fetch(`${CFG.api}/api${path}`, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    }).catch(() => {
      throw new Error(L.error_generic);
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.ok === false) {
      // Messages serveur en français : traduits côté site pour l'anglais et l'arabe.
      const msg =
        res.status === 429
          ? L.too_many
          : res.status === 404 && path === '/reservations/track'
            ? L.track_not_found
            : lang === 'fr' && json.message
              ? json.message
              : json.details
                ? L.check_fields
                : L.error_generic;
      const err = new Error(msg);
      err.details = json.details;
      throw err;
    }
    return json;
  }

  /* ---------- En-tête et menu ---------- */
  const header = $('[data-header]');
  const onScroll = () => header && header.classList.toggle('solid', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  const burger = $('[data-burger]');
  if (burger) {
    burger.addEventListener('click', () => {
      const open = document.body.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', String(open));
    });
    $$('[data-nav] a').forEach((a) => a.addEventListener('click', () => document.body.classList.remove('nav-open')));
    document.addEventListener('keydown', (e) => e.key === 'Escape' && document.body.classList.remove('nav-open'));
  }

  /* ---------- Apparition au défilement, compteurs ---------- */
  const counters = (el) => {
    const end = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduce || !end) return;
    const t0 = performance.now();
    const fmt = new Intl.NumberFormat(NUM[lang], { numberingSystem: 'latn' });
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 1800);
      el.textContent = `${fmt.format(Math.round(end * (1 - Math.pow(1 - p, 3))))}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('in');
          $$('[data-count]', e.target).forEach(counters);
          io.unobserve(e.target);
        }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    $$('.reveal').forEach((el) => io.observe(el));
  } else $$('.reveal').forEach((el) => el.classList.add('in'));

  /* ---------- Effets 3D : cartes inclinables, parallaxe ---------- */
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.tilt').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => (card.style.transform = ''));
    });
    const par = $$('.parallax img');
    if (par.length) {
      const tick = () => {
        par.forEach((img) => {
          const r = img.getBoundingClientRect();
          const off = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
          img.style.transform = `translateY(${off * -24}px) scale(1.04)`;
        });
      };
      window.addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true });
      tick();
    }
  }

  /* ---------- Globe 3D : Dakar → Djeddah → La Mecque → Médine ---------- */
  const canvas = $('[data-globe]');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const DPR = Math.min(2, window.devicePixelRatio || 1);
    const rad = (d) => (d * Math.PI) / 180;
    const NAMES = {
      fr: ['Dakar', 'Djeddah', 'La Mecque', 'Médine'],
      en: ['Dakar', 'Jeddah', 'Mecca', 'Medina'],
      ar: ['داكار', 'جدة', 'مكة المكرمة', 'المدينة المنورة'],
    }[lang];
    const CITIES = [
      [14.69, -17.44],
      [21.49, 39.19],
      [21.42, 39.83],
      [24.47, 39.61],
    ];
    const N = 1500;
    const pts = [];
    for (let i = 0; i < N; i += 1) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = Math.PI * (3 - Math.sqrt(5)) * i;
      pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
    }
    const toVec = ([lat, lon]) => [Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat)), Math.cos(rad(lat)) * Math.cos(rad(lon))];
    const slerp = (a, b, t) => {
      const dot = Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
      const om = Math.acos(dot);
      if (om < 1e-6) return a;
      const s = Math.sin(om);
      const k1 = Math.sin((1 - t) * om) / s;
      const k2 = Math.sin(t * om) / s;
      return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
    };
    let W = 0;
    let H = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      canvas.width = W * DPR;
      canvas.height = H * DPR;
    };
    resize();
    window.addEventListener('resize', resize);
    const tilt = rad(-18);
    const project = (v, lon0) => {
      const c = Math.cos(lon0);
      const s = Math.sin(lon0);
      const x = v[0] * c - v[2] * s;
      const z0 = v[0] * s + v[2] * c;
      const y = v[1] * Math.cos(tilt) - z0 * Math.sin(tilt);
      const z = v[1] * Math.sin(tilt) + z0 * Math.cos(tilt);
      return [x, y, z];
    };
    const cv = CITIES.map(toVec);
    const legs = [
      [0, 1],
      [1, 2],
      [2, 3],
    ];
    let visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
    const t0 = performance.now();
    const draw = (now) => {
      requestAnimationFrame(draw);
      if (!visible || !W) return;
      const t = (now - t0) / 1000;
      const lon0 = rad(-12 + Math.sin(t * 0.18) * 14);
      const R = Math.min(W, H) * 0.44;
      const cx = W / 2;
      const cy = H / 2;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R * 1.05);
      g.addColorStop(0, 'rgba(26,102,80,0.55)');
      g.addColorStop(0.7, 'rgba(6,38,29,0.35)');
      g.addColorStop(1, 'rgba(6,38,29,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(236,220,180,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      for (const p of pts) {
        const [x, y, z] = project(p, lon0);
        if (z < -0.05) continue;
        const a = 0.12 + z * 0.55;
        ctx.fillStyle = `rgba(236,220,180,${a})`;
        ctx.fillRect(cx + x * R, cy - y * R, 1.4 + z * 0.8, 1.4 + z * 0.8);
      }
      const cycle = (t % 9) / 9;
      legs.forEach(([a, b], i) => {
        const start = i / legs.length;
        const local = Math.max(0, Math.min(1, (cycle - start * 0.75) / 0.45));
        const steps = 60;
        ctx.beginPath();
        for (let k = 0; k <= steps * local; k += 1) {
          const tt = k / steps;
          const v = slerp(cv[a], cv[b], tt);
          const lift = 1 + Math.sin(tt * Math.PI) * (i === 0 ? 0.22 : 0.06);
          const [x, y, z] = project(v, lon0);
          const X = cx + x * R * lift;
          const Y = cy - y * R * lift;
          if (z < -0.1) continue;
          if (k === 0) ctx.moveTo(X, Y);
          else ctx.lineTo(X, Y);
        }
        ctx.strokeStyle = 'rgba(214,180,101,0.95)';
        ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(214,180,101,0.8)';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;
      });
      cv.forEach((v, i) => {
        const [x, y, z] = project(v, lon0);
        if (z < 0) return;
        const X = cx + x * R;
        const Y = cy - y * R;
        const pulse = (t * 1.2 + i * 0.4) % 1;
        ctx.beginPath();
        ctx.arc(X, Y, 4 + pulse * 14, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(236,220,180,${0.6 * (1 - pulse)})`;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(X, Y, i === 0 ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = i === 2 ? '#e7cf8f' : '#fff';
        ctx.fill();
        if (i !== 1 && W > 480) {
          ctx.font = `${lang === 'ar' ? 15 : 14}px ${lang === 'ar' ? 'Amiri, serif' : '"Times New Roman", serif'}`;
          ctx.fillStyle = 'rgba(255,253,248,0.92)';
          ctx.textAlign = i === 0 ? 'right' : i === 3 ? 'left' : 'left';
          ctx.fillText(NAMES[i], X + (i === 0 ? -10 : 10), Y + (i === 3 ? -6 : 14));
        }
      });
    };
    if (!reduce) requestAnimationFrame(draw);
    else draw(performance.now());
  }

  /* ---------- Visionneuse photos et vidéos ---------- */
  const lb = $('[data-lightbox]');
  if (lb) {
    const stage = $('.lb-stage', lb);
    let group = [];
    let idx = 0;
    let lastFocus = null;
    const show = (i) => {
      idx = (i + group.length) % group.length;
      const a = group[idx];
      const cap = a.dataset.caption ? `<figcaption>${esc(a.dataset.caption)}</figcaption>` : '';
      stage.innerHTML =
        a.dataset.lb === 'video'
          ? `<video src="${esc(a.getAttribute('href'))}" ${a.dataset.poster ? `poster="${esc(a.dataset.poster)}"` : ''} controls autoplay playsinline></video>${cap}`
          : `<img src="${esc(a.getAttribute('href'))}" alt="${esc(a.dataset.caption || '')}">${cap}`;
      $('.lb-prev', lb).hidden = $('.lb-next', lb).hidden = group.length < 2;
    };
    const close = () => {
      lb.hidden = true;
      stage.innerHTML = '';
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-lb]');
      if (!a) return;
      e.preventDefault();
      lastFocus = a;
      const root = a.closest('[data-gallery]') || document;
      group = $$('[data-lb]', root);
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      show(group.indexOf(a));
      $('.lb-close', lb).focus();
    });
    $('.lb-close', lb).addEventListener('click', close);
    $('.lb-prev', lb).addEventListener('click', () => show(idx - 1));
    $('.lb-next', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', (e) => e.target === lb && close());
    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + (document.dir === 'rtl' ? -1 : 1));
      if (e.key === 'ArrowLeft') show(idx + (document.dir === 'rtl' ? 1 : -1));
    });
    let sx = 0;
    lb.addEventListener('touchstart', (e) => (sx = e.touches[0].clientX), { passive: true });
    lb.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50 && group.length > 1) show(idx + (dx < 0 ? 1 : -1) * (document.dir === 'rtl' ? -1 : 1));
    });
  }

  /* ---------- Formulaires : outils communs ---------- */
  const formData = (form) => Object.fromEntries(new FormData(form).entries());
  const setMsg = (form, text, kind) => {
    const m = $('.form-msg', form);
    if (!m) return;
    m.textContent = text || '';
    m.className = `form-msg ${kind || ''}`;
  };
  const markErrors = (form, details) => {
    $$('[aria-invalid]', form).forEach((el) => el.removeAttribute('aria-invalid'));
    Object.keys(details || {}).forEach((k) => {
      const el = form.elements[k];
      if (el && el.setAttribute) el.setAttribute('aria-invalid', 'true');
    });
  };
  const checkRequired = (form) => {
    let ok = true;
    $$('[required]', form).forEach((el) => {
      const bad = !el.value.trim() || (el.minLength > 0 && el.value.trim().length < el.minLength);
      el.toggleAttribute('aria-invalid', bad);
      if (bad) el.setAttribute('aria-invalid', 'true');
      if (bad && ok) el.focus();
      ok = ok && !bad;
    });
    return ok;
  };
  const openWa = (url) => {
    if (url) window.open(url, '_blank', 'noopener');
  };

  /* ---------- Réservation ---------- */
  $$('[data-booking]').forEach((form) => {
    const cur = form.dataset.currency || 'FCFA';
    const dep = Number(form.dataset.deposit) || 30;
    const count = form.elements.travelersCount;
    const update = () => {
      const pkg = $('input[name="packageId"]:checked', form);
      const n = Math.max(1, Math.min(60, Number(count.value) || 1));
      const total = pkg ? Number(pkg.dataset.price) * n : 0;
      $('[data-total]', form).textContent = total ? money(total, cur) : '—';
      $('[data-deposit-amount]', form).textContent = total ? money(Math.round((total * dep) / 100), cur) : '—';
    };
    form.addEventListener('change', update);
    count.addEventListener('input', update);
    $$('[data-step]', form).forEach((b) =>
      b.addEventListener('click', () => {
        count.value = Math.max(1, Math.min(60, (Number(count.value) || 1) + Number(b.dataset.step)));
        update();
      })
    );
    update();

    // Places restantes en direct
    api(`/offers/${form.dataset.offer}`)
      .then(({ data }) => {
        (data.packages || []).forEach((p) => {
          const tag = $(`[data-pkg-seats="${p._id}"]`, form);
          if (tag && p.seatsLeft != null) tag.textContent = p.soldOut ? L.sold_out : `${p.seatsLeft} ${L.seats_left}`;
          const input = $(`input[value="${p._id}"]`, form);
          if (input && p.soldOut) {
            input.disabled = true;
            input.closest('.pkg').classList.add('is-out');
          }
        });
      })
      .catch(() => {});

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!checkRequired(form)) return;
      const btn = $('button[type="submit"]', form);
      const d = formData(form);
      btn.disabled = true;
      setMsg(form, L.sending);
      try {
        const res = await api('/reservations', {
          offerId: form.dataset.offer,
          packageId: d.packageId,
          travelersCount: Number(d.travelersCount) || 1,
          fullName: d.fullName,
          phone: d.phone,
          email: d.email || '',
          message: d.message || '',
          website: d.website || '',
          lang,
        });
        const r = res.data;
        form.innerHTML = `<div class="success"><span class="tick">${ICON_CHECK}</span><h3>${esc(L.booking_done)}</h3><p>${esc(L.your_reference)}</p><p class="ref">${esc(r.reference)}</p><p>${esc(L.keep_reference)}</p><p><b>${esc(L.deposit)} :</b> ${money(r.depositDue, r.currency)} · <b>${esc(L.total)} :</b> ${money(r.total, r.currency)}</p>${
          r.whatsappUrl ? `<a class="btn btn-gold btn-block" href="${esc(r.whatsappUrl)}" target="_blank" rel="noopener">${ICON_WA}${esc(L.open_whatsapp)}</a>` : ''
        }</div>`;
        try {
          localStorage.setItem('abv-last-ref', r.reference);
        } catch {}
        openWa(r.whatsappUrl);
      } catch (err) {
        markErrors(form, err.details);
        setMsg(form, err.message || L.error_generic, 'err');
        btn.disabled = false;
      }
    });
  });

  /* ---------- Devis ---------- */
  $$('[data-quote]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!checkRequired(form)) return;
      const btn = $('button[type="submit"]', form);
      const d = formData(form);
      btn.disabled = true;
      setMsg(form, L.sending);
      try {
        const res = await api('/quotes', {
          type: d.type,
          subject: d.subject || '',
          fullName: d.fullName,
          phone: d.phone,
          email: d.email || '',
          travelers: Number(d.travelers) || 1,
          period: d.period || '',
          message: d.message || '',
          website: d.website || '',
          lang,
        });
        const r = res.data;
        form.innerHTML = `<div class="success"><span class="tick">${ICON_CHECK}</span><h3>${esc(L.quote_done)}</h3><p class="ref">${esc(r.reference)}</p>${
          r.whatsappUrl ? `<a class="btn btn-gold btn-block" href="${esc(r.whatsappUrl)}" target="_blank" rel="noopener">${ICON_WA}WhatsApp</a>` : ''
        }</div>`;
        openWa(r.whatsappUrl);
      } catch (err) {
        markErrors(form, err.details);
        setMsg(form, err.message || L.error_generic, 'err');
        btn.disabled = false;
      }
    });
  });

  /* ---------- Suivi de dossier ---------- */
  $$('[data-track]').forEach((form) => {
    const out = $('[data-track-result]');
    try {
      const last = localStorage.getItem('abv-last-ref');
      if (last && !form.elements.reference.value) form.elements.reference.value = last;
    } catch {}
    const q = new URLSearchParams(location.search);
    if (q.get('ref')) form.elements.reference.value = q.get('ref');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!checkRequired(form)) return;
      const btn = $('button[type="submit"]', form);
      const d = formData(form);
      btn.disabled = true;
      setMsg(form, L.sending);
      try {
        const { data: r } = await api('/reservations/track', { reference: d.reference.trim().toUpperCase(), phone: d.phone, lang });
        setMsg(form, '');
        const ICON_STEP = { done: ICON_CHECK, in_progress: '', todo: '', blocked: '!' };
        out.hidden = false;
        out.innerHTML = `<div class="tr-head"><div><p class="kicker">${esc(r.reference)}</p><h3>${esc(r.offer.title)} · ${esc(r.offer.package)}</h3><p>${r.offer.departureDate ? `${esc(L.departure)} : ${esc(fmtDate(r.offer.departureDate))} · ` : ''}${esc(L.travelers)} : ${r.travelersCount}</p></div><span class="pill ${r.status === 'paid' ? 'paid' : r.status === 'cancelled' ? 'cancelled' : ''}">${esc(L[`status_${r.status}`] || r.status)}</span></div>
<div class="tr-money"><div><span>${esc(L.total)}</span><b>${money(r.total, r.currency)}</b></div><div><span>${esc(L.paid)}</span><b>${money(r.amountPaid, r.currency)}</b></div><div><span>${esc(L.balance)}</span><b>${money(r.balance, r.currency)}</b></div></div>
${r.note ? `<p class="tr-note"><b>${esc(L.agency_note)} :</b>&nbsp;${esc(r.note)}</p>` : ''}
<h4 class="kicker">${esc(L.steps_title)}</h4><ol class="timeline">${r.steps
          .map(
            (s) =>
              `<li class="${esc(s.status)}"><span class="tl-dot">${ICON_STEP[s.status] || ''}</span><div><b>${esc(s.label)}</b>${s.date || s.note ? `<small>${esc([s.date ? fmtDate(s.date) : '', s.note].filter(Boolean).join(' · '))}</small>` : ''}</div></li>`
          )
          .join('')}</ol>
${r.whatsappUrl ? `<a class="btn btn-gold btn-block" style="margin-top:20px" href="${esc(r.whatsappUrl)}" target="_blank" rel="noopener">${ICON_WA}${esc(L.pay_balance)}</a>` : ''}`;
        out.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      } catch (err) {
        out.hidden = true;
        setMsg(form, err.message || L.error_generic, 'err');
      } finally {
        btn.disabled = false;
      }
    });
  });

  /* ---------- Application installable, copie et partage du lien ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  }
  let deferred = null;
  const installBtns = $$('[data-install]');
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const markInstalled = () =>
    installBtns.forEach((b) => {
      b.disabled = true;
      const s = $('span', b);
      if (s) s.textContent = L.app_installed;
    });
  if (standalone) markInstalled();
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
  });
  window.addEventListener('appinstalled', markInstalled);
  installBtns.forEach((b) =>
    b.addEventListener('click', async () => {
      const help = $('[data-app-help]');
      if (deferred) {
        deferred.prompt();
        const choice = await deferred.userChoice.catch(() => null);
        if (choice && choice.outcome === 'accepted') markInstalled();
        deferred = null;
        return;
      }
      if (help) {
        const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        help.textContent = ios ? L.ios_help : L.other_help;
        help.hidden = false;
      }
    })
  );
  const pageUrl = `${CFG.site}/${lang}/`;
  $$('[data-copy]').forEach((b) =>
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pageUrl);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = pageUrl;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      const help = $('[data-app-help]');
      if (help) {
        help.textContent = `${L.link_copied} : ${pageUrl}`;
        help.hidden = false;
      }
    })
  );
  $$('[data-share]').forEach((b) =>
    b.addEventListener('click', () => {
      if (navigator.share) navigator.share({ title: CFG.agency, url: pageUrl }).catch(() => {});
      else window.open(`https://wa.me/?text=${encodeURIComponent(`${CFG.agency} — ${pageUrl}`)}`, '_blank', 'noopener');
    })
  );
})();
