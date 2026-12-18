/* Tally website: shared behaviour. Loaded on every page (the footer partial adds the script tag).
   MIT License, Copyright (c) 2026 Daniel Brady.
   Page-only scripts (figures, scroll-in effects) stay in the page's own <script>. */
(function () {
  /* keep web addresses clean without .html when served over HTTP(S) */
  if (/^https?:$/.test(location.protocol) && /\.html$/i.test(location.pathname)) {
    const cleanPath = location.pathname.replace(/\/(index|oscail)\.html$/i, '/').replace(/\.html$/i, '');
    try { history.replaceState(null, '', cleanPath + location.search + location.hash); } catch (_) {}
  }

  const nav = document.querySelector('.nav');
  if (!nav) return;
  const mark = nav.querySelector('.navmark'), mb = document.getElementById('menuBtn'), links = document.getElementById('navLinks');

  /* mobile menu: the button opens and closes the link list; choosing a link closes it */
  if (mb && links) {
    const closeMenu = () => { nav.classList.remove('openmenu'); mb.setAttribute('aria-expanded', 'false'); };
    mb.addEventListener('click', () => mb.setAttribute('aria-expanded', String(nav.classList.toggle('openmenu'))));
    links.addEventListener('click', closeMenu);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('openmenu')) { closeMenu(); mb.focus(); } });
    document.addEventListener('click', e => { if (nav.classList.contains('openmenu') && !links.contains(e.target) && !mb.contains(e.target)) closeMenu(); });
  }

  /* software menu (desktop): the small arrow opens and closes it; it also opens on hover and keyboard focus (CSS) */
  const dd = nav.querySelector('.dd'), ddb = dd && dd.querySelector('.ddb');
  if (dd && ddb) {
    const setDd = on => { dd.classList.toggle('open', on); ddb.setAttribute('aria-expanded', String(on)); };
    ddb.addEventListener('click', e => { e.stopPropagation(); setDd(!dd.classList.contains('open')); });
    document.addEventListener('click', e => { if (!dd.contains(e.target)) setDd(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && dd.classList.contains('open')) { setDd(false); ddb.focus(); } });
  }

  /* one logo at a time: where a page has a large landing logo (id="heroMark") the bar's wordmark appears once
     that logo has scrolled away; on every other page the bar's wordmark is shown at once */
  const hero = document.getElementById('heroMark');
  const show = on => { nav.classList.toggle('brand', on); if (mark) mark.tabIndex = on ? 0 : -1; };
  if (hero && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => show(!e.isIntersecting), { rootMargin: '-76px 0px 0px 0px' }).observe(hero);
  else show(true);
})();
