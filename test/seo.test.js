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
