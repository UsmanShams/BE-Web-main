/**
 * Bilal Enterprises: website price-request form -> Google Sheet -> email.
 * Paste this into Extensions > Apps Script of a new Google Sheet, then
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */
const TO = 'bemain45@gmail.com';          // where each request is emailed
const TAB = 'Requests';                   // sheet tab that collects the rows
const HEAD = ['Date', 'Name', 'Phone', 'Business', 'Type', 'Grades and quantities'];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return reply_({ ok: true });              // spam trap filled in: ignore

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HEAD);
      sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#c4251d').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    }
    const row = [new Date(), cell_(p.name), cell_(p.phone), cell_(p.business), cell_(p.type), cell_(p.needs)];
    sh.appendRow(row);
    sh.autoResizeColumns(1, HEAD.length);
    SpreadsheetApp.flush();

    // The whole spreadsheet as an Excel file, attached to the email.
    const xlsx = UrlFetchApp.fetch(
      'https://docs.google.com/spreadsheets/d/' + ss.getId() + '/export?format=xlsx',
      { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }
    ).getBlob().setName('Bilal-price-requests.xlsx');

    const rows = HEAD.map((h, i) =>
      '<tr><th align="left" style="padding:6px 12px;background:#f6f1ec">' + h + '</th>' +
      '<td style="padding:6px 12px">' + esc_(i === 0 ? row[0].toLocaleString() : row[i]) + '</td></tr>').join('');
    MailApp.sendEmail({
      to: TO,
      subject: 'New price request: ' + (p.name || 'website form'),
      htmlBody: '<p>A new price request came in from the website.</p>' +
        '<table style="border-collapse:collapse;border:1px solid #ddd;font-family:Arial,sans-serif">' + rows + '</table>' +
        '<p>All requests so far are in the attached sheet, and live in Google Sheets: ' +
        '<a href="' + ss.getUrl() + '">open the sheet</a>.</p>',
      attachments: [xlsx]
    });
    return reply_({ ok: true });
  } catch (err) {
    return reply_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Keep text as text: stop values like "=..." being run as spreadsheet formulas.
function cell_(v) { v = String(v || '').slice(0, 2000).trim(); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function esc_(v) { return String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function reply_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Run this once from the editor to grant permissions and test the email.
function testRequest() {
  doPost({ parameter: { name: 'Test customer', phone: '0300 0000000', business: 'Test Autos', type: 'Workshop', needs: 'Fleet Master LD 15W40 x 10' } });
}
