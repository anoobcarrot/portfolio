/**
 * Leyla Flachs — portfolio contact backend.
 * Paste into Extensions > Apps Script in a private spreadsheet.
 * Run setupPortfolioContact once as the owner. Deploy as a Web app (execute
 * as Me; access Anyone). This script never lets a visitor select the recipient.
 */
const CONTACT = Object.freeze({
  recipient:'leylaflachs@gmail.com',
  sheetName:'Portfolio Messages',
  timezone:'America/Detroit',
  spreadsheetProperty:'PORTFOLIO_CONTACT_SPREADSHEET_ID',
  maxPerMinute:30,
  categories:['Job Opportunity','Game Design Collaboration','Freelance / Contract Work','Networking / Industry Connection','Portfolio Feedback','General Enquiry','Other']
});
const HEADERS=['Date','Time','Name','Email','Subject','Message','Email notification','Submission ID'];

function setupPortfolioContact(){
  const book=SpreadsheetApp.getActiveSpreadsheet();
  if(!book)throw new Error('Open your private contact spreadsheet and use Extensions > Apps Script.');
  const properties=PropertiesService.getScriptProperties();
  const existingId=properties.getProperty(CONTACT.spreadsheetProperty);
  if(existingId&&existingId!==book.getId())throw new Error('Already configured for a different spreadsheet.');
  let sheet=book.getSheetByName(CONTACT.sheetName);
  if(!sheet)sheet=book.insertSheet(CONTACT.sheetName);
  if(sheet.getMaxColumns()<HEADERS.length)sheet.insertColumnsAfter(sheet.getMaxColumns(),HEADERS.length-sheet.getMaxColumns());
  if(sheet.getLastRow()===0){
    sheet.getRange(1,1,1,HEADERS.length).setValues([HEADERS]);
  }else{
    const existing=sheet.getRange(1,1,1,HEADERS.length).getDisplayValues()[0];
    if(existing.join('|')!==HEADERS.join('|'))throw new Error('Portfolio Messages already contains different headers. Create a blank private spreadsheet to avoid overwriting your data.');
  }
  book.setSpreadsheetTimeZone(CONTACT.timezone);
  sheet.setFrozenRows(1);
  sheet.getRange(1,1,1,HEADERS.length).setBackground('#552c40').setFontColor('#fce5ef').setFontWeight('bold');
  sheet.setColumnWidth(1,120);sheet.setColumnWidth(2,112);sheet.setColumnWidth(3,180);
  sheet.setColumnWidth(4,250);sheet.setColumnWidth(5,245);sheet.setColumnWidth(6,470);sheet.setColumnWidth(7,215);
  sheet.getRange('F:F').setWrap(true);
  sheet.hideColumns(8);
  properties.setProperty(CONTACT.spreadsheetProperty,book.getId());
  SpreadsheetApp.flush();
  // Checks authorization/quota without sending a test email.
  console.log('Contact sheet is ready. Email recipients remaining today: '+MailApp.getRemainingDailyQuota());
}

function doGet(){
  return ContentService.createTextOutput('Portfolio contact endpoint. Submit the contact form on the website to leave a message.');
}

function cellText_(value){
  // Prevent visitor-supplied spreadsheet formulas, including leading whitespace.
  const text=String(value);
  return /^\s*[=+\-@]/.test(text)?"'"+text:text;
}
function string_(value){return String(value==null?'':value).trim();}
function result_(params,id,ok,message){
  const result={type:'portfolio-contact-result',requestId:id,ok:ok,message:message};
  if(params.responseMode==='frame'){
    // The frame contains only the acknowledgement, never visitor data.
    // Restrict postMessage to the requesting HTTPS origin (or localhost in a
    // local test). No account data, tokens, or UI is exposed.
    const origin=string_(params.replyOrigin);
    const validOrigin=/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(origin)||/^http:\/\/(localhost|127\.0\.0\.1)(?::\d+)?$/.test(origin);
    const target=validOrigin?origin:'https://anoobcarrot.github.io';
    const js=JSON.stringify(result).replace(/</g,'\\u003c');
    return HtmlService.createHtmlOutput('<!doctype html><meta charset="utf-8"><p>Contact request processed.</p><script>window.top.postMessage('+js+','+JSON.stringify(target)+');</script>')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
function findSubmission_(sheet,id){
  const count=sheet.getLastRow()-1;
  if(count<1)return null;
  return sheet.getRange(2,8,count,1).createTextFinder(id).matchEntireCell(true).findNext();
}
function rateAllowed_(){
  // Shared short-window abuse protection, not a monthly submission allowance.
  // The caller holds the script lock, so simultaneous requests cannot evade it.
  const cache=CacheService.getScriptCache();
  const key='portfolio-contact-rate-'+Math.floor(Date.now()/60000);
  const count=Number(cache.get(key)||0);
  if(count>=CONTACT.maxPerMinute)return false;
  cache.put(key,String(count+1),120);
  return true;
}
function doPost(e){
  const params=e&&e.parameter?e.parameter:{};
  const id=string_(params.requestId);
  const send=(ok,message)=>result_(params,id,ok,message);
  if(!/^[a-f0-9-]{32,64}$/i.test(id))return send(false,'Invalid contact request. Reload the contact page and try again.');
  const name=string_(params.name),email=string_(params.email),message=string_(params.message);
  const category=string_(params.subject_category),custom=string_(params.custom_subject);
  if(string_(params.website))return send(false,'This message could not be accepted.');
  if(!name||name.length>120||email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||/[\r\n]/.test(email)||!message||message.length>5000||!CONTACT.categories.includes(category)){
    return send(false,'Please check the name, email, subject and message fields.');
  }
  if(category==='Other'&&(!custom||custom.length>120||/[\r\n]/.test(custom)))return send(false,'Please enter a custom subject of 120 characters or fewer.');
  const subject=category==='Other'?custom:category;
  const lock=LockService.getScriptLock();
  let locked=false,saved=false;
  try{
    locked=lock.tryLock(10000);
    if(!locked)return send(false,'The contact service is busy. Please try again shortly.');
    const spreadsheetId=PropertiesService.getScriptProperties().getProperty(CONTACT.spreadsheetProperty);
    if(!spreadsheetId)return send(false,'Online messaging is not configured yet. Please email Leyla directly.');
    const book=SpreadsheetApp.openById(spreadsheetId);
    const sheet=book.getSheetByName(CONTACT.sheetName);
    if(!sheet)return send(false,'The contact inbox is unavailable. Please email Leyla directly.');
    // A repeat request after a network timeout must not send a second email.
    if(findSubmission_(sheet,id))return send(true,'Your message has already been saved.');
    if(!rateAllowed_())return send(false,'Too many contact submissions right now. Please wait a moment and try again.');
    const now=new Date();
    const date=Utilities.formatDate(now,CONTACT.timezone,'yyyy-MM-dd');
    const time=Utilities.formatDate(now,CONTACT.timezone,'h:mm:ss a z');
    const row=sheet.getLastRow()+1;
    if(row>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),Math.max(50,row-sheet.getMaxRows()));
    const range=sheet.getRange(row,1,1,HEADERS.length);
    range.setNumberFormat('@');
    range.setValues([[date,time,cellText_(name),cellText_(email),cellText_(subject),cellText_(message),'Saved — notification pending',id]]);
    SpreadsheetApp.flush(); // The message must be committed before attempting email.
    saved=true;
    let notification='Saved — email notification failed';
    try{
      if(MailApp.getRemainingDailyQuota()>0){
        MailApp.sendEmail({
          to:CONTACT.recipient,
          replyTo:email,
          name:'Leyla Flachs Portfolio',
          subject:'Portfolio contact — '+subject,
          body:'Date: '+date+'\nTime: '+time+'\nName: '+name+'\nEmail: '+email+'\nSubject: '+subject+'\n\n'+message+'\n\nA copy is saved in your Portfolio Messages sheet.'
        });
        notification='Sent';
      }else notification='Saved — email quota reached';
    }catch(error){
      // Store the message regardless of notification problems.
      console.warn('Email notification failed for a stored portfolio contact.');
    }
    try{sheet.getRange(row,7).setValue(notification);SpreadsheetApp.flush();}catch(error){console.warn('Could not update contact notification status.');}
    return send(true,'Your message was saved successfully.');
  }catch(error){
    console.warn('Contact submission encountered a storage or processing error.');
    // The endpoint never claims the message was saved unless a row was committed.
    // If a response is lost, the browser reuses the same ID when it retries.
    return saved?send(true,'Your message was saved.'):send(false,'We could not confirm that your message was saved.');
  }finally{
    if(locked)lock.releaseLock();
  }
}
