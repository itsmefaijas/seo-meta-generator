/* SEO meta tag + JSON-LD builder. Browser: window.SEO. Node: require('./seo.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SEO = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function attr(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function len(s) { return Array.from(String(s || '')).length; }
  function absolute(u) { return /^https?:\/\/[^\s/]+\.[^\s]+/i.test(String(u || '').trim()); }
  /** f: {title,description,url,image,imageAlt,siteName,locale,twitter,robots,themeColor,altLangs:[{lang,url}]} */
  function tags(f) {
    var L = [];
    function meta(k, v, prop) { if (v) L.push('<meta ' + (prop ? 'property' : 'name') + '="' + k + '" content="' + attr(v) + '">'); }
    L.push('<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">');
    if (f.title) L.push('<title>' + attr(f.title) + '</title>');
    meta('description', f.description);
    if (f.robots && f.robots !== 'index, follow') meta('robots', f.robots);
    if (f.url) L.push('<link rel="canonical" href="' + attr(f.url) + '">');
    (f.altLangs || []).forEach(function (a) { if (a.lang && a.url) L.push('<link rel="alternate" hreflang="' + attr(a.lang) + '" href="' + attr(a.url) + '">'); });
    meta('theme-color', f.themeColor);
    meta('og:type', f.ogType || 'website', true); meta('og:title', f.title, true); meta('og:description', f.description, true);
    meta('og:url', f.url, true); meta('og:site_name', f.siteName, true); meta('og:locale', f.locale, true);
    if (f.image) { meta('og:image', f.image, true); meta('og:image:width', '1200', true); meta('og:image:height', '630', true); meta('og:image:alt', f.imageAlt || f.title, true); }
    meta('twitter:card', f.image ? 'summary_large_image' : 'summary'); meta('twitter:title', f.title); meta('twitter:description', f.description);
    if (f.image) meta('twitter:image', f.image);
    if (f.twitter) meta('twitter:site', '@' + String(f.twitter).replace(/^@/, ''));
    return L.join('\n');
  }
  var DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  /** b: {type,name,url,image,phone,email,street,city,region,postal,country,lat,lng,priceRange,hours:[{days:['Su',...],open,close}],sameAs:[]} */
  function jsonLd(b) {
    var o = { '@context': 'https://schema.org', '@type': b.type || 'LocalBusiness', name: b.name };
    if (b.url) o.url = b.url; if (b.image) o.image = b.image; if (b.description) o.description = b.description;
    if (b.phone) o.telephone = b.phone; if (b.email) o.email = b.email; if (b.priceRange) o.priceRange = b.priceRange;
    if (b.street || b.city || b.country) {
      o.address = { '@type': 'PostalAddress' };
      if (b.street) o.address.streetAddress = b.street; if (b.city) o.address.addressLocality = b.city; if (b.region) o.address.addressRegion = b.region;
      if (b.postal) o.address.postalCode = b.postal; if (b.country) o.address.addressCountry = b.country;
    }
    if (b.lat !== '' && b.lat != null && b.lng !== '' && b.lng != null && !isNaN(b.lat) && !isNaN(b.lng)) o.geo = { '@type': 'GeoCoordinates', latitude: Number(b.lat), longitude: Number(b.lng) };
    var full = { Mo: 'Monday', Tu: 'Tuesday', We: 'Wednesday', Th: 'Thursday', Fr: 'Friday', Sa: 'Saturday', Su: 'Sunday' };
    var hours = (b.hours || []).filter(function (h) { return h.days && h.days.length && h.open && h.close; });
    if (hours.length) o.openingHoursSpecification = hours.map(function (h) { return { '@type': 'OpeningHoursSpecification', dayOfWeek: h.days.map(function (d) { return full[d]; }), opens: h.open, closes: h.close }; });
    var same = (b.sameAs || []).filter(absolute); if (same.length) o.sameAs = same;
    return '<script type="application/ld+json">\n' + JSON.stringify(o, null, 2).replace(/</g, '\\u003c') + '\n</script>';
  }
  /** checks: [{level:'ok'|'warn'|'error', text}] */
  function check(f) {
    var out = [], tl = len(f.title), dl = len(f.description);
    out.push(!tl ? { level: 'error', text: 'Add a page title.' } : tl < 30 ? { level: 'warn', text: 'Title is short (' + tl + ' characters); 30–60 works best.' } : tl > 60 ? { level: 'warn', text: 'Title is ' + tl + ' characters; Google may cut it after about 60.' } : { level: 'ok', text: 'Title length is good (' + tl + ').' });
    out.push(!dl ? { level: 'error', text: 'Add a meta description.' } : dl < 70 ? { level: 'warn', text: 'Description is short (' + dl + '); aim for 70–160.' } : dl > 160 ? { level: 'warn', text: 'Description is ' + dl + ' characters; it may be cut after about 160.' } : { level: 'ok', text: 'Description length is good (' + dl + ').' });
    if (!f.url) out.push({ level: 'warn', text: 'Add the page URL for the canonical and og:url tags.' }); else if (!absolute(f.url)) out.push({ level: 'error', text: 'Page URL must be a full address starting with https://' });
    if (!f.image) out.push({ level: 'warn', text: 'Add a share image (1200×630) so links look good on WhatsApp, Facebook and LinkedIn.' }); else if (!absolute(f.image)) out.push({ level: 'error', text: 'Image URL must be a full address starting with https://' });
    if (f.url && /^http:\/\//i.test(f.url)) out.push({ level: 'warn', text: 'Use https:// for the page URL.' });
    return out;
  }
  function truncate(s, n) { var a = Array.from(String(s || '')); return a.length > n ? a.slice(0, n - 1).join('').trim() + '…' : a.join(''); }

  function ldScript(o) { return '<script type="application/ld+json">\n' + JSON.stringify(o, null, 2).replace(/</g, '\\u003c') + '\n</script>'; }
  /** FAQPage schema from [{ q, a }]. */
  function faqLd(list) {
    var items = (list || []).filter(function (x) { return x.q && x.a; });
    if (!items.length) return '';
    return ldScript({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(function (x) { return { '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } }; }) });
  }
  /** BreadcrumbList schema from [{ name, url }]. */
  function breadcrumbLd(items) {
    var list = (items || []).filter(function (x) { return x.name && absolute(x.url); });
    if (list.length < 2) return '';
    return ldScript({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(function (x, i) { return { '@type': 'ListItem', position: i + 1, name: x.name, item: x.url }; }) });
  }
  // Rough widths in pixels at Google's 20px title font. Close enough to warn before a title is cut.
  var NARROW = 'fijlrtI!|.,:;\'"()[] ', WIDE = 'mwMW@%', CAPS = 'ABCDEFGHKNOPQRSUVXYZ';
  function pixelWidth(s) {
    return Math.round(Array.from(String(s || '')).reduce(function (w, ch) {
      if (NARROW.indexOf(ch) >= 0) return w + 6; if (WIDE.indexOf(ch) >= 0) return w + 16; if (CAPS.indexOf(ch) >= 0) return w + 13;
      if (/[\u0600-\u06FF]/.test(ch)) return w + 9; if (/[\u0D00-\u0D7F]/.test(ch)) return w + 12; if (/\p{M}/u.test(ch)) return w;
      return w + 10;
    }, 0));
  }
  /** Where the focus keyword appears. */
  function keywordCheck(f, keyword) {
    var k = String(keyword || '').trim().toLowerCase(); if (!k) return [];
    var slug = k.replace(/\s+/g, '-');
    function has(s) { return String(s || '').toLowerCase().indexOf(k) >= 0; }
    var url = String(f.url || '').toLowerCase();
    return [
      { where: 'title', ok: has(f.title), early: has(f.title) && String(f.title).toLowerCase().indexOf(k) < 30 },
      { where: 'description', ok: has(f.description) },
      { where: 'URL', ok: url.indexOf(slug) >= 0 || url.indexOf(k.replace(/\s+/g, '')) >= 0 }
    ];
  }
  function metaContent(html, attr, key) {
    var re = new RegExp('<meta\\b[^>]*\\b' + attr + '\\s*=\\s*["\']' + key.replace(/[:.]/g, '\\$&') + '["\'][^>]*>', 'i'), m = re.exec(html);
    if (!m) return null; var c = /\bcontent\s*=\s*("([^"]*)"|'([^']*)')/i.exec(m[0]); return c ? (c[2] != null ? c[2] : c[3]) : '';
  }
  function decodeEnt(s) { return s == null ? s : String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); }
  /** Read the tags from a page's HTML source and list what is missing. */
  function audit(html) {
    var h = String(html || ''), t = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(h), can = /<link\b[^>]*rel=["']canonical["'][^>]*>/i.exec(h);
    var f = {
      title: t ? decodeEnt(t[1].trim()) : '', description: decodeEnt(metaContent(h, 'name', 'description') || ''),
      url: can ? decodeEnt((/href=["']([^"']*)["']/i.exec(can[0]) || [])[1] || '') : '', image: decodeEnt(metaContent(h, 'property', 'og:image') || ''),
      ogTitle: metaContent(h, 'property', 'og:title'), twitterCard: metaContent(h, 'name', 'twitter:card'), viewport: metaContent(h, 'name', 'viewport'),
      robots: metaContent(h, 'name', 'robots'), lang: (/<html\b[^>]*\blang=["']([^"']+)["']/i.exec(h) || [])[1] || '', jsonLd: (h.match(/<script[^>]*application\/ld\+json/gi) || []).length,
      h1: (h.match(/<h1\b/gi) || []).length
    };
    var issues = check(f).filter(function (x) { return x.level !== 'ok'; });
    if (!f.ogTitle) issues.push({ level: 'warn', text: 'No og:title, so share cards fall back to the page title or nothing.' });
    if (!f.twitterCard) issues.push({ level: 'warn', text: 'No twitter:card tag.' });
    if (!f.viewport) issues.push({ level: 'error', text: 'No viewport tag, so phones show the desktop layout.' });
    if (!f.lang) issues.push({ level: 'warn', text: 'The <html> tag has no lang attribute.' });
    if (f.robots && /noindex/i.test(f.robots)) issues.push({ level: 'error', text: 'robots says noindex: Google will not list this page.' });
    if (/<body/i.test(h) && f.h1 !== 1) issues.push({ level: 'warn', text: f.h1 ? 'The page has ' + f.h1 + ' main headings (h1); one is clearer.' : 'The page has no main heading (h1).' });
    if (!f.jsonLd) issues.push({ level: 'warn', text: 'No structured data (JSON-LD).' });
    return { found: f, issues: issues };
  }
  /** sitemap.xml for a list of page URLs. */
  function sitemap(urls, lastmod) {
    var list = (urls || []).map(function (u) { return String(u).trim(); }).filter(absolute);
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + list.map(function (u) { return '  <url>\n    <loc>' + attr(u) + '</loc>' + (lastmod ? '\n    <lastmod>' + lastmod + '</lastmod>' : '') + '\n  </url>'; }).join('\n') + (list.length ? '\n' : '') + '</urlset>\n';
  }
  function robotsTxt(siteUrl, blockAll) {
    var base = String(siteUrl || '').replace(/\/+$/, '');
    return 'User-agent: *\n' + (blockAll ? 'Disallow: /' : 'Allow: /') + '\n' + (absolute(base) ? '\nSitemap: ' + base + '/sitemap.xml\n' : '');
  }

  return { faqLd: faqLd, breadcrumbLd: breadcrumbLd, pixelWidth: pixelWidth, keywordCheck: keywordCheck, audit: audit, sitemap: sitemap, robotsTxt: robotsTxt, tags: tags, jsonLd: jsonLd, check: check, truncate: truncate, len: len, DAYS: DAYS };
});
