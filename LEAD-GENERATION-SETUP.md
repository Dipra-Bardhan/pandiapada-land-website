# THE BARDHAN'S — free lead-generation setup

This branch adds buyer qualification and campaign attribution to the existing enquiry form plus a Google Apps Script backend template. Existing page sections, gallery, chatbot, Turnstile widget, SEO metadata and styling are retained.

## Included
- Optional buyer budget, purpose and purchase timeline fields.
- UTM campaign attribution (source, medium, campaign, content and term) and landing-page capture. No cookies or third-party analytics are added.
- Google Apps Script backend template in `apps-script/Code.gs`.
- Google Sheets lead register with a unique lead ID and status column.
- Email notifications to the two owner addresses.
- Turnstile server-side verification using a Script Property secret. No secret is stored in Git.
- Owner-controlled approval workflow: this code does not publish posts, contact prospects or run paid ads.

## Important deployment steps
The current website form continues to point to its existing Apps Script URL until the replacement backend is deployed and tested. Do not merge this branch or change the live endpoint before completing the steps below.

1. Create a Google Sheet named **THE BARDHAN'S — Website Leads**.
2. Open Extensions → Apps Script and copy `apps-script/Code.gs` from this repository into the project.
3. In Apps Script → Project Settings → Script Properties, set:
   - `SPREADSHEET_ID`: the ID from the Google Sheet URL.
   - `TURNSTILE_SECRET`: the existing Cloudflare Turnstile secret key (never put it in GitHub or share it in chat).
   - `NOTIFY_EMAILS`: `dipra02000@gmail.com,skbardhan65@gmail.com`
4. Run `setupLeadSheet` once and approve the requested Google permissions.
5. Deploy → New deployment → Web app. Execute as **Me** and choose access appropriate for public website submissions (typically **Anyone**). Copy the Web App URL ending in `/exec`.
6. Replace the existing form `action` URL in `index.html` with the new URL. Keep the existing Turnstile site key in the page; the secret remains only in Script Properties.
7. In `js/script.js`, use the response handler shown below instead of treating every iframe load as success:

```js
window.addEventListener('message', function (event) {
  if (event.source !== frame.contentWindow) return;
  const data = event.data || {};
  if (data.type !== 'bardhans-lead-result') return;
  sending = false;
  const status = document.getElementById('formStatus');
  const button = form.querySelector('button[type="submit"]');
  button.disabled = false;
  button.textContent = 'Submit Enquiry';
  status.textContent = data.message || (data.ok ? 'Enquiry received.' : 'Submission failed.');
  if (data.ok) {
    document.getElementById('enquiry-success').hidden = false;
    document.body.style.overflow = 'hidden';
    form.reset();
    if (window.turnstile) window.turnstile.reset();
  }
});
```

8. Test one real submission and one invalid Turnstile submission. Confirm the Sheet row and both email notifications before promoting the change to production.

## Free-tier and privacy notes
- Google Apps Script, Google Sheets and Gmail are used within their current account quotas; Google may change quotas. This design has no paid API requirement.
- Do not collect buyer identity documents, Aadhaar, PAN or sensitive personal data through this form.
- Restrict access to the Sheet to the property owners. Keep a clear retention policy and respond only to people who submit an enquiry.
- Budget options are indicative ranges for qualification, not an advertised asking price.
- This is a lead intake and campaign-preparation system, not a continuously autonomous prospect-scraping bot. Marketing content remains subject to owner approval.
