// Google Apps Script for the fridge calendar's shared check-offs.
// Setup (signed in as the family Google account): script.google.com > New project,
// paste this file, Deploy > New deployment > type "Web app", Execute as: Me,
// Who has access: Anyone. Copy the Web app URL (ends in /exec) into the repo
// secret CHECKS_URL. The checks live in this script's own properties (a few KB).

function doGet() {
  return out_(PropertiesService.getScriptProperties().getProperty('checks') || '{}');
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var obj = JSON.parse(e.postData.contents);
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      PropertiesService.getScriptProperties().setProperty('checks', JSON.stringify(obj));
    }
  } finally {
    lock.releaseLock();
  }
  return out_('ok');
}

function out_(text) {
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}
