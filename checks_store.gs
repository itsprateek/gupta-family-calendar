// Google Apps Script for the fridge calendar's shared check-offs.
// Setup (signed in as the family Google account): script.google.com > New project,
// paste this file, Deploy > New deployment > type "Web app", Execute as: Me,
// Who has access: Anyone. Copy the Web app URL (ends in /exec) into the repo
// secret CHECKS_URL. The checks live in this script's own properties (a few KB).
//
// Updating an existing deployment: paste this over the old code, then Deploy >
// Manage deployments > pencil > Version: New version > Deploy. The URL stays the same.
//
// GET  ?callback=fn            -> fn({...checks})            (JSONP, for old iPads)
// GET  ?callback=fn&set={...}  -> saves, then fn({...saved})
// GET  (no params)             -> plain JSON
// POST body = JSON object      -> saves (used by browsers that allow it)

function doGet(e) {
  var p = (e && e.parameter) || {};
  var text = p.set ? save_(p.set) : read_();
  var cb = p.callback;
  if (cb && /^[A-Za-z_$][A-Za-z0-9_$]{0,40}$/.test(cb)) {
    return ContentService.createTextOutput(cb + '(' + text + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return out_(text);
}

function doPost(e) {
  save_(e.postData.contents);
  return out_('ok');
}

function read_() {
  return PropertiesService.getScriptProperties().getProperty('checks') || '{}';
}

// Replaces the stored list with the posted object (if it is a plain object) and returns what is stored.
function save_(raw) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var obj = JSON.parse(raw);
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      PropertiesService.getScriptProperties().setProperty('checks', JSON.stringify(obj));
    }
  } catch (err) {
    // bad input: keep what is stored
  } finally {
    lock.releaseLock();
  }
  return read_();
}

function out_(text) {
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}
