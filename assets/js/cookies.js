/* Cookie consent: panel on the first visit, settings dialog, and the measuring tools started only after consent.
   Nothing is loaded from other servers before the visitor agrees, and nothing at all while GTM is empty.
   Before launch: put the Google Tag Manager container ID into GTM. In the container, Google Analytics 4 must require
   analytics_storage and the LinkedIn Insight Tag must require ad_storage (consent settings of each tag).
   When a tool is added, update LIST and both policies and raise VERSION: visitors are then asked again. */
(() => {
  const GTM = '';
  const VERSION = 1, NAME = 'cl_consent', DAYS = 365;
  const cs = document.documentElement.lang === 'cs';
  const T = (en, c) => cs ? c : en;
  const root = document.currentScript ? new URL('../../', document.currentScript.src).pathname : '/';
  const page = s => root + (cs ? 'cs/' : '') + s + '/';

  const month = n => T(n + ' months', n < 5 ? n + ' měsíce' : n + ' měsíců'), day = n => T(n + (n === 1 ? ' day' : ' days'), n === 1 ? '1 den' : n + ' dní');
  const LI = 'LinkedIn', year = T('1 year', '1 rok'), years = T('2 years', '2 roky'), match = T('matching visitors with LinkedIn ads', 'přiřazení návštěvníka k reklamám na LinkedInu');
  // name, provider, purpose, duration. Sources: Google Analytics help (cookie usage), LinkedIn cookie table.
  const LIST = {
    n: [[NAME, 'Channel Lab', T('remembers your choice', 'pamatuje si vaši volbu'), month(12)],
        ['mgq', 'Channel Lab', T('keeps the menu closed after a click', 'po kliknutí drží menu zavřené'), T('until the tab is closed', 'do zavření karty')]],
    a: [['_ga', 'Google', T('distinguishes visitors', 'rozlišuje návštěvníky'), years],
        ['_ga_*', 'Google', T('keeps the state of the visit', 'udržuje stav návštěvy'), years]],
    m: [['li_fat_id', LI, T('measures conversions and campaigns', 'měří konverze a kampaně'), day(30)],
        ['li_giant', LI, T('measures conversions', 'měří konverze'), day(7)],
        ['ln_or', LI, T('checks whether analytics can run', 'ověřuje, zda může běžet analytika'), day(1)],
        ['ar_debug', LI, T('attributes conversions to ads', 'přiřazuje konverze k reklamám'), T('until the browser is closed', 'do zavření prohlížeče')],
        ['li_sugr', LI, match, day(90)],
        ['UserMatchHistory', LI, match, day(30)],
        ['AnalyticsSyncHistory', LI, T('records the last synchronization', 'zaznamenává poslední synchronizaci'), day(30)],
        ['lms_ads, lms_analytics', LI, T('identifies LinkedIn members for ads and analytics', 'rozpoznává členy LinkedInu pro reklamu a analytiku'), day(30)],
        ['bcookie', LI, T('identifies the browser, detects abuse', 'rozpoznává prohlížeč, odhaluje zneužití'), year],
        ['lidc', LI, T('selects the data center', 'vybírá datové centrum'), T('24 hours', '24 hodin')],
        ['li_gc, li_mc', LI, T('stores consent on LinkedIn', 'ukládá souhlas na LinkedInu'), month(6)]]
  };

  const read = () => {
    const m = document.cookie.match(new RegExp('(?:^|; )' + NAME + '=v(\\d+)a([01])m([01])'));
    return m && +m[1] === VERSION ? { a: +m[2], m: +m[3] } : null;
  };
  const put = (name, value, age, domain) => {
    document.cookie = `${name}=${value}; path=/; max-age=${age}; SameSite=Lax` + (domain ? '; domain=' + domain : '') + (location.protocol === 'https:' ? '; Secure' : '');
  };

  function gtag() { window.dataLayer.push(arguments); }
  let running = false;
  function measure(c) {
    if (!GTM || !(c.a || c.m || running)) return;
    window.dataLayer = window.dataLayer || [];
    const g = v => v ? 'granted' : 'denied';
    gtag('consent', running ? 'update' : 'default', { analytics_storage: g(c.a), ad_storage: g(c.m), ad_user_data: g(c.m), ad_personalization: g(c.m) });
    if (running) return;
    running = true;
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM;
    document.head.append(s);
  }
  // consent withdrawn: our copies of the cookies go away and the page starts again without the tools
  function clean(names) {
    const host = location.hostname.split('.');
    document.cookie.split('; ').map(x => x.split('=')[0]).filter(n => names.test(n)).forEach(n => {
      put(n, '', 0);
      for (let i = 0; i < host.length - 1; i++) put(n, '', 0, '.' + host.slice(i).join('.'));
    });
  }
  function save(a, m) {
    const was = read() || { a: 0, m: 0 };
    put(NAME, `v${VERSION}a${+a}m${+m}`, DAYS * 86400);
    if (dlg && dlg.open) dlg.close();
    if (bar) { bar.remove(); bar = null; }
    const less = (was.a && !a) || (was.m && !m);
    if (was.a && !a) clean(/^_ga/);
    if (was.m && !m) clean(/^(li_|ln_or|ar_debug)/);
    if (less && running) location.reload(); else measure({ a, m });
  }

  /* ---------- panel */
  let bar = null, dlg = null;
  function panel() {
    bar = document.createElement('div');
    bar.className = 'ck'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-labelledby', 'ck-t');
    bar.innerHTML = `<h2 id="ck-t">${T('We use cookies', 'Používáme cookies')}</h2>
      <p>${T('We use cookies to ensure the website works properly and, with your consent, to measure website traffic and evaluate marketing activities. You can change your preferences at any time in cookie settings.',
        'Cookies používáme k\u00a0zajištění fungování webu a\u00a0na základě vašeho souhlasu také k\u00a0měření návštěvnosti a\u00a0vyhodnocování marketingu. Svou volbu můžete kdykoli změnit v\u00a0nastavení cookies.')}</p>
      <div class="ck-b"><button type="button" class="btn ck-o" data-ck-set="00">${T('Reject', 'Odmítnout')}</button><button type="button" class="btn" data-ck-set="11">${T('Accept', 'Přijmout')}</button></div>
      <p class="ck-l"><a href="${page('cookies')}" data-ck aria-haspopup="dialog">${T('Cookie settings', 'Nastavení cookies')}</a><a href="${page('privacy')}">${T('Privacy policy', 'Zásady ochrany osobních údajů')}</a></p>`;
    const skip = document.querySelector('.skip-link');
    if (skip) skip.after(bar); else document.body.prepend(bar);
  }

  /* ---------- settings */
  function settings() {
    if (!dlg) {
      const table = k => `<details><summary>${T('List of cookies', 'Seznam cookies')}</summary><ul>${LIST[k].map(([n, p, u, d]) => `<li><b>${n}</b><span>${p}: ${u}</span><span>${d}</span></li>`).join('')}</ul></details>`;
      const group = (k, h, d, on) => `<section><div class="ck-h"><h3 id="ck-${k}">${h}</h3>${on ? `<span>${T('Always active', 'Vždy aktivní')}</span>`
        : `<input type="checkbox" role="switch" name="${k}" aria-labelledby="ck-${k}">`}</div><p>${d}</p>${table(k)}</section>`;
      dlg = document.createElement('dialog');
      dlg.className = 'ck-d'; dlg.setAttribute('aria-labelledby', 'ck-dt');
      dlg.innerHTML = `<form method="dialog"><button class="ck-x" type="submit" aria-label="${T('Close', 'Zavřít')}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button></form>
        <h2 id="ck-dt" tabindex="-1">${T('Cookie settings', 'Nastavení cookies')}</h2>
        ${group('n', T('Necessary', 'Nezbytné'), T('Needed for the basic functioning and security of the website. Used without consent.', 'Jsou potřebné pro základní fungování a\u00a0zabezpečení webu. Používají se bez souhlasu.'), true)}
        ${group('a', T('Analytics', 'Analytické'), T('Google Analytics 4 measures traffic and how the website is used.', 'Google Analytics 4 měří návštěvnost a\u00a0používání webu.'))}
        ${group('m', T('Marketing', 'Marketingové'), T('The LinkedIn Insight Tag measures traffic and the effectiveness of campaigns on LinkedIn.', 'LinkedIn Insight Tag měří návštěvnost a\u00a0účinnost kampaní na LinkedInu.'))}
        <div class="ck-b"><button type="button" class="btn ck-o" data-ck-set="00">${T('Reject', 'Odmítnout')}</button><button type="button" class="btn ck-o" data-ck-set="11">${T('Accept', 'Přijmout')}</button><button type="button" class="btn" data-ck-set="">${T('Save choice', 'Uložit volbu')}</button></div>
        <p class="ck-l"><a href="${page('cookies')}">${T('Cookie policy', 'Zásady používání cookies')}</a><a href="${page('privacy')}">${T('Privacy policy', 'Zásady ochrany osobních údajů')}</a></p>`;
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
      document.body.append(dlg);
    }
    const c = read() || { a: 0, m: 0 };
    ['a', 'm'].forEach(k => { dlg.querySelector(`[name=${k}]`).checked = !!c[k]; });
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0; dlg.querySelector('h2').focus({ preventScroll: true });
  }

  document.addEventListener('click', e => {
    const open = e.target.closest('[data-ck]'), set = e.target.closest('[data-ck-set]');
    if (open) { e.preventDefault(); settings(); }
    if (set) {
      const v = set.dataset.ckSet, on = k => dlg.querySelector(`[name=${k}]`).checked;
      if (v) save(+v[0], +v[1]); else save(+on('a'), +on('m'));
    }
  });
  const c = read();
  if (c) measure(c); else panel();
})();
