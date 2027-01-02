# SEO Meta Tag Generator

Write a page title and description once, see how it looks in Google and in WhatsApp/Facebook/LinkedIn link previews, and copy everything your `<head>` needs: meta tags, Open Graph, Twitter/X cards, hreflang for an Arabic version, and LocalBusiness JSON-LD.

**Live demo:** https://itsmefaijas.github.io/seo-meta-generator/

## Features

- Title, description, canonical URL, robots, theme colour, locale
- Open Graph and Twitter/X card tags, with large image cards when you add a 1200×630 image
- Optional `hreflang` links for an English + Arabic site
- LocalBusiness JSON-LD (or AutoRepair, Restaurant, Store, Hotel…): phone, address, map coordinates, price range, opening days and hours, social profiles
- FAQPage and BreadcrumbList JSON-LD from simple "question | answer" and "name | URL" lines
- Checks for title and description length, title width in pixels (Google cuts near 580 px), focus keyword in the title, description and URL, full https URLs and a share image
- Check an existing page: paste its source to find missing viewport, og and twitter tags, noindex, missing lang, h1 count and structured data, then fill the form from it
- sitemap.xml and robots.txt for your page list
- Download the whole head block as head.html
- Google result and social card previews
- All values escaped; JSON-LD is safe against `</script>` injection

## Use it in code

```js
const SEO = require('./seo.js');
SEO.tags({ title, description, url, image, siteName: 'My Shop' });
SEO.jsonLd({ type: 'AutoRepair', name: 'My Garage', city: 'Sohar', country: 'OM' });
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas · AutoTechServe
