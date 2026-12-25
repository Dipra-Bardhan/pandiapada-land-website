/**
 * THE BARDHAN'S — free lead intake backend
 * Deploy as a Google Apps Script Web App. Keep secrets in Script Properties.
 *
 * Required Script Properties:
 * TURNSTILE_SECRET  - Cloudflare Turnstile secret key (never commit it)
 * SPREADSHEET_ID    - Google Sheet ID for the lead register
 * NOTIFY_EMAILS     - comma-separated notification recipients
 */
const CONFIG = {
  property: "2,400 sq. ft. land at 6Q62+27F, Pandiapada, Khordha, Odisha 752054",
  sheetName: "Website Leads",
  headers: ["Submitted At","Lead ID","Name","Phone","Address","Budget","Buying Purpose","Timeline","Message","Property","Lead Source","Landing Page","UTM Source","UTM Medium","UTM Campaign","UTM Content","UTM Term","Status"]
};

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return response_(false, "Submission could not be accepted. Please try again.");
  const name = clean_(p.name, 100);
  const phone = clean_(p.phone || p["phone-display"], 20).replace(/\s/g, "");
  const token = clean_(p["cf-turnstile-response"], 4096);
  if (!name || !/^[6-9]\d{9}$/.test(phone.replace(/^\+91/, ""))) {
    return response_(false, "Please provide a valid name and Indian mobile number.");
  }
  if (!token) return response_(false, "Please complete the security verification.");
  const props = PropertiesService.getScriptProperties();
  const secret = props.getProperty("TURNSTILE_SECRET");
  const sheetId = props.getProperty("SPREADSHEET_ID");
  if (!secret || !sheetId) return response_(false, "The enquiry service is not configured yet. Please contact the property owner directly.");
  if (!verifyTurnstile_(token, secret)) return response_(false, "Security verification failed. Please refresh the page and try again.");

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const ss = SpreadsheetApp.openById(sheetId);
    let sheet = ss.getSheetByName(CONFIG.sheetName);
    if (!sheet) sheet = ss.insertSheet(CONFIG.sheetName);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(CONFIG.headers);
      sheet.setFrozenRows(1);
    }
    const leadId = Utilities.getUuid();
    const row = [
      new Date(), leadId, name, phone, clean_(p.address, 500),
      clean_(p.budget, 100), clean_(p["buyer-purpose"], 80),
      clean_(p.timeline, 80), clean_(p.message, 1500),
      clean_(p.property, 300) || CONFIG.property,
      clean_(p["lead-source"], 100), clean_(p["landing-page"], 1000),
      clean_(p["utm-source"], 200), clean_(p["utm-medium"], 200),
      clean_(p["utm-campaign"], 200), clean_(p["utm-content"], 200),
      clean_(p["utm-term"], 200), "New"
    ];
    sheet.appendRow(row);
    try {
      notify_(props.getProperty("NOTIFY_EMAILS"), row);
    } catch (mailError) {
      console.error("Lead saved but notification failed: " + mailError);
    }
    return response_(true, "Thank you. Your enquiry has been received. The property owner will contact you.");
  } catch (err) {
    console.error(err);
    return response_(false, "We could not save your enquiry. Please try again or contact the owner.");
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function verifyTurnstile_(token, secret) {
  const result = UrlFetchApp.fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "post",
    payload: { secret: secret, response: token },
    muteHttpExceptions: true
  });
  const data = JSON.parse(result.getContentText() || "{}");
  return data.success === true;
}

function notify_(recipients, row) {
  const emails = (recipients || "dipra02000@gmail.com,skbardhan65@gmail.com")
    .split(",").map(x => x.trim()).filter(Boolean);
  if (!emails.length) return;
  const subject = "New land enquiry — THE BARDHAN'S";
  const body = [
    "A new website enquiry has been recorded.",
    "",
    "Name: " + row[2], "Phone: " + row[3], "Budget: " + row[5],
    "Purpose: " + row[6], "Purchase timeline: " + row[7],
    "Message: " + row[8], "Lead source: " + row[10],
    "Campaign: " + row[14], "Lead ID: " + row[1],
    "", "Open the connected Google Sheet to manage the lead."
  ].join("\n");
  MailApp.sendEmail({ to: emails.join(","), subject: subject, body: body });
}

function clean_(value, max) {
  return String(value == null ? "" : value).replace(/[<>]/g, "").trim().slice(0, max);
}

function response_(ok, message) {
  const payload = JSON.stringify({ type: "bardhans-lead-result", ok: ok, message: message });
  const safe = payload.replace(/</g, "\\u003c");
  return HtmlService.createHtmlOutput(
    "<!doctype html><meta name='viewport' content='width=device-width'>" +
    "<script>window.parent.postMessage(" + safe + ",'*');</script>" +
    "<p>" + (ok ? "Enquiry received." : "Unable to submit enquiry.") + " You may close this window.</p>"
  ).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function setupLeadSheet() {
  const id = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  if (!id) throw new Error("Set SPREADSHEET_ID in Script Properties first.");
  const ss = SpreadsheetApp.openById(id);
  let sheet = ss.getSheetByName(CONFIG.sheetName);
  if (!sheet) sheet = ss.insertSheet(CONFIG.sheetName);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(CONFIG.headers);
    sheet.setFrozenRows(1);
  }
}
