R14 — CONTACT ERROR APPEARANCE PATCH
===================================
Replace index.html, portfolio-interactions.css and contact-form.js in the
portfolio repository root. Commit and push. Keep all existing assets,
mobile files, Spotify settings and contact-config.json.

The fallback keeps the typed message and displays two underlined text
actions using the portfolio body font. It removes the decorative
button background and border only from those recovery actions.

The "Online messaging has not been connected yet" error indicates a
missing or invalid endpoint in contact-config.json. Do not overwrite an
existing working config. To connect the form:
1. Open your private Google Sheet and Extensions > Apps Script.
2. Use Code.gs from the R13 Google setup, run setupPortfolioContact once,
   and authorize it.
3. Deploy > New deployment > Web app. Execute as Me; access Anyone.
4. Copy the deployed Web app URL ending /exec.
5. Put it in the existing contact-config.json, e.g.
   {"endpoint":"https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"}
   Replace the entire example URL with your actual URL.
6. Commit/push contact-config.json alongside index.html.
7. Test a submission from the published site. Confirm it arrives in
   your private Sheet and Gmail. No real submissions can be tested
   until the deployed URL is known.
