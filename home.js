// steady.chat homepage. The page reads fully without this file; it adds the parts you can try.
{
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const format = (n) => Math.round(n).toLocaleString('en-US');

  // Play Console shows two names for each install: the source, which is the launch site that sent
  // this visitor (steady.chat/?ref=peerlist), and the campaign, which is the headline they saw.
  const ref = new URLSearchParams(location.search).get('ref');
  const source = ref && /^[a-z0-9-]{1,40}$/i.test(ref) ? `utm_source=${ref.toLowerCase()}&utm_medium=launch` : 'utm_source=steady.chat&utm_medium=website';
  const from = encodeURIComponent(`${source}&utm_campaign=${document.documentElement.dataset.headline}`);
  for (const a of $$('a[href^="https://play.google.com/"]')) a.href = `${a.href.split('&referrer=')[0]}&referrer=${from}`;

  const setRings = (svg, [kcal, protein, meals]) => {
    const to = { cal: kcal / 2750, pro: protein / 105, meal: meals / 3 };
    for (const [name, part] of Object.entries(to)) $(`.arc.${name}`, svg).style.setProperty('--to', Math.min(1, part) * 100);
    svg.setAttribute('aria-label', `Rings: ${format(kcal)} of 2,750 kcal, ${protein} of 105 g protein, ${meals} of 3 meals`);
  };

  // First screen: one tap logs lunch.
  const app = $('.app'), caption = $('#caption');
  const usual = $('#usual'), logged = $('#logged'), log = $('#log'), undo = $('#undo');
  let frame;
  const count = (t) => {
    const e = 1 - (1 - t) ** 3;
    $('#to-go').textContent = format(2212 - 679 * e);
    $('#protein').textContent = Math.round(23 + 22 * e);
    $('#lunch').textContent = format(679 * e);
  };
  const setLunch = (on) => {
    cancelAnimationFrame(frame);
    usual.hidden = on;
    logged.hidden = !on;
    app.classList.toggle('is-logged', on);
    $('#meals').textContent = on ? 3 : 2;
    $('#meals-check').toggleAttribute('hidden', !on);
    setRings($('.rings', app), on ? [1217, 45, 3] : [538, 23, 2]);
    caption.textContent = on ? 'Logged. One tap, that was it.' : 'Try it. Tap your usual lunch.';
    if (on) $('#demo-join').hidden = false;
    (on ? undo : log).focus({ preventScroll: true });
    if (!on || still.matches) return count(on ? 1 : 0);
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 600));
      count(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  caption.textContent = 'Try it. Tap your usual lunch.';
  log.addEventListener('click', () => setLunch(true));
  undo.addEventListener('click', () => setLunch(false));

  // Three ways to log the same lunch.
  const ways = $$('.way');
  for (const way of ways) {
    way.addEventListener('click', () => {
      for (const w of ways) w.setAttribute('aria-pressed', w === way);
      for (const picture of $$('[data-way]', $('.said'))) picture.toggleAttribute('hidden', picture.dataset.way !== way.value);
      $('#words').textContent = way.value === 'photo' ? '“3 roti, 1 katori dal, 1 katori chawal, 1 katori dahi”' : '“3 roti, dal, rice, dahi”';
    });
  }

  // The day: it follows the scroll until someone taps a time.
  const day = $('.day-card'), dayRings = $('.rings', day), times = $$('.time', day);
  let step = 3, tapped = false;
  const setTime = (i) => {
    if (i === step) return;
    step = i;
    const [kcal, protein, meals] = times[i].value.split(',').map(Number);
    times.forEach((t, n) => t.setAttribute('aria-pressed', n === i));
    setRings(dayRings, [kcal, protein, meals]);
    const left = 2750 - kcal;
    $('#day-kcal').textContent = left >= 0 ? format(left) : `+${format(-left)}`;
    $('#day-label').textContent = left >= 0 ? 'kcal to go' : 'kcal past target';
    $('#day-protein').textContent = `${protein} g`;
  };
  times.forEach((t, i) => t.addEventListener('click', () => {
    tapped = true;
    setTime(i);
    $('#day-status').textContent = `${$('small', t).textContent}: ${$('#day-kcal').textContent} ${$('#day-label').textContent}, ${$('#day-protein').textContent} protein`;
  }));
  // How far up the screen the middle of the rings is when each time starts (1 is the bottom edge).
  const starts = [Infinity, 0.92, 0.8, 0.68, 0.3, 0.16];
  let waiting = false;
  const follow = () => {
    waiting = false;
    if (tapped || still.matches) return;
    const box = dayRings.getBoundingClientRect();
    const at = (box.top + box.height / 2) / innerHeight;
    setTime(starts.findLastIndex((s) => at <= s));
  };
  if ('findLastIndex' in Array.prototype) {
    addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(follow); } }, { passive: true });
    follow();
  }

  // The rice: change its weight, then undo.
  const rice = $('#rice');
  rice.addEventListener('click', () => {
    const heavy = rice.getAttribute('data-heavy') !== 'yes';
    rice.setAttribute('data-heavy', heavy ? 'yes' : 'no');
    rice.textContent = heavy ? 'Undo' : 'Change weight to 190 g';
    $('#rice-g').textContent = heavy ? '190 g' : '130 g';
    $('#rice-kcal').textContent = heavy ? '247 kcal' : '169 kcal';
    $('#rice-protein').textContent = heavy ? '5 g' : '3 g';
    $('#rice-edited').hidden = !heavy;
  });
}
