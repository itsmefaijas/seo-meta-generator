const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../seo.js');

test('tags are escaped and complete', () => {
  const t = S.tags({ title: 'Tom & "Jerry" <Shop>', description: 'd', url: 'https://x.om/', image: 'https://x.om/og.png', twitter: '@x', locale: 'en_OM', altLangs: [{ lang: 'ar', url: 'https://x.om/ar/' }] });
  assert.match(t, /<title>Tom &amp; &quot;Jerry&quot; &lt;Shop&gt;<\/title>/);
  assert.match(t, /<meta property="og:image" content="https:\/\/x.om\/og.png">/);
  assert.match(t, /<meta name="twitter:card" content="summary_large_image">/);
  assert.match(t, /hreflang="ar"/);
  assert.match(t, /twitter:site" content="@x"/);
  assert.doesNotMatch(S.tags({ title: 'a', robots: 'index, follow' }), /robots/);
});

test('json-ld', () => {
  const j = S.jsonLd({ type: 'AutoRepair', name: 'Garage', phone: '+968 9123 4567', city: 'Sohar', country: 'OM', lat: '24.34', lng: '56.73', hours: [{ days: ['Su', 'Mo'], open: '08:00', close: '18:00' }], sameAs: ['https://instagram.com/g', 'bad'] });
  const o = JSON.parse(j.replace(/^<script[^>]*>|<\/script>$/g, ''));
  assert.equal(o['@type'], 'AutoRepair'); assert.equal(o.address.addressLocality, 'Sohar'); assert.equal(o.geo.latitude, 24.34);
  assert.deepEqual(o.openingHoursSpecification[0].dayOfWeek, ['Sunday', 'Monday']); assert.deepEqual(o.sameAs, ['https://instagram.com/g']);
  assert.ok(!S.jsonLd({ name: '</script><x>' }).includes('</script><x>'));
});

test('checks', () => {
  const c = S.check({ title: 'Short', description: '', url: 'x.com', image: '' });
  assert.deepEqual(c.map(x => x.level), ['warn', 'error', 'error', 'warn']);
  assert.equal(S.check({ title: 'A'.repeat(45), description: 'B'.repeat(100), url: 'https://a.com', image: 'https://a.com/i.png' }).every(x => x.level === 'ok'), true);
  assert.equal(S.truncate('abcdef', 4), 'abc…');
});

test('FAQ and breadcrumb schema', () => {
  const f = JSON.parse(S.faqLd([{ q: 'Open Friday?', a: 'From 4 PM.' }, { q: 'x', a: '' }]).replace(/^<script[^>]*>|<\/script>$/g, ''));
  assert.equal(f['@type'], 'FAQPage'); assert.equal(f.mainEntity.length, 1); assert.equal(f.mainEntity[0].acceptedAnswer.text, 'From 4 PM.');
  assert.equal(S.faqLd([]), '');
  const b = JSON.parse(S.breadcrumbLd([{ name: 'Home', url: 'https://a.om/' }, { name: 'AC repair', url: 'https://a.om/ac/' }]).replace(/^<script[^>]*>|<\/script>$/g, ''));
  assert.deepEqual(b.itemListElement.map(x => x.position), [1, 2]);
  assert.equal(S.breadcrumbLd([{ name: 'Home', url: 'https://a.om/' }]), '');
});

test('pixel width and keyword', () => {
  assert.ok(S.pixelWidth('WWWW') > S.pixelWidth('iiii'));
  assert.ok(S.pixelWidth('A'.repeat(60)) > 580);
  const k = S.keywordCheck({ title: 'Car AC repair in Sohar', description: 'Fast car ac repair.', url: 'https://a.om/car-ac-repair' }, 'car ac repair');
  assert.deepEqual(k.map(x => x.ok), [true, true, true]); assert.equal(k[0].early, true);
  assert.deepEqual(S.keywordCheck({ title: 'x' }, ''), []);
});

test('audit page source', () => {
  const html = '<!doctype html><html><head><title>Tom &amp; Co</title><meta name="description" content="Short"><meta name="robots" content="noindex"></head><body><h1>a</h1><h1>b</h1></body></html>';
  const a = S.audit(html);
  assert.equal(a.found.title, 'Tom & Co'); assert.equal(a.found.description, 'Short');
  const t = a.issues.map(x => x.text).join(' ');
  assert.match(t, /noindex/); assert.match(t, /viewport/); assert.match(t, /2 main headings/); assert.match(t, /lang attribute/); assert.match(t, /og:title/);
  const good = S.audit('<html lang="en"><head><meta name="viewport" content="width=device-width"><title>' + 'A'.repeat(45) + '</title><meta name="description" content="' + 'B'.repeat(100) + '"><link rel="canonical" href="https://a.om/"><meta property="og:title" content="x"><meta property="og:image" content="https://a.om/i.png"><meta name="twitter:card" content="summary"><script type="application/ld+json">{}</script></head></html>');
  assert.deepEqual(good.issues, []);
});

test('sitemap and robots', () => {
  assert.equal(S.sitemap(['https://a.om/', 'bad', 'https://a.om/?a=1&b=2'], '2027-01-01'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>https://a.om/</loc>\n    <lastmod>2027-01-01</lastmod>\n  </url>\n  <url>\n    <loc>https://a.om/?a=1&amp;b=2</loc>\n    <lastmod>2027-01-01</lastmod>\n  </url>\n</urlset>\n');
  assert.equal(S.robotsTxt('https://a.om/'), 'User-agent: *\nAllow: /\n\nSitemap: https://a.om/sitemap.xml\n');
  assert.equal(S.robotsTxt('', true), 'User-agent: *\nDisallow: /\n');
});
