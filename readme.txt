AUTHORIZED PARTNER - E2E REGISTRATION TEST
==========================================

WHAT THIS IS
------------
A Playwright test that runs through the whole agency registration flow on
https://authorized-partner.vercel.app/ - from clicking "Get Started" on the
landing page all the way to verifying the email OTP. It creates a new random
email and phone number every run so tests don't collide with each other.


HOW IT WORKS
------------
The test (tests/Test1.spec.js) walks through each step:

  1. Landing page       -> click "Get Started"
  2. Register Agency    -> accept terms, click Continue
  3. Personal details   -> name, email, phone, password
  4. Agency details     -> agency name, region, experience, services, address
  5. Email verification -> grab the OTP from Mailosaur, fill it in, verify

The magic is in step 5. After you submit the form, the backend creates a
temp user and emails a 6-digit code. Our helper (utils/mailosaurHelper.js)
waits for that email to land in a Mailosaur inbox and pulls the code out,
then the test types it into the OTP boxes.

The email only exists if the backend actually sent it. If the form submit
fails (e.g. a 429 rate limit), no email is sent and the verification page
never opens. That's expected behavior, not a bug.


PROJECT FILES
-------------
  .env                      Your Mailosaur API key and server ID (secret!)
  playwright.config.js      Loads .env at startup
  tests/Test1.spec.js       The actual test
  utils/mailosaurHelper.js  Random email, random phone, OTP fetcher


SETUP (one time)
----------------
  1. npm install
  2. npm install --save-dev @playwright/test dotenv mailosaur
  3. npx playwright install chromium

  4. Create a .env file in the project root:

       MAILOSAUR_API_KEY=your_key_here
       MAILOSAUR_SERVER_ID=your_server_id_here

     (Get both from your Mailosaur dashboard.)

  5. Make sure .env is in .gitignore. Never commit it.

  6. At the top of playwright.config.js, add:

       import dotenv from 'dotenv';
       dotenv.config();

     This must come before defineConfig, otherwise the env vars aren't
     loaded when the test runs.


RUNNING IT
----------
  npx playwright test tests/Test1.spec.js             (headless)
  npx playwright test tests/Test1.spec.js --headed    (watch the browser)
  npx playwright test tests/Test1.spec.js --trace on  (record for debugging)


THINGS TO KNOW
--------------
- Run the full flow ONCE per day. The backend at stage.cloudedu.com.au
  rate-limits POST /api/tempuser/ with a 24-hour retry-after. Burn through
  your runs and you're locked out until tomorrow.

- If "Next" does nothing and no email arrives, check DevTools Network for
  /api/tempuser/. A 429 means you're rate limited. A 500 means the backend
  broke. A 200 means the bug is somewhere else.

- The app is built with shadcn/Radix, so a lot of "checkboxes" are actually
  <button role="checkbox"> and dropdowns are styled buttons over hidden
  <select> elements. That's why the test uses .click() instead of .check()
  for the services checkboxes, and selectOption() for years of experience.

- The app has a typo: "Test Prepration" (should be Preparation). Copy it
  exactly as-is in the locator or it won't match.

- The OTP input is one hidden field, not six boxes. Fill it once with the
  whole 6-digit code.


DEBUGGING
---------
- Take a screenshot on failure:
    await page.screenshot({ path: 'debug.png', fullPage: true });

- Pause and inspect:
    await page.pause();     (run with --headed)

- Print what's actually on the page:
    console.log(await page.getByRole('combobox').allTextContents());

- Check if the env loaded:
    console.log(!!process.env.MAILOSAUR_API_KEY);


KNOWN ISSUES
------------
1. Backend rate limit (429 with retry-after: 86400). Not fixable from the
   test side. Wait 24 hours, or ask the backend team to whitelist your IP.

2. Mailosaur has its own limits too. The helper retries 3 times on 429, but
   if the daily quota is gone, retries won't help. Check the Mailosaur
   dashboard usage page.


BUILT WITH
----------
Playwright, Mailosaur, and a lot of patience for Radix UI.