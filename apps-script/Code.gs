// Langthel Lower Secondary School - Apps Script backend

const TOD_SHEET_ID = '1vyQEtlYDIOsGF9Gt2ulJiytfAgJ5PPjCwgSpskrteqI';
const USERS_SHEET_ID = '1ZdvRNkCCmSTK5EbqUBe8htdKZIAeNHEtVJMW14XUcpk';
// Meeting Minutes now embeds the shared Drive folder (1TbbuDKc4ZahbkkVma7hVcjfOWWM-_MbM)
// directly in the frontend, so the legacy sheet reader below is unused. Set this to a
// real spreadsheet ID only if you still call action=fetchMinutes.
const MINUTES_SHEET_ID = '';
const WELLBEING_FOLDER_ID = '1U0IgQpWhtoHuH0VxZ5MirQrwS3tJjgeV';
const HOD_MINUTES_ID = '1jrkBaPffzSlSS6cMo53YFAUpF8th9S-G';
const PD_FOLDER_ID = '1AotCRCRP5hWCEp1vK6gNJ4J-EJO3GHqJ';
const PLANS_FOLDER_ID = '1nmm0mNqCSISsJv7jwpyf51PosHfzFYCC';
const TIMETABLE_FOLDER_ID = '1W6huO5gUhRZlB8dMK_ohI9Z7IvdWDYYz';
const DETAIL_OF_TEACHERS_SHEET_ID = '1fVUGi7BaGuNQ4n5GkKlzbLnV0ofZjZ591Hm9aPlkS3U';
const STUDENTS_DETAIL_SHEET_ID = '1EXs5Fk4e1dQkLqgklNoPDGSRcSCR5kVg';
// Live "Assembly Reading" register backed by an editable in-app grid. The tab is
// resolved by sheet id (gid) so the tab can be renamed without touching the code.
const ASSEMBLY_READING_SHEET_ID = '18EW9DRoYt6XHSoV7nDIwqtRCqMIdOBId';
const ASSEMBLY_READING_GID = 1793807963;
// Live school calendar (programs / events) spreadsheet backing the "School
// Calendar" section and the overview "Upcoming Programs" card. The tab is
// resolved by sheet id (gid) so the tab can be renamed without touching code.
const SCHOOL_CALENDAR_SHEET_ID = '1PIIcGTbL_BNo1yJkNKJxpFs6NmkDz67CByG_V1Az__Q';
const SCHOOL_CALENDAR_GID = 380249235;
const DIBELS_FOLDER_ID = '1XItx9eEoHt9IO1bAyu3-AINYrIjqpda3';
const MEETING_MINUTES_FOLDER_ID = '1TbbuDKc4ZahbkkVma7hVcjfOWWM-_MbM';
const ACTION_PLAN_FOLDER_ID = '1AHf7MulTfZcXfJbENT02N1Rn3ZrmZ0Ne';
// Class Subfolder IDs under Plans
const CLASS_PP_FOLDER_ID = '1H_EJWk4w2TZ58pZXcbECAF25-ISz_2o-';
const CLASS_1_FOLDER_ID  = '1lD6qsKzamAXvtRhik5ss9CErAP8XY_-A';
const CLASS_2_FOLDER_ID  = '1gcMltvA2vScWqGyRHEj8TFTwaQEMZ9mw';
const CLASS_3_FOLDER_ID  = '1wqsOHfrjmo2I3d5B7XqZjhuWQPLGAALm';
const CLASS_4_FOLDER_ID  = '1Z7-eOhmUPJCUjZD2ro4fDakjtxKMJgqx';
const CLASS_5_FOLDER_ID  = '1xsh0ft5GnWc0JXJ7gfr5LTnzh5jwVQtw';
const CLASS_6_FOLDER_ID  = '1xNVbr7uWZAJhCso4JJuKt1_Xe6U1e4f9';
const CLASS_7_FOLDER_ID  = '1uszIVfOR0tWtAvPWEhuZkLhZa_4ILCwr';
const CLASS_8_FOLDER_ID  = '1wmgI3acyM5pmzk6ER4yEMZEI4G5k8ls_';

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action === 'login') {
    return handleLogin(String(p.email || ''), String(p.password || ''));
  }
  if (p.action === 'fetchFolder') {
    return handleFetchFolder({ folderId: p.folderId });
  }
  if (p.action === 'fetchMinutes') {
    return handleGetMinutesData();
  }
  if (p.action === 'getWellbeingPdfContent') {
    return handleGetWellbeingPdfContent(p.force === 'true');
  }
  if (p.action === 'getTeachersDetail') {
    return handleGetTeachersDetail();
  }
  if (p.action === 'getStudentsDetail') {
    return handleGetStudentsDetail();
  }
  if (p.action === 'getAssemblyReading') {
    return handleGetAssemblyReading();
  }
  if (p.action === 'getSchoolCalendar') {
    return handleGetSchoolCalendar();
  }
  if (p.action === 'patchUserEmails') {
    return handlePatchUserEmails();
  }
  if (p.action === 'shareAllFolders') {
    return handleShareAllFolders();
  }
  return handleGetData();
}

function doPost(e) {
  var contents = {};
  try {
    contents = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    contents = {};
  }

  if (contents.action === 'fetchMinutes') {
    return handleGetMinutesData();
  }
  if (contents.action === 'getWellbeingPdfContent') {
    return handleGetWellbeingPdfContent(contents.force === true);
  }
  if (contents.action === 'getTeachersDetail') {
    return handleGetTeachersDetail();
  }
  if (contents.action === 'getStudentsDetail') {
    return handleGetStudentsDetail();
  }
  if (contents.action === 'getAssemblyReading') {
    return handleGetAssemblyReading();
  }
  if (contents.action === 'getSchoolCalendar') {
    return handleGetSchoolCalendar();
  }
  if (contents.action === 'updateAssemblyReading') {
    return handleUpdateAssemblyReading(contents);
  }
  if (contents.action === 'fetchFolder') {
    return handleFetchFolder(contents);
  }
  if (contents.action === 'login') {
    return handleLogin(String(contents.email || contents.username || ''), String(contents.password || ''));
  }
  if (contents.action === 'updateProfile') {
    return handleUpdateProfile(contents);
  }
  if (contents.action === 'save') {
    return handleSaveRecord(contents);
  }
  if (contents.action === 'update') {
    return handleUpdateRecord(contents);
  }
  if (contents.action === 'delete') {
    return handleDeleteRecord(contents);
  }
  if (contents.action === 'patchUserEmails') {
    return handlePatchUserEmails();
  }
  if (contents.action === 'shareAllFolders') {
    return handleShareAllFolders();
  }
  return handleGetData();
}

function responseJSON_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function handleGetWellbeingPdfContent(forceRefresh) {
  try {
    if (!WELLBEING_FOLDER_ID) {
      return responseJSON_({ status: 'error', message: 'WELLBEING_FOLDER_ID is missing.' });
    }

    var folder = DriveApp.getFolderById(WELLBEING_FOLDER_ID);
    var files = folder.getFilesByType(MimeType.PDF);
    var cache = CacheService.getScriptCache();
    var results = [];

    while (files.hasNext()) {
      var file = files.next();
      var fileId = file.getId();
      var lastUpdated = file.getLastUpdated().toISOString();
      var cacheKey = 'pdf_text_' + fileId;

      var cachedData = cache.get(cacheKey);
      if (!forceRefresh && cachedData) {
        var parsed = JSON.parse(cachedData);
        if (parsed.lastUpdated === lastUpdated) {
          results.push(parsed);
          continue;
        }
      }

      var extractedText = extractPdfText_(fileId);
      var record = {
        id: fileId,
        title: file.getName(),
        lastUpdated: lastUpdated,
        content: extractedText,
        url: file.getUrl()
      };

      try {
        cache.put(cacheKey, JSON.stringify(record), 21600);
      } catch (cacheErr) {}

      results.push(record);
    }

    results.sort(function(a, b) {
      return a.title.localeCompare(b.title);
    });

    return responseJSON_({ status: 'success', data: results });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

function extractPdfText_(fileId) {
  try {
    var resource = { title: 'temp_ocr_' + fileId };
    var tempDocFile = Drive.Files.copy(resource, fileId, { convert: true, ocr: true });
    var doc = DocumentApp.openById(tempDocFile.id);
    var text = doc.getBody().getText();

    try {
      DriveApp.getFileById(tempDocFile.id).setTrashed(true);
    } catch (e) {}

    return text.trim();
  } catch (err) {
    return '';
  }
}

// Counts the non-empty cells in a row.
function countFilledCells_(row) {
  var count = 0;
  for (var i = 0; i < row.length; i++) {
    if (String(row[i] || '').trim() !== '') count++;
  }
  return count;
}

// Some registers have a merged title row above the real column headers (e.g.
// "Morning Assembly Reading — Record Log" spanning every column, a short
// description line, then "Sl.No | Name | Subject | ..."). Detect the row with
// the most filled cells within the first rows and use that as the header row,
// so names and other fields actually get matched. The whole window is scanned
// (no early break on an empty row) because title/description rows are often
// followed by blank rows before the real headers.
function findHeaderRowIndex_(data) {
  var limit = Math.min(data.length, 8);
  var best = 0;
  var bestCount = countFilledCells_(data[0]);
  for (var r = 1; r < limit; r++) {
    var count = countFilledCells_(data[r]);
    if (count > bestCount) {
      best = r;
      bestCount = count;
    }
  }
  return best;
}

// Reads every non-empty row of every tab of the given spreadsheet and returns
// them keyed by their sheet headers (plus a "tab" key for the sheet name).
function readSheetIntoRecords_(sheetId) {
  var ss = SpreadsheetApp.openById(sheetId);
  var allSheets = ss.getSheets();
  var combinedData = [];

  allSheets.forEach(function (sheet) {
    var tabName = sheet.getName();
    var data = sheet.getDataRange().getDisplayValues();

    if (data.length > 1) {
      var headerIndex = findHeaderRowIndex_(data);
      var headers = data[headerIndex];
      var rows = data.slice(headerIndex + 1);

      rows.forEach(function (row) {
        if (!row[0]) return;

        var item = { tab: tabName };
        headers.forEach(function (header, index) {
          if (header) item[header] = row[index];
        });
        combinedData.push(item);
      });
    }
  });

  return combinedData;
}

// Reads every non-empty row of the given tab (by name) and returns them keyed
// by the sheet headers (plus a "tab" key for the sheet name). Falls back to
// reading every tab when the named tab cannot be found.
function readSheetTabIntoRecords_(sheetId, tabName) {
  var ss = SpreadsheetApp.openById(sheetId);
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) return readSheetIntoRecords_(sheetId);

  var data = sheet.getDataRange().getDisplayValues();
  var combinedData = [];

  if (data.length > 1) {
    var headerIndex = findHeaderRowIndex_(data);
    var headers = data[headerIndex];
    var rows = data.slice(headerIndex + 1);

    rows.forEach(function (row) {
      if (!row[0]) return;

      var item = { tab: sheet.getName() };
      headers.forEach(function (header, index) {
        if (header) item[header] = row[index];
      });
      combinedData.push(item);
    });
  }

  return combinedData;
}

function handleGetTeachersDetail() {
  try {
    if (!String(DETAIL_OF_TEACHERS_SHEET_ID || '').trim()) {
      return responseJSON_({
        status: 'error',
        message: 'The teachers detail spreadsheet is not connected (DETAIL_OF_TEACHERS_SHEET_ID).',
      });
    }
    var cache = CacheService.getScriptCache();
    var cacheKey = 'teachers_detail_v3';
    var cached = cache.get(cacheKey);
    if (cached) {
      return responseJSON_({ status: 'success', data: JSON.parse(cached) });
    }
    // The "Staff" tab is the canonical register with the full contact details.
    // Other tabs (Attendance, Teachers, Support, List of Teachers, Total Staff)
    // use different column layouts and are excluded so they don't pollute the
    // directory with duplicate or partial rows.
    var data = readSheetTabIntoRecords_(DETAIL_OF_TEACHERS_SHEET_ID, 'Staff');
    try {
      cache.put(cacheKey, JSON.stringify(data), 1800);
    } catch (cacheErr) {}
    return responseJSON_({ status: 'success', data: data });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

// Reads the class-enrollment summary (Class | Boys | Girls | Total) from the
// students detail spreadsheet. Looks across every tab for a header row that has
// a "Class" column so the table keeps working even if it is moved to another tab.
function readEnrollmentRecords_(sheetId) {
  var ss = SpreadsheetApp.openById(sheetId);
  var sheets = ss.getSheets();
  var records = [];
  var seen = {};

  sheets.forEach(function (sheet) {
    var data = sheet.getDataRange().getDisplayValues();
    if (data.length < 2) return;

    var headerIndex = findHeaderRowIndex_(data);
    var headers = data[headerIndex];
    var findCol = function (label) {
      for (var i = 0; i < headers.length; i++) {
        if (String(headers[i]).trim().toLowerCase() === label) return i;
      }
      return -1;
    };
    var classCol = findCol('class');
    var boysCol = findCol('boys');
    var girlsCol = findCol('girls');
    var totalCol = findCol('total');
    if (classCol < 0) return;

    for (var r = headerIndex + 1; r < data.length; r++) {
      var row = data[r];
      var cls = String(row[classCol] || '').trim();
      if (!cls) continue;
      if (seen[cls]) continue;
      seen[cls] = true;

      var item = { tab: sheet.getName(), Class: cls };
      if (boysCol >= 0) item.Boys = String(row[boysCol] || '').trim();
      if (girlsCol >= 0) item.Girls = String(row[girlsCol] || '').trim();
      if (totalCol >= 0) item.Total = String(row[totalCol] || '').trim();
      records.push(item);
    }
  });

  return records;
}

function handleGetStudentsDetail() {
  try {
    if (!String(STUDENTS_DETAIL_SHEET_ID || '').trim()) {
      return responseJSON_({
        status: 'error',
        message: 'The students detail spreadsheet is not connected (STUDENTS_DETAIL_SHEET_ID).',
      });
    }
    var cache = CacheService.getScriptCache();
    var cacheKey = 'students_detail_summary_v1';
    var cached = cache.get(cacheKey);
    if (cached) {
      return responseJSON_({ status: 'success', data: JSON.parse(cached) });
    }
    var data = readEnrollmentRecords_(STUDENTS_DETAIL_SHEET_ID);
    try {
      cache.put(cacheKey, JSON.stringify(data), 1800);
    } catch (cacheErr) {}
    return responseJSON_({ status: 'success', data: data });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

// ---- Assembly Reading (editable in-app grid) ----
// The frontend renders the register as an editable table. Reads return the tab's
// actual headers plus each data row keyed by header with a "_rowNumber" (the real
// 1-based sheet row) so inline edits can be written straight back to the cell.

// Resolves a tab by its numeric sheet id (gid); falls back to the first tab so the
// grid keeps working even if the tab is renamed.
function findSheetByGid_(ss, gid) {
  var sheets = ss.getSheets();
  for (var i = 0; i < sheets.length; i++) {
    if (sheets[i].getSheetId() === gid) return sheets[i];
  }
  return sheets[0] || null;
}

// Normalises a header label so "Class / Section" and "class / section" both match.
function normalizeHeaderLabel_(label) {
  return String(label || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function handleGetAssemblyReading() {
  try {
    if (!String(ASSEMBLY_READING_SHEET_ID || '').trim()) {
      return responseJSON_({ status: 'error', message: 'The Assembly Reading spreadsheet is not connected (ASSEMBLY_READING_SHEET_ID).' });
    }
    var ss = SpreadsheetApp.openById(ASSEMBLY_READING_SHEET_ID);
    var sheet = findSheetByGid_(ss, ASSEMBLY_READING_GID);
    if (!sheet) {
      return responseJSON_({ status: 'error', message: 'The Assembly Reading tab could not be found in the spreadsheet.' });
    }

    var data = sheet.getDataRange().getDisplayValues();
    if (data.length < 2) {
      return responseJSON_({ status: 'success', data: { tab: sheet.getName(), headerRow: 1, headers: [], rows: [] } });
    }

    var headerIndex = findHeaderRowIndex_(data);
    var headers = data[headerIndex];
    var rows = [];

    for (var r = headerIndex + 1; r < data.length; r++) {
      var row = data[r];
      var item = { _rowNumber: r + 1, tab: sheet.getName() };
      var filled = false;
      for (var c = 0; c < headers.length; c++) {
        if (headers[c]) item[headers[c]] = row[c];
        if (String(row[c] || '').trim() !== '') filled = true;
      }
      if (filled) rows.push(item);
    }

    return responseJSON_({
      status: 'success',
      data: { tab: sheet.getName(), headerRow: headerIndex + 1, headers: headers, rows: rows },
    });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

function handleUpdateAssemblyReading(payload) {
  try {
    var updates = (payload && Array.isArray(payload.updates)) ? payload.updates : [];
    if (updates.length === 0) {
      return responseJSON_({ status: 'error', message: 'No cell updates were provided.' });
    }
    if (!String(ASSEMBLY_READING_SHEET_ID || '').trim()) {
      return responseJSON_({ status: 'error', message: 'The Assembly Reading spreadsheet is not connected (ASSEMBLY_READING_SHEET_ID).' });
    }

    var ss = SpreadsheetApp.openById(ASSEMBLY_READING_SHEET_ID);
    var sheet = findSheetByGid_(ss, ASSEMBLY_READING_GID);
    if (!sheet) {
      return responseJSON_({ status: 'error', message: 'The Assembly Reading tab could not be found.' });
    }

    var data = sheet.getDataRange().getDisplayValues();
    if (data.length < 2) {
      return responseJSON_({ status: 'error', message: 'The Assembly Reading tab appears to be empty.' });
    }
    var headerIndex = findHeaderRowIndex_(data);
    var headers = data[headerIndex];

    var colMap = {};
    for (var c = 0; c < headers.length; c++) {
      colMap[normalizeHeaderLabel_(headers[c])] = c;
    }

    var saved = 0;
    var failed = [];
    for (var i = 0; i < updates.length; i++) {
      var u = updates[i] || {};
      var rowNum = Number(u.row);
      var colKey = normalizeHeaderLabel_(u.column);

      if (!rowNum || !colKey || rowNum < headerIndex + 2) {
        failed.push({ row: rowNum, column: u.column, message: 'Invalid row number.' });
        continue;
      }
      if (colMap[colKey] === undefined) {
        failed.push({ row: rowNum, column: u.column, message: 'Column "' + u.column + '" was not found in the tab.' });
        continue;
      }
      try {
        var value = (u.value != null) ? String(u.value) : '';
        sheet.getRange(rowNum, colMap[colKey] + 1).setValue(value);
        saved++;
      } catch (err) {
        failed.push({ row: rowNum, column: u.column, message: err.toString() });
      }
    }

    if (saved === 0 && failed.length > 0) {
      return responseJSON_({ status: 'error', message: 'None of the cell changes could be saved.', data: { saved: 0, failed: failed } });
    }

    return responseJSON_({
      status: 'success',
      message: saved + ' cell update(s) saved to the Assembly Reading sheet.' + (failed.length ? ' ' + failed.length + ' failed.' : ''),
      data: { saved: saved, failed: failed },
    });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

// Each month of the school calendar lives on its own tab (e.g. "August",
// "Aug 2026"). Resolve the tab that matches today's month, falling back to the
// tab pinned by GID so the card keeps working even when tab names change.
function findCurrentMonthCalendarSheet_(ss) {
  var now = new Date();
  var monthName = now.toLocaleDateString('en', { month: 'long' }).toLowerCase();
  var monthShort = monthName.slice(0, 3);
  var monthNum = now.getMonth() + 1;
  var year = now.getFullYear();

  var sheets = ss.getSheets();
  for (var i = 0; i < sheets.length; i++) {
    var name = String(sheets[i].getName() || '').trim().toLowerCase();
    var hasMonthName = name.indexOf(monthName) >= 0 || name.indexOf(monthShort) >= 0;
    var hasMonthNum = name.indexOf('month ' + monthNum) >= 0 || name.indexOf('/' + monthNum) >= 0;
    if (!hasMonthName && !hasMonthNum) continue;

    // Prefer a tab with the matching month. A year in the name only blocks the
    // match when it is a different year than today's.
    var hasYear = name.indexOf(String(year)) >= 0;
    var hasOtherYear = !hasYear && /\d{4}/.test(name);
    if (!hasOtherYear) return sheets[i];
  }
  return findSheetByGid_(ss, SCHOOL_CALENDAR_GID) || sheets[0] || null;
}

function handleGetSchoolCalendar() {
  try {
    if (!String(SCHOOL_CALENDAR_SHEET_ID || '').trim()) {
      return responseJSON_({ status: 'error', message: 'The school calendar spreadsheet is not connected (SCHOOL_CALENDAR_SHEET_ID).' });
    }
    var ss = SpreadsheetApp.openById(SCHOOL_CALENDAR_SHEET_ID);
    var sheet = findCurrentMonthCalendarSheet_(ss);
    if (!sheet) {
      return responseJSON_({ status: 'error', message: 'The school calendar tab could not be found in the spreadsheet.' });
    }

    var data = sheet.getDataRange().getDisplayValues();
    if (data.length < 2) {
      return responseJSON_({ status: 'success', data: [] });
    }

    var headerIndex = findHeaderRowIndex_(data);
    var headers = data[headerIndex];
    var rows = [];

    for (var r = headerIndex + 1; r < data.length; r++) {
      var row = data[r];
      var item = { tab: sheet.getName() };
      var filled = false;
      for (var c = 0; c < headers.length; c++) {
        if (headers[c]) item[headers[c]] = row[c];
        if (String(row[c] || '').trim() !== '') filled = true;
      }
      if (filled) rows.push(item);
    }

    return responseJSON_({ status: 'success', data: rows });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

function handleFetchFolder(contents) {
  try {
    var folderId = String((contents && contents.folderId) || '').trim();
    if (!folderId) {
      return responseJSON_({ status: 'error', message: 'A folderId is required.' });
    }

    var folder = DriveApp.getFolderById(folderId);
    var results = [];

    // Include subfolders so nested folders (e.g. per-teacher Action Plan folders)
    // can be listed and opened from the frontend.
    var folders = folder.getFolders();
    while (folders.hasNext() && results.length < 200) {
      var sub = folders.next();
      results.push({
        id: sub.getId(),
        name: sub.getName(),
        url: 'https://drive.google.com/drive/folders/' + sub.getId(),
        mimeType: 'application/vnd.google-apps.folder',
        lastUpdated: sub.getLastUpdated().toISOString(),
        size: '',
      });
    }

    var iterator = folder.getFiles();
    while (iterator.hasNext() && results.length < 200) {
      var file = iterator.next();
      results.push({
        id: file.getId(),
        name: file.getName(),
        url: file.getUrl(),
        mimeType: file.getMimeType(),
        lastUpdated: file.getLastUpdated().toISOString(),
        size: humanFileSize_(file.getSize()),
      });
    }

    results.sort(function (a, b) {
      return String(a.name).localeCompare(String(b.name));
    });

    return responseJSON_({ status: 'success', data: results });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

function humanFileSize_(bytes) {
  if (!bytes || bytes === 0) return '';
  var units = ['B', 'KB', 'MB', 'GB'];
  var i = 0;
  while (bytes >= 1024 && i < units.length - 1) {
    bytes = bytes / 1024;
    i++;
  }
  return (i === 0 ? String(bytes) : bytes.toFixed(1)) + ' ' + units[i];
}

function handleGetData() {
  try {
    var ss = SpreadsheetApp.openById(TOD_SHEET_ID);
    var allSheets = ss.getSheets();
    var combinedData = [];

    allSheets.forEach(function (sheet) {
      var tabName = sheet.getName();
      var data = sheet.getDataRange().getDisplayValues();

      if (data.length > 1) {
        var headers = data[0];
        var rows = data.slice(1);

        rows.forEach(function (row) {
          if (!row[0]) return;

          var item = { tab: tabName };
          headers.forEach(function (header, index) {
            if (header) item[header] = row[index];
          });
          combinedData.push(item);
        });
      }
    });

    return responseJSON_({ status: 'success', data: combinedData });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

function handleGetMinutesData() {
  try {
    if (!String(MINUTES_SHEET_ID || '').trim()) {
      return responseJSON_({
        status: 'error',
        message: 'The minutes spreadsheet is not connected yet.',
      });
    }
    var ss = SpreadsheetApp.openById(MINUTES_SHEET_ID);
    var allSheets = ss.getSheets();
    var combinedData = [];

    allSheets.forEach(function (sheet) {
      var tabName = sheet.getName();
      var data = sheet.getDataRange().getDisplayValues();

      if (data.length > 1) {
        var headers = data[0];
        var rows = data.slice(1);

        rows.forEach(function (row) {
          if (!row[0]) return;

          var item = { tab: tabName };
          headers.forEach(function (header, index) {
            if (header) item[header] = row[index];
          });
          combinedData.push(item);
        });
      }
    });

    return responseJSON_({ status: 'success', data: combinedData });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

function findUsersHeaderIndexes_(headers) {
  var find = function (label) {
    for (var i = 0; i < headers.length; i++) {
      if (String(headers[i]).trim().toLowerCase() === String(label).toLowerCase()) return i;
    }
    return -1;
  };
  return {
    email: find('Email'),
    name: find('Name'),
    password: find('Password'),
    role: find('Role'),
    photo: find('Photo'),
  };
}

function getUsersSheet_(ss) {
  return ss.getSheetByName('Users') || ss.getSheets()[0];
}

function normalizeEmailFromName_(name) {
  return (
    String(name || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9.]+/g, '')
      .replace(/^\.+|\.+$/g, '') + '@education.gov.bt'
  );
}

function handlePatchUserEmails() {
  try {
    var ss = SpreadsheetApp.openById(USERS_SHEET_ID);
    var userSheet = getUsersSheet_(ss);
    if (!userSheet) {
      var tabs = ss.getSheets();
      for (var t = 0; t < tabs.length; t++) {
        if (String(tabs[t].getName()).toLowerCase() === 'users') {
          userSheet = tabs[t];
          break;
        }
      }
    }
    if (!userSheet) {
      return responseJSON_({ status: 'error', message: 'No tab named "Users" exists in the spreadsheet.' });
    }
    if (userSheet.getName() !== 'Users') {
      userSheet.setName('Users');
    }

    var data = userSheet.getDataRange().getDisplayValues();
    var headers = data[0];
    var col = findUsersHeaderIndexes_(headers);
    if (col.email < 0 || col.name < 0) {
      return responseJSON_({ status: 'error', message: 'The Users sheet must have "Email" and "Name" columns.' });
    }

    var patched = [];
    for (var i = 1; i < data.length; i++) {
      var name = String(data[i][col.name] || '').trim();
      var email = String(data[i][col.email] || '').trim();
      if (!name || email) continue;
      var newEmail = normalizeEmailFromName_(name);
      userSheet.getRange(i + 1, col.email + 1).setValue(newEmail);
      patched.push({ row: i + 1, name: name, email: newEmail });
    }

    return responseJSON_({ status: 'success', message: 'Patched ' + patched.length + ' missing email(s).', data: patched });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

function handleLogin(email, password) {
  try {
    var inputEmail = String(email || '').trim().toLowerCase();
    var inputPassword = String(password || '').trim();

    if (!inputEmail || !inputPassword) {
      return responseJSON_({ status: 'error', message: 'Email and password are required.' });
    }

    var ss = SpreadsheetApp.openById(USERS_SHEET_ID);
    var userSheet = getUsersSheet_(ss);
    if (!userSheet) {
      return responseJSON_({ status: 'error', message: 'The Users sheet tab was not found. Rename the tab to "Users".' });
    }

    var data = userSheet.getDataRange().getDisplayValues();
    var headers = data[0];
    var col = findUsersHeaderIndexes_(headers);
    if (col.email < 0 || col.password < 0) {
      return responseJSON_({ status: 'error', message: 'The Users sheet must have "Email" and "Password" columns.' });
    }

    var rows = data.slice(1);
    var matchedRow = null;
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var sheetEmail = String(row[col.email] || '').trim().toLowerCase();
      var sheetPassword = String(row[col.password] || '').trim();
      var sheetName = String(col.name >= 0 ? row[col.name] : '').trim();

      if (!sheetEmail && !sheetPassword && !sheetName) continue;

      if (sheetEmail === inputEmail && !sheetPassword) {
        return responseJSON_({ status: 'error', message: 'Password is missing for "' + sheetName + '". Ask the administrator to update the Users sheet.' });
      }
      if (sheetPassword === inputPassword && !sheetEmail) {
        return responseJSON_({ status: 'error', message: 'Email is missing for "' + sheetName + '". Ask the administrator to update the Users sheet.' });
      }

      if (sheetEmail === inputEmail && sheetPassword === inputPassword) {
        matchedRow = row;
        break;
      }
    }

    if (matchedRow) {
      var user = {
        email: String(matchedRow[col.email] || ''),
        name: String(col.name >= 0 ? matchedRow[col.name] : '').trim() || String(matchedRow[col.email]),
        role: String(col.role >= 0 ? matchedRow[col.role] : '').trim() || 'Teacher',
      };
      if (col.photo >= 0 && String(matchedRow[col.photo] || '').trim()) {
        user.photo = String(matchedRow[col.photo]).trim();
      }
      return responseJSON_({ status: 'success', user: user });
    }

    return responseJSON_({ status: 'error', message: 'Invalid email or password.' });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

function handleUpdateProfile(payload) {
  try {
    var email = String(payload.email || '').trim().toLowerCase();
    if (!email) {
      return responseJSON_({ status: 'error', message: 'Email is required.' });
    }

    var ss = SpreadsheetApp.openById(USERS_SHEET_ID);
    var userSheet = getUsersSheet_(ss);
    if (!userSheet) {
      return responseJSON_({ status: 'error', message: 'The Users sheet tab was not found. Rename the tab to "Users".' });
    }

    var headerRange = userSheet.getRange(1, 1, 1, Math.max(1, userSheet.getLastColumn())).getValues()[0];
    var colMap = {};
    for (var h = 0; h < headerRange.length; h++) {
      colMap[String(headerRange[h]).trim().toLowerCase()] = h + 1;
    }
    if (!colMap['email']) {
      return responseJSON_({ status: 'error', message: 'The Users sheet must have an "Email" column.' });
    }

    function ensureHeader(headerName) {
      var key = String(headerName).trim().toLowerCase();
      if (colMap[key]) return colMap[key];
      var newCol = headerRange.length + 1;
      userSheet.getRange(1, newCol).setValue(headerName);
      colMap[key] = newCol;
      headerRange.push(headerName);
      return newCol;
    }

    var values = userSheet.getDataRange().getDisplayValues();
    var rowIndex = -1;
    for (var r = 1; r < values.length; r++) {
      if (String(values[r][colMap['email'] - 1] || '').trim().toLowerCase() === email) {
        rowIndex = r + 1;
        break;
      }
    }
    if (rowIndex === -1) {
      rowIndex = userSheet.getLastRow() + 1;
      userSheet.getRange(rowIndex, ensureHeader('Email')).setValue(email);
    }

    var name = String(payload.name != null ? payload.name : '').trim();
    if (name) {
      userSheet.getRange(rowIndex, ensureHeader('Name')).setValue(name);
    }
    if (payload.photo !== undefined) {
      var photo = String(payload.photo != null ? payload.photo : '').trim();
      if (photo.length > 40000) {
        return responseJSON_({ status: 'error', message: 'Photo is too large to store. Please upload a smaller image.' });
      }
      userSheet.getRange(rowIndex, ensureHeader('Photo')).setValue(photo);
    }

    return responseJSON_({ status: 'success', message: 'Profile updated.' });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

var RECORD_FIELDS = [
  'Date',
  'Day',
  'Name of ToD',
  'Announcement made',
  'Days activities',
  'Staff on Leave',
  'General Observation',
  'Remarks by Principal/VP',
];

function findSheet_(tabName) {
  var name = String(tabName || '').trim();
  if (!name) return null;
  var ss = SpreadsheetApp.openById(TOD_SHEET_ID);
  return ss.getSheetByName(name) || null;
}

function findColumnIndexes_(headers) {
  var map = {};
  for (var i = 0; i < RECORD_FIELDS.length; i++) {
    map[RECORD_FIELDS[i]] = headers.indexOf(RECORD_FIELDS[i]);
  }
  return map;
}

function rowValuesFromPayload_(payload, headers, colMap) {
  var values = [];
  for (var c = 0; c < headers.length; c++) {
    var val = '';
    for (var f = 0; f < RECORD_FIELDS.length; f++) {
      var field = RECORD_FIELDS[f];
      if (colMap[field] === c) {
        val = String(payload[field] != null ? payload[field] : '');
      }
    }
    values.push(val);
  }
  return values;
}

function hasDateInSheet_(sheet, dateStr, excludeRow) {
  var data = sheet.getDataRange().getDisplayValues();
  var headers = data[0];
  var dateCol = headers.indexOf('Date');
  if (dateCol < 0) return false;
  for (var i = 1; i < data.length; i++) {
    if (excludeRow && i === excludeRow) continue;
    if (String(data[i][dateCol]).trim() === String(dateStr || '').trim()) return true;
  }
  return false;
}

function handleSaveRecord(payload) {
  try {
    var sheet = findSheet_(payload.tab);
    if (!sheet) {
      return responseJSON_({ status: 'error', message: 'Month tab "' + payload.tab + '" was not found in the ToD spreadsheet.' });
    }
    var data = sheet.getDataRange().getDisplayValues();
    var headers = data[0];
    var colMap = findColumnIndexes_(headers);
    var dateCol = colMap['Date'];
    if (dateCol < 0) {
      return responseJSON_({ status: 'error', message: 'The tab "' + payload.tab + '" is missing a "Date" column.' });
    }
    var date = String(payload.Date || '').trim();
    if (!date) {
      return responseJSON_({ status: 'error', message: 'A Date is required.' });
    }
    if (hasDateInSheet_(sheet, date, null)) {
      return responseJSON_({ status: 'error', message: 'A record for ' + date + ' already exists in "' + payload.tab + '". Use Edit instead.' });
    }
    sheet.appendRow(rowValuesFromPayload_(payload, headers, colMap));
    return responseJSON_({ status: 'success', message: 'ToD record added.' });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

function handleUpdateRecord(payload) {
  try {
    var sourceSheet = findSheet_(payload.originalTab || payload.tab);
    if (!sourceSheet) {
      return responseJSON_({ status: 'error', message: 'Month tab "' + (payload.originalTab || payload.tab) + '" was not found.' });
    }
    var data = sourceSheet.getDataRange().getDisplayValues();
    var headers = data[0];
    var colMap = findColumnIndexes_(headers);
    var dateCol = colMap['Date'];
    if (dateCol < 0) {
      return responseJSON_({ status: 'error', message: 'The tab is missing a "Date" column.' });
    }
    var originalDate = String(payload.originalDate || payload.Date || '').trim();
    var newDate = String(payload.Date || '').trim();

    var rowIndex = -1;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][dateCol]).trim() === originalDate) {
        rowIndex = i;
        break;
      }
    }
    if (rowIndex === -1) {
      return responseJSON_({ status: 'error', message: 'Could not find the record for ' + originalDate + '.' });
    }

    var targetTab = String(payload.tab || '').trim();
    var isMove = targetTab !== String(payload.originalTab || payload.tab).trim();

    if (isMove) {
      var targetSheet = findSheet_(targetTab);
      if (!targetSheet) {
        return responseJSON_({ status: 'error', message: 'Month tab "' + targetTab + '" was not found in the ToD spreadsheet.' });
      }
      if (hasDateInSheet_(targetSheet, newDate, null)) {
        return responseJSON_({ status: 'error', message: 'A record for ' + newDate + ' already exists in "' + targetTab + '".' });
      }
      var targetData = targetSheet.getDataRange().getDisplayValues();
      var targetHeaders = targetData[0];
      var targetColMap = findColumnIndexes_(targetHeaders);
      targetSheet.appendRow(rowValuesFromPayload_(payload, targetHeaders, targetColMap));
      sourceSheet.deleteRow(rowIndex + 1);
      return responseJSON_({ status: 'success', message: 'ToD record updated.' });
    }

    if (hasDateInSheet_(sourceSheet, newDate, rowIndex + 1)) {
      return responseJSON_({ status: 'error', message: 'A record for ' + newDate + ' already exists in "' + targetTab + '".' });
    }
    var values = rowValuesFromPayload_(payload, headers, colMap);
    sourceSheet.getRange(rowIndex + 1, 1, 1, values.length).setValues([values]);
    return responseJSON_({ status: 'success', message: 'ToD record updated.' });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

function handleDeleteRecord(payload) {
  try {
    var sheet = findSheet_(payload.tab);
    if (!sheet) {
      return responseJSON_({ status: 'error', message: 'Month tab "' + payload.tab + '" was not found in the ToD spreadsheet.' });
    }
    var data = sheet.getDataRange().getDisplayValues();
    var headers = data[0];
    var dateCol = headers.indexOf('Date');
    if (dateCol < 0) {
      return responseJSON_({ status: 'error', message: 'The tab is missing a "Date" column.' });
    }
    var date = String(payload.Date || '').trim();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][dateCol]).trim() === date) {
        sheet.deleteRow(i + 1);
        return responseJSON_({ status: 'success', message: 'ToD record deleted.' });
      }
    }
    return responseJSON_({ status: 'error', message: 'Could not find the record for ' + date + '.' });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}

// Sets one Drive item to "Anyone with the link" (Viewer) so every teacher can
// open the embedded folders/sheets in the dashboard without access requests.
function setAnyoneWithLinkViewer_(id, label) {
  try {
    DriveApp.getFileById(id).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return { id: id, label: label, status: 'shared' };
  } catch (err) {
    try {
      DriveApp.getFolderById(id).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return { id: id, label: label, status: 'shared' };
    } catch (err2) {
      return { id: id, label: label, status: 'error', message: err2.toString() };
    }
  }
}

// Shares every Drive folder/sheet that the dashboard embeds with "Anyone with
// the link" (Viewer). The Users and ToD sheets are intentionally NOT included:
// they are only read server-side, and the Users sheet contains passwords.
function shareAllFolders() {
  var targets = [
    { id: PD_FOLDER_ID, label: 'PD folder' },
    { id: TIMETABLE_FOLDER_ID, label: 'Timetable folder' },
    { id: DIBELS_FOLDER_ID, label: 'DIBELS folder' },
    { id: WELLBEING_FOLDER_ID, label: 'Wellbeing folder' },
    { id: MEETING_MINUTES_FOLDER_ID, label: 'Meeting minutes folder' },
    { id: ACTION_PLAN_FOLDER_ID, label: 'Non-Academic Action Plan folder' },
    { id: PLANS_FOLDER_ID, label: 'Plans folder' },
    { id: DETAIL_OF_TEACHERS_SHEET_ID, label: 'Teachers detail sheet' },
    { id: STUDENTS_DETAIL_SHEET_ID, label: 'Students detail sheet' },
    { id: SCHOOL_CALENDAR_SHEET_ID, label: 'School calendar sheet' },
    { id: CLASS_PP_FOLDER_ID, label: 'Plans - PP' },
    { id: CLASS_1_FOLDER_ID, label: 'Plans - Class 1' },
    { id: CLASS_2_FOLDER_ID, label: 'Plans - Class 2' },
    { id: CLASS_3_FOLDER_ID, label: 'Plans - Class 3' },
    { id: CLASS_4_FOLDER_ID, label: 'Plans - Class 4' },
    { id: CLASS_5_FOLDER_ID, label: 'Plans - Class 5' },
    { id: CLASS_6_FOLDER_ID, label: 'Plans - Class 6' },
    { id: CLASS_7_FOLDER_ID, label: 'Plans - Class 7' },
    { id: CLASS_8_FOLDER_ID, label: 'Plans - Class 8' },
  ];
  var results = [];
  for (var i = 0; i < targets.length; i++) {
    results.push(setAnyoneWithLinkViewer_(targets[i].id, targets[i].label));
  }
  Logger.log(JSON.stringify(results));
  return results;
}

function handleShareAllFolders() {
  try {
    return responseJSON_({ status: 'success', data: shareAllFolders() });
  } catch (error) {
    return responseJSON_({ status: 'error', message: error.toString() });
  }
}
