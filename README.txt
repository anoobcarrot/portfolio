LEYLA FLACHS PORTFOLIO — R13 CONTACT UPDATE
==========================================

Built on R12. The contact page is the only changed functionality.
No changes to Spotify, avatar, showreel, games, hobbies or existing layouts.

IMPORTANT: The Google backend is not live yet. You need a one-time
deployment under your own Google account. Until configured, the contact
form displays a helpful error and offers a prefilled email draft rather
than claiming messages were sent.

STEP 1 — CREATE YOUR PRIVATE GOOGLE SHEET
------------------------------------------
1. While signed into your portfolio Gmail account (leylaflachs@gmail.com),
   go to https://sheets.google.com and create a new blank spreadsheet.
2. Name it "Portfolio Contact Messages".
3. Leave the spreadsheet private. Do not publish it or share it publicly.
4. Go to Extensions > Apps Script.
5. Replace the default Code.gs contents with the contents of
   google-setup/Code.gs from this ZIP. Save the project.
6. In the toolbar's function dropdown, choose setupPortfolioContact and
   click Run. Review the authorization request for your own script.
   It needs permission to access the spreadsheet and send email via
   MailApp; it does not request access to read your Gmail inbox.
7. Check the spreadsheet: the Portfolio Messages tab will appear with
   Date | Time | Name | Email | Subject | Message | Email notification.
   A hidden eighth column is a nonpersonal unique submission ID to
   avoid storing the same message twice if a network response is lost.
   The Date and Time use America/Detroit (Eastern Time, DST-aware).

STEP 2 — DEPLOY THE CONTACT ENDPOINT
------------------------------------
1. In Apps Script, click Deploy > New deployment.
2. Select type Web app (the gear icon by Select type).
3. Description: Portfolio contact form.
4. Execute as: Me (your Gmail account).
5. Who has access: Anyone (including visitors who are not signed in).
   If only signed-in users are allowed, anonymous website visitors
   will not be able to submit.
6. Click Deploy and approve only the requested permissions for your
   own script. Copy the Web app URL ending in /exec (not /dev).
7. Open the /exec URL in a browser. It should say:
   Portfolio contact endpoint. Submit the contact form on the website
   to leave a message.
   This is a harmless health check, not a message submission.

STEP 3 — CONFIGURE YOUR WEBSITE
--------------------------------
Open contact-config.json in this ZIP. Paste the public /exec URL between
the quotation marks after "endpoint". Leave the rest unchanged.
An example (do not use this placeholder URL):
{
  "endpoint": "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"
}

If you prefer, send the real /exec URL to ChatGPT to insert it for you.
Do NOT share account passwords, OAuth tokens, or your private spreadsheet.

If R12 was installed, copy the following FOUR files to the ROOT of
your existing portfolio:
  index.html
  portfolio-interactions.css
  contact-form.js
  contact-config.json

All other website files are also included in case you need a complete
R13 update. Do not upload google-setup/ to the website; it belongs in
Google Apps Script. Keep your existing assets/ and spotify.json.

Commit/push your website changes with your normal GitHub workflow.
The contact form only shows Message sent! once Google confirms the
message was saved. If Google cannot be reached, the visitor stays on
the contact page, retains the message, and can open a prefilled email
draft or copy the message.

STEP 4 — TEST AFTER PUBLISHING
------------------------------
Send a short test from the contact page. Test a normal subject and
Other with a custom subject. Check the sheet and Gmail inbox. Try
from a signed-out/private browser too: visitors should not be asked to
sign in. Do not rely on the new form until that live test succeeds.
If Google confirmation fails, use the retained direct email fallback.

HOW IT WORKS
-------------
- Every accepted message is saved first, before an email attempt.
- If MailApp reports no daily quota remaining, the row remains saved;
  Email notification reads "Saved — email quota reached".
- If sending an email raises an error, the row remains saved; status
  reads "Saved — email notification failed".
- If the sheet itself cannot store a submission, no success is shown.
- Email recipients are fixed to Leyla, not visitor-controlled. Reply-To
  is the visitor's validated email. Text fields are sanitized to avoid
  interpreting a message as a spreadsheet formula.
- The public form has a honeypot and short-window spam protection
  (30 distinct submissions per minute across this endpoint; not a
  monthly quota). For stronger bot protection, CAPTCHA can be added
  later. The endpoint cannot read or expose the private message sheet.
- Email quota is shared across Google Apps Script use on the account
  (normally 100 recipients/day for personal accounts). Google storage,
  sheet size, account availability, and execution quotas still apply.
- Saved-but-not-emailed messages remain in the sheet for manual review.
  An automated notification digest is not enabled by default.

TESTING
-------
JavaScript syntax checks and mock Apps Script unit tests cover saving
before emailing, custom subjects, duplicate protection, quota exhausted,
email failure, storage failure and the no-false-success logic.
WebKit tests at 390 x 844 and 1440 x 900 verified dropdown width, custom
subject validation, a mock failed submission with preserved fields,
retry with the same request ID, confirmation after acknowledgement, and
resetting via Send another message. No JavaScript errors were captured.
Live deployment, actual email delivery and real account permissions
require your Google setup and a live test.
