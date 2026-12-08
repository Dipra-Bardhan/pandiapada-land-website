# Pandiapada Land Website — GitHub + Cloudflare Pages

## What's included
- `site/` — static website and three optimised property photographs.
- The page title, meta description, heading and social-sharing metadata have been improved for relevant local searches.
- The existing property details and design are preserved.

## Before publishing
1. Create a GitHub repository (for example: `pandiapada-land-website`).
2. Upload the **contents of the `site` folder** to the repository root, so `index.html` is at the top level.
3. In Cloudflare, open **Workers & Pages → Create application → Pages → Connect to Git**.
4. Authorise GitHub and select the repository.
5. For a plain HTML site, set:
   - Production branch: `main`
   - Framework preset: `None`
   - Build command: leave blank
   - Build output directory: `/` (repository root)
6. Deploy. Cloudflare will provide a `*.pages.dev` URL.

## After the first deployment
- Add the final public URL as the canonical URL and Open Graph image URL.
- Add `robots.txt` and `sitemap.xml` using the final URL.
- Add the final Pages hostname to the Cloudflare Turnstile widget's allowed hostnames.
- Complete the form backend configuration and test an enquiry end-to-end before advertising the site.
- Register the site in Google Search Console and submit the sitemap.

## Important
The enquiry form currently contains setup placeholders for the Google Apps Script endpoint and Cloudflare Turnstile site key. It will not send enquiries until these are configured and tested. Do not publish a Turnstile secret key in this repository.

SEO helps search engines understand the page; it does not guarantee indexing or a particular ranking. Keep all property, title, boundary, access and infrastructure information accurate and independently verifiable.
