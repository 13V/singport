(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Year in the footer
  const yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Reveal on scroll
  const items = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });
  } else {
    items.forEach((el) => el.classList.add('in'));
  }

  // Pause the photo wall rows while off screen (saves battery on phones)
  const rows = $$('.wall__track');
  if (rows.length && 'IntersectionObserver' in window) {
    const wio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { e.target.style.animationPlayState = e.isIntersecting ? '' : 'paused'; });
    });
    rows.forEach((r) => wio.observe(r));
  }

  // Work filter
  const btns = $$('.filters button');
  const tiles = $$('#gallery .g');
  btns.forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    btns.forEach((x) => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    tiles.forEach((t) => t.classList.toggle('is-hidden', f !== 'all' && t.dataset.cat !== f));
  }));

  // Lightbox
  const lb = $('#lightbox');
  if (lb && typeof lb.showModal === 'function') {
    const img = $('img', lb), cap = $('.lb__cap', lb);
    tiles.forEach((t) => t.addEventListener('click', () => {
      img.src = t.dataset.full;
      img.alt = $('img', t).alt;
      cap.textContent = t.dataset.cap || '';
      lb.showModal();
    }));
    $('.lb__x', lb).addEventListener('click', () => lb.close());
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  } else {
    tiles.forEach((t) => t.addEventListener('click', () => window.open(t.dataset.full, '_blank')));
  }

  // Service links tick the matching option in the quote form
  const form = $('#quote-form');
  $$('[data-service]').forEach((a) => a.addEventListener('click', () => {
    const box = form && $(`input[name="need"][value="${a.dataset.service}"]`, form);
    if (box) box.checked = true;
  }));

  // Quote form: no server yet, so it opens a filled-in email to Signport.
  // To send straight to an inbox or CRM, set data-endpoint on the form to a URL that accepts JSON.
  if (!form) return;
  const err = $('.form__err', form);
  const done = $('.form__done', form);
  const TO = 'info@signport.com.au';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true;
    const d = new FormData(form);
    const need = d.getAll('need');
    const name = (d.get('name') || '').trim();
    const phone = (d.get('phone') || '').trim();
    $$('[required]', form).forEach((el) => el.removeAttribute('aria-invalid'));

    const missing = [];
    if (!name) { missing.push('your name'); $('[name=name]', form).setAttribute('aria-invalid', 'true'); }
    if (phone.replace(/\D/g, '').length < 8) { missing.push('a phone number'); $('[name=phone]', form).setAttribute('aria-invalid', 'true'); }
    if (missing.length) {
      err.textContent = `Please add ${missing.join(' and ')} so we can get back to you.`;
      err.hidden = false;
      $('[aria-invalid=true]', form).focus();
      return;
    }

    const data = {
      need: need.join(', ') || 'Not sure yet',
      name, phone,
      business: (d.get('business') || '').trim(),
      email: (d.get('email') || '').trim(),
      suburb: (d.get('suburb') || '').trim(),
      timing: d.get('timing') || '',
      details: (d.get('details') || '').trim(),
      page: location.href,
    };

    const endpoint = form.dataset.endpoint;
    if (endpoint) {
      const btn = $('button[type=submit]', form);
      btn.disabled = true;
      try {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error(r.status);
        $('h3', done).textContent = 'Thanks, got it.';
        $('p', done).innerHTML = 'We\'ll be in touch shortly. Need it sooner? Call <a href="tel:+61402565656">0402 56 56 56</a>.';
        done.hidden = false; done.focus();
      } catch {
        err.innerHTML = 'Sorry, that didn\'t send. Please call <a href="tel:+61402565656">0402 56 56 56</a> or email <a href="mailto:info@signport.com.au">info@signport.com.au</a>.';
        err.hidden = false;
      } finally { btn.disabled = false; }
      return;
    }

    const lines = [
      `What: ${data.need}`,
      `Name: ${data.name}`,
      data.business ? `Business: ${data.business}` : null,
      `Phone: ${data.phone}`,
      data.email ? `Email: ${data.email}` : null,
      data.suburb ? `Suburb: ${data.suburb}` : null,
      data.timing ? `When: ${data.timing}` : null,
      data.details ? `\n${data.details}` : null,
      '',
      '(Attach any photos of the vehicle, wall or shopfront to this email.)',
    ].filter((x) => x !== null);
    const subject = `Quote request: ${data.need}${data.business ? ` (${data.business})` : ''}`;
    location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    done.hidden = false;
    done.focus();
  });
})();
