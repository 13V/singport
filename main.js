(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  const yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Header shadow once the page scrolls
  const header = $('[data-header]');
  const onScroll = () => header && header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const mnav = $('[data-mobile-nav]');
  const openBtn = $('[data-menu-open]');
  const setMenu = (open) => {
    if (!mnav) return;
    mnav.hidden = !open;
    openBtn.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('a', mnav).focus(); else openBtn.focus({ preventScroll: true });
  };
  if (openBtn) openBtn.addEventListener('click', () => setMenu(true));
  if (mnav) {
    $('[data-menu-close]', mnav).addEventListener('click', () => setMenu(false));
    $$('a', mnav).forEach((a) => a.addEventListener('click', () => { mnav.hidden = true; openBtn.setAttribute('aria-expanded', false); document.body.style.overflow = ''; }));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mnav.hidden) setMenu(false); });
  }

  // "Your name on the ___": cycle through what Signport signs
  const words = [
    ['van', 'Full wraps and signwriting'], ['ute', 'Doors, tailgates and canopies'], ['truck', 'Fleet graphics and decals'],
    ['shopfront', 'Fascias and illuminated letters'], ['window', 'Window skins and frosting'], ['wall', 'Office and feature walls'],
    ['trailer', 'Food trailers and caravans'], ['flag', 'Feather flags and banners'], ['skip bin', 'Bin and plant branding'],
  ];
  const swap = $('[data-word-swap] .swap__in');
  const label = $('[data-word-label]');
  if (swap && label && !calm) {
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      i = (i + 1) % words.length;
      swap.classList.remove('in');
      swap.classList.add('out');
      label.classList.add('fade');
      setTimeout(() => {
        swap.textContent = words[i][0];
        label.textContent = words[i][1];
        swap.classList.remove('out');
        swap.classList.add('in');
        label.classList.remove('fade');
      }, 340);
    }, 2400);
  }

  // Reveal on scroll
  const rv = $$('.section-head, .showcase, .collage, .jobs li, .how__intro, .trades li, .track, .route, .split__photo, .quote, .ticket');
  if ('IntersectionObserver' in window && !calm) {
    rv.forEach((el) => el.classList.add('rv'));
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    rv.forEach((el, n) => { el.style.transitionDelay = `${(n % 3) * 80}ms`; io.observe(el); });
  }

  // Pause the photo wall and marquee while off screen
  const loops = $$('.wall__track, .marquee__track');
  if (loops.length && 'IntersectionObserver' in window) {
    const lio = new IntersectionObserver((entries) => entries.forEach((e) => {
      e.target.style.animationPlayState = e.isIntersecting ? '' : 'paused';
    }));
    loops.forEach((r) => lio.observe(r));
  }

  // What we make: one service open at a time, its photos on the stage
  const show = $('[data-showcase]');
  if (show) {
    const items = $$('.svc', show), slides = $$('.stage__slide', show);
    const wide = matchMedia('(min-width: 1021px)');
    const open = (i, toggle) => {
      const closing = toggle && !wide.matches && items[i].classList.contains('is-on');
      items.forEach((el, n) => {
        const on = !closing && n === i;
        el.classList.toggle('is-on', on);
        $('.svc__head', el).setAttribute('aria-expanded', on);
      });
      slides.forEach((el, n) => el.classList.toggle('is-on', n === i));
    };
    items.forEach((el, i) => {
      $('.svc__head', el).addEventListener('click', () => open(i, true));
      el.addEventListener('mouseenter', () => { if (wide.matches && matchMedia('(hover: hover)').matches) open(i); });
    });
  }

  // Process track fills as you scroll past it
  const track = $('[data-track]');
  if (track) {
    const steps = $$('.track__steps li', track);
    const line = $('.track__line', track);
    const tick = () => {
      const r = track.getBoundingClientRect();
      const p = calm ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.25)));
      line.style.setProperty('--p', p.toFixed(3));
      steps.forEach((li, n) => li.classList.toggle('is-done', p >= n / (steps.length - 1) - 0.02));
    };
    addEventListener('scroll', tick, { passive: true });
    addEventListener('resize', tick);
    tick();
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
