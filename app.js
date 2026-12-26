(function () {
  'use strict';
  var S = window.SEO, $ = function (id) { return document.getElementById(id); }, KEY = 'seo-meta-v1';
  var ids = ['title', 'siteName', 'description', 'url', 'image', 'locale', 'twitter', 'themeColor', 'robots', 'arUrl', 'useLd', 'type', 'phone', 'street', 'city', 'country', 'lat', 'lng', 'priceRange', 'open', 'close', 'sameAs'];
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
    $('out').textContent = out;
    var ul = $('checks'); ul.textContent = '';
    S.check(f).forEach(function (c) { var li = document.createElement('li'); li.className = c.level; li.textContent = c.text; ul.appendChild(li); });
    var host = ''; try { host = new URL(st.url).host; } catch (e) { host = st.url; }
    $('sU').textContent = host; $('sT').textContent = S.truncate(st.title, 60); $('sD').textContent = S.truncate(st.description, 158);
    $('cS').textContent = host; $('cH').textContent = S.truncate(st.title, 70); $('cP').textContent = S.truncate(st.description, 110);
    var img = $('cImg'); if (/^https?:\/\//.test(st.image)) { img.style.backgroundImage = 'url("' + st.image.replace(/["\\]/g, '') + '")'; img.textContent = ''; } else { img.style.backgroundImage = ''; img.textContent = 'No image'; }
  }
  ids.forEach(function (k) { $(k).addEventListener('input', render); $(k).addEventListener('change', render); });
  $('copy').onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText($('out').textContent); $('copy').textContent = 'Copied'; };
  render();
})();
