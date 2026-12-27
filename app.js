(function () {
  'use strict';
  var S = window.SEO, $ = function (id) { return document.getElementById(id); }, KEY = 'seo-meta-v1';
  var ids = ['title', 'siteName', 'description', 'url', 'image', 'locale', 'twitter', 'themeColor', 'robots', 'arUrl', 'useLd', 'type', 'phone', 'street', 'city', 'country', 'lat', 'lng', 'priceRange', 'open', 'close', 'sameAs', 'keyword', 'faq', 'crumbs', 'pages', 'lastmod'];
  var DEF_DAYS = ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th'];
  S.DAYS.forEach(function (d) { var l = document.createElement('label'), c = document.createElement('input'); c.type = 'checkbox'; c.value = d; c.checked = DEF_DAYS.indexOf(d) >= 0; c.onchange = render; l.appendChild(c); l.appendChild(document.createTextNode(' ' + d)); $('days').appendChild(l); });
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) { ids.forEach(function (k) { if (s[k] != null) { if ($(k).type === 'checkbox') $(k).checked = s[k]; else $(k).value = s[k]; } }); if (s.days) Array.prototype.forEach.call($('days').querySelectorAll('input'), function (c) { c.checked = s.days.indexOf(c.value) >= 0; }); } } catch (e) {}
  function v(k) { return $(k).type === 'checkbox' ? $(k).checked : $(k).value.trim(); }
  function render() {
    var st = {}; ids.forEach(function (k) { st[k] = v(k); });
    var days = Array.prototype.filter.call($('days').querySelectorAll('input'), function (c) { return c.checked; }).map(function (c) { return c.value; });
    st.days = days; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    var f = { title: st.title, description: st.description, url: st.url, image: st.image, siteName: st.siteName, locale: st.locale, twitter: st.twitter, themeColor: st.themeColor, robots: st.robots, altLangs: st.arUrl ? [{ lang: 'en', url: st.url }, { lang: 'ar', url: st.arUrl }, { lang: 'x-default', url: st.url }] : [] };
    var out = S.tags(f);
    if (st.useLd) out += '\n' + S.jsonLd({ type: st.type, name: st.siteName || st.title, url: st.url, image: st.image, description: st.description, phone: st.phone, street: st.street, city: st.city, country: st.country.toUpperCase(), lat: st.lat, lng: st.lng, priceRange: st.priceRange, hours: [{ days: days, open: st.open, close: st.close }], sameAs: st.sameAs.split(/\s+/) });
    function pairs(txt) { return String(txt || '').split(/\r?\n/).map(function (l) { var i = l.indexOf('|'); return i < 0 ? null : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }).filter(function (x) { return x && x[0] && x[1]; }); }
    var faq = S.faqLd(pairs(st.faq).map(function (p) { return { q: p[0], a: p[1] }; })), bc = S.breadcrumbLd(pairs(st.crumbs).map(function (p) { return { name: p[0], url: p[1] }; }));
    if (faq) out += '\n' + faq; if (bc) out += '\n' + bc;
    $('out').textContent = out;
    renderSitemap(st);
    var ul = $('checks'); ul.textContent = '';
    var checks = S.check(f), px = S.pixelWidth(st.title);
    if (st.title) checks.push(px > 580 ? { level: 'warn', text: 'The title is about ' + px + ' px wide; Google cuts titles near 580 px.' } : { level: 'ok', text: 'The title is about ' + px + ' px wide, under Google\'s limit of about 580 px.' });
    S.keywordCheck(f, st.keyword).forEach(function (k) { checks.push({ level: k.ok ? 'ok' : 'warn', text: k.ok ? 'The keyword is in the ' + k.where + (k.where === 'title' && !k.early ? ', but late; move it nearer the start.' : '.') : 'The keyword is not in the ' + k.where + '.' }); });
    checks.forEach(function (c) { var li = document.createElement('li'); li.className = c.level; li.textContent = c.text; ul.appendChild(li); });
    var host = ''; try { host = new URL(st.url).host; } catch (e) { host = st.url; }
    $('sU').textContent = host; $('sT').textContent = S.truncate(st.title, 60); $('sD').textContent = S.truncate(st.description, 158);
    $('cS').textContent = host; $('cH').textContent = S.truncate(st.title, 70); $('cP').textContent = S.truncate(st.description, 110);
    var img = $('cImg'); if (/^https?:\/\//.test(st.image)) { img.style.backgroundImage = 'url("' + st.image.replace(/["\\]/g, '') + '")'; img.textContent = ''; } else { img.style.backgroundImage = ''; img.textContent = 'No image'; }
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function renderSitemap(st) { var list = st.pages.split(/\s+/).filter(Boolean); $('smOut').textContent = list.length ? S.sitemap(list, st.lastmod ? today() : '') + '\n' + S.robotsTxt(st.url) : ''; }
  function download(name, text, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  $('dlHead').onclick = function () { download('head.html', $('out').textContent + '\n', 'text/html'); };
  $('dlSitemap').onclick = function () { download('sitemap.xml', S.sitemap(v('pages').split(/\s+/).filter(Boolean), v('lastmod') ? today() : ''), 'application/xml'); };
  $('dlRobots').onclick = function () { download('robots.txt', S.robotsTxt(v('url')), 'text/plain'); };
  var lastAudit = null;
  $('auditBtn').onclick = function () {
    var a = lastAudit = S.audit($('auditIn').value), ul = $('auditList'); ul.textContent = '';
    $('auditSum').textContent = !$('auditIn').value.trim() ? 'Paste the page source first.' : a.issues.length ? a.issues.length + ' thing(s) to fix.' : 'Everything this page checks looks good.';
    a.issues.forEach(function (c) { var li = document.createElement('li'); li.className = c.level; li.textContent = c.text; ul.appendChild(li); });
  };
  $('auditUse').onclick = function () {
    if (!lastAudit) $('auditBtn').onclick(); var f = lastAudit.found;
    if (f.title) $('title').value = f.title; if (f.description) $('description').value = f.description; if (f.url) $('url').value = f.url; if (f.image) $('image').value = f.image;
    render(); $('title').scrollIntoView({ behavior: 'smooth' });
  };
  ids.forEach(function (k) { $(k).addEventListener('input', render); $(k).addEventListener('change', render); });
  $('copy').onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText($('out').textContent); $('copy').textContent = 'Copied'; };
  render();
})();
