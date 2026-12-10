/**
 * Empowered Heart book club directory: creates the Google Form, its spreadsheet and the tabs the website reads.
 * Run setupBookClubDirectory() once (Run button), approve Google's permission prompt, then read the log.
 * Afterwards, in the spreadsheet: File > Share > Publish to web > "Public" tab > Comma-separated values > Publish.
 * That published address is the directory's data-sheet.
 */
var FORM_TITLE = 'List your Empowered Heart book club';
var SHEET_TITLE = 'Empowered Heart book club listings';

function setupBookClubDirectory() {
  var form = FormApp.create(FORM_TITLE);
  form.setDescription('Tell us about your book club so readers near you (or online) can find it. ' +
    'After you submit, we email you a private link to update or pause your listing at any time.');
  // private: used only to send the host their edit link
  try { form.setEmailCollectionType(FormApp.EmailCollectionType.RESPONDER_INPUT); } catch (err) { form.setCollectEmail(true); }
  form.setAllowResponseEdits(true);
  form.setConfirmationMessage('Thank you! Check your email for a private link to update or pause your listing.');

  function text(t, req, help) { var i = form.addTextItem().setTitle(t).setRequired(!!req); if (help) { i.setHelpText(help); } return i; }
  function choice(t, opts, req) { return form.addMultipleChoiceItem().setTitle(t).setChoiceValues(opts).setRequired(!!req); }
  function boxes(t, opts, req) { return form.addCheckboxItem().setTitle(t).setChoiceValues(opts).setRequired(!!req); }

  text('Club name', true);
  text('Host first name', true);
  text('City');
  text('State / region');
  text('Country');
  text('ZIP / postal code', false, 'Lets nearby readers find you by distance. Not needed for online clubs.');
  choice('Meeting format', ['In person', 'Online', 'Both'], true);
  boxes('Language(s)', ['English', 'Spanish', 'German', 'Other'], true);
  boxes('Meeting day(s)', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
  text('Meeting time', false, 'For example: 6:30 pm, or 18:00 CET');
  choice('How often', ['Weekly', 'Every other week', 'Monthly']);
  text("Book or chapter you're reading now");
  form.addParagraphTextItem().setTitle('About your club').setHelpText('A few sentences: who it suits, where you meet, what to expect.');
  text('How to join', true, 'A web address, or an email address you are happy to show publicly.');
  choice('Listing status', ['Active (show my listing)', 'Paused (hide my listing for now)'], true);

  var ss = SpreadsheetApp.create(SHEET_TITLE);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();
  Utilities.sleep(3000);
  ss = SpreadsheetApp.openById(ss.getId());

  var resp = ss.getSheets().filter(function (s) { return s.getFormUrl(); })[0] || ss.getSheets()[0];
  resp.setName('Form Responses 1');
  // A timestamp, B email, C..Q the 15 questions, R Approved
  resp.getRange('R1').setValue('Approved').setFontWeight('bold');
  resp.getRange('R2:R1000').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Yes', 'No'], true).setAllowInvalid(false).build());
  resp.setFrozenRows(1);

  var blank = ss.getSheetByName('Sheet1'); if (blank && blank.getSheetId() !== resp.getSheetId()) { ss.deleteSheet(blank); }

  var settings = ss.insertSheet('Settings');
  settings.getRange('A1:B1').setValues([['Approval', 'Review']]);
  settings.getRange('B1').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Review', 'Automatic'], true).build());
  settings.getRange('A5').setValue('Resend an edit link: row number in "Edit links" →');
  settings.getRange('A3').setValue('Review: only listings marked Yes in "Approved" show on the website. Automatic: every active listing shows unless marked No.');

  var pub = ss.insertSheet('Public');
  pub.getRange('A1').setFormula("=QUERY('Form Responses 1'!A1:R, \"select C,D,E,F,G,H,I,J,K,L,M,N,O,P,A where C is not null and Q starts with 'Active' and \" & IF(Settings!B1=\"Automatic\", \"(R is null or R <> 'No')\", \"R = 'Yes'\"), 1)");
  pub.getRange('A1').setNote('Only these columns are published to the website. Do not type in this tab.');

  var links = ss.insertSheet('Edit links');
  links.getRange('A1:E1').setValues([['Response ID', 'Club name', 'Host email', 'Edit link', 'Last emailed']]).setFontWeight('bold');
  links.setFrozenRows(1);

  PropertiesService.getScriptProperties().setProperties({ formId: form.getId(), sheetId: ss.getId() });
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('onListingSubmit').forForm(form).onFormSubmit().create();

  Logger.log('Form (share this with hosts): ' + form.getPublishedUrl());
  Logger.log('Form editor: ' + form.getEditUrl());
  Logger.log('Spreadsheet: ' + ss.getUrl());
  Logger.log('Next: in the spreadsheet, File > Share > Publish to web > choose the "Public" tab > Comma-separated values > Publish, and copy that address.');
}

/** Runs on every new or edited listing: emails the host their private edit link and records it (never published). */
function onListingSubmit(e) {
  var r = e.response;
  var email = r.getRespondentEmail();
  var url = r.getEditResponseUrl();
  var name = '';
  r.getItemResponses().forEach(function (ir) { if (ir.getItem().getTitle() === 'Club name') { name = String(ir.getResponse()); } });
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('sheetId'));
  var links = ss.getSheetByName('Edit links');
  var ids = links.getRange(1, 1, Math.max(links.getLastRow(), 1), 1).getValues().map(function (v) { return v[0]; });
  var row = ids.indexOf(r.getId()) + 1;
  var first = row === 0;
  if (first) { row = links.getLastRow() + 1; }
  links.getRange(row, 1, 1, 5).setValues([[r.getId(), name, email, url, new Date()]]);
  if (email) {
    MailApp.sendEmail(email, first ? 'Your book club listing: your private edit link' : 'Your book club listing was updated',
      'Thank you for ' + (first ? 'listing' : 'updating') + ' "' + name + '".\n\n' +
      'Use this private link any time to update your listing, or to pause it by choosing "Paused" under Listing status:\n' + url + '\n\n' +
      'Keep this email. If you lose it, reply and we will send the link again.\n\nThe Empowered Heart');
  }
}

/** For a teammate: type a row number from the "Edit links" tab into Settings!B5, then run resendLink. */
function resendLink() {
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('sheetId'));
  var row = Number(ss.getSheetByName('Settings').getRange('B5').getValue());
  var sh = ss.getSheetByName('Edit links');
  if (!row || row < 2) { throw new Error('Type a row number from "Edit links" into Settings!B5 first.'); }
  var v = sh.getRange(row, 1, 1, 4).getValues()[0];
  if (!v[2] || !v[3]) { throw new Error('That row has no email or link.'); }
  MailApp.sendEmail(v[2], 'Your book club listing: your private edit link', 'Here is the private link to update or pause "' + v[1] + '":\n' + v[3] + '\n\nThe Empowered Heart');
  sh.getRange(row, 5).setValue(new Date());
}
