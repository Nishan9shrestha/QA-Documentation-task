import { test, expect } from '@playwright/test';
import { generateRandomEmail, getVerificationCodeFromEmail, generateRandomPhoneNumber } from '../utils/mailosaurHelper';

// Helper for delays
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test('First test ', async ({ page }) => {
  // Generate a unique email for this run it is handeled by the mailosaurHelper.js utility function
  const testEmail = generateRandomEmail();
  console.log('Using test email:', testEmail);
  const testPhoneNumber = generateRandomPhoneNumber();
  console.log('Using test phone number:', testPhoneNumber);

  //Link to target page 
  await page.goto('https://authorized-partner.vercel.app/');
  await wait(1500);

  //First page 
  //clicking the Get Started button.
  await page.getByRole('button', { name: 'Get Started' }).first().click();
  await wait(2000);



  //Second page 
  //Confirming we are on the second page by checking "Register Your Agency" text is visible
  await expect(page.getByText('Register Your Agency')).toBeVisible();

  //Ticking the checkbox and asserting it is checked
  const tickBox = page.getByRole('checkbox', { name: 'I agree to the' });
  await tickBox.check();
  await expect(tickBox).toBeChecked();
  await wait(1000);

  //Clicking the continue button and asserting it is enabled
  const buttonContinue = page.getByRole('button', { name: 'continue' });
  await expect(buttonContinue).toBeEnabled();
  await buttonContinue.click();
  await wait(2000);



  //Third page 
  await expect(page.getByText('Provide your personal details')).toBeVisible();

  await page.getByLabel('First Name').fill('Nishant');
  await wait(300);
  await page.getByLabel('Last Name').fill('Manandar');
  await wait(300);

  //Using the generated random email for this test
  await page.getByLabel('Email').fill(testEmail);
  await wait(500);

  //Country code
  await page.getByRole('combobox').first().click();
  await wait(1000); // let dropdown options load
  await page.getByRole('option', { name: /NP |\+977/ }).click();
  await wait(500);

  //Phone number
  await page.locator('input[name="phoneNumber"]').fill(testPhoneNumber);
  await wait(300);

  //Password + confirm
  await page.locator('input[name="password"]').fill('Nishant@123');
  await wait(300);
  await page.locator('input[name="confirmPassword"]').fill('Nishant@123');
  await wait(1000); // let validation finish

  await page.getByRole('button', { name: 'Next' }).click();
  await wait(2500);



  //Fourth page — email verification 
  //Confirming we are on the email verification page
  await expect(page.getByRole('heading', { name: 'Email Verification code', exact: true })).toBeVisible();
  await wait(2000);

  //Wait for the email and extract the 6-digit code. all of this is handeled by the mailosaurHelper.js utility function
  const code = await getVerificationCodeFromEmail(testEmail);
  console.log('Verification code received:', code);
  await wait(1000);

  //Entering the otp code in the input field
  await page.locator('input[autocomplete="one-time-code"]').fill(code);
  await wait(500);

  //Clicking the verify button
  await page.getByRole('button', { name: 'Verify Code' }).click();
  await wait(2500);



  //Fifth page — agency details
  //Ensuring we are on the Agency Details page after successful verification
  await expect(page.getByText('Agency Details')).toBeVisible();

  await page.locator('input[name="agency_name"]').fill('Test Agency');
  await expect(page.locator('input[name="agency_name"]')).toHaveValue('Test Agency');
  await wait(300);

  await page.locator('input[name="role_in_agency"]').fill('Manager');
  await expect(page.locator('input[name="role_in_agency"]')).toHaveValue('Manager');
  await wait(300);

  await page.locator('input[name="agency_email"]').first().fill(testEmail);
  await expect(page.locator('input[name="agency_email"]').first()).toHaveValue(testEmail);
  await wait(300);

  await page.locator('input[name="agency_website"]').fill('www.testagency.com');
  await expect(page.locator('input[name="agency_website"]')).toHaveValue('www.testagency.com');
  await wait(300);

  await page.locator('input[name="agency_address"]').fill('Kathmandu, Nepal');
  await expect(page.locator('input[name="agency_address"]')).toHaveValue('Kathmandu, Nepal');
  await wait(500);


  //Open the region dropdown
  const regionCombo = page.locator('[role="combobox"]')
    .filter({ hasText: 'Select Your Region of Operation' });
  await regionCombo.waitFor({ state: 'visible', timeout: 10000 });
  await regionCombo.click();
  await wait(1200);

  // Debug: list options (you can remove this once it works)
  console.log(await page.locator('div.cursor-pointer').allTextContents());

  //Click Nepal
  await page.locator('div.cursor-pointer').filter({ hasText: 'Nepal' }).click();
  await wait(800);


  await expect(page.getByRole('combobox')).toContainText('Nepal');

  //Continue
  await page.getByRole('button', { name: 'Next' }).click();
  await wait(2500);




  //Sixth page — Experience and Performance Metrics
  //Confirming we are on the Experience and Performance Metrics page
  await expect(page.getByText('Experience and Performance Metrics')).toBeVisible();
  await wait(1000);


  //Selecting the years of experience from the dropdown
  await page.locator('select').selectOption({ label: '3 years' });
  await wait(500);


  await expect(page.locator('select')).toHaveValue('3');

  //Filling out the remaining form fields
  await page.locator('input[name="number_of_students_recruited_annually"]').fill('200');
  await expect(page.locator('input[name="number_of_students_recruited_annually"]')).toHaveValue('200');
  await wait(300);

  //Filling out the focus area and success metrics fields
  await page.locator('input[name="focus_area"]').fill('Undergraduate Programs in the European Union');
  await expect(page.locator('input[name="focus_area"]')).toHaveValue('Undergraduate Programs in the European Union');
  await wait(300);

  //Filling out the success metrics field
  await page.locator('input[name="success_metrics"]').fill('90');
  await expect(page.locator('input[name="success_metrics"]')).toHaveValue('90');
  await wait(500);

  // Career Counseling
  const careerCounseling = page.getByRole('checkbox', { name: 'Career Counseling' });
  await careerCounseling.click();
  await expect(careerCounseling).toBeChecked();
  await wait(400);

  // Admission Applications
  const admission = page.getByRole('checkbox', { name: 'Admission Applications' });
  await admission.click();
  await expect(admission).toBeChecked();
  await wait(400);

  // Visa Processing
  const visa = page.getByRole('checkbox', { name: 'Visa Processing' });
  await visa.click();
  await expect(visa).toBeChecked();
  await wait(400);

  // Test Prepration  ← note: the page spells it "Prepration", copy it exactly
  const testPrep = page.getByRole('checkbox', { name: 'Test Prepration' });
  await testPrep.click();
  await expect(testPrep).toBeChecked();
  await wait(1000);

  await page.getByRole('button', { name: 'Next' }).click();
  await wait(2500);

  //Seventh page and final page 
  await expect(page.getByText('Complete your Agent Profiles')).toBeVisible();

  //Filling out the final form fields
  await page.locator('input[name="agent_registration_number"]').fill('ALN2457');
  await expect(page.locator('input[name="agent_registration_number"]')).toHaveValue('ALN2457');
  await wait(300);

  //Open the region dropdown
  const regionChoose = page.locator('[role="combobox"]')
    .filter({ hasText: 'Choose Your Preferred Countries' });
  await regionChoose.waitFor({ state: 'visible', timeout: 10000 });
  await regionChoose.click();
  await wait(1200);

  // Debug: list options (you can remove this once it works)
  console.log(await page.locator('div.cursor-pointer').allTextContents());

  //Click America
  await page.locator('div.cursor-pointer').filter({ hasText: 'America' }).click();
  await wait(800);

  //Click Canada
  await page.locator('input[name="certificate_details"]').fill('Graduate Certificate in International Education');
  await expect(page.locator('input[name="certificate_details"]')).toHaveValue('Graduate Certificate in International Education');
  await wait(300);

  //Uploading files for the required documents
  await page.locator('input[type="file"]').first().setInputFiles('download/Newfolder/testfile.pdf');
  await page.locator('input[type="file"]').last().setInputFiles('download/Newfolder/testfile1.pdf');
  await wait(1000);

  //Clicking the Submit button and waiting for the submission to process
  await page.getByRole('button', { name: 'Submit' }).click();
  await wait(2500);

  //Final assertion to confirm successful submission
  await expect(page.getByText('Your application has been submitted successfully!')).toBeVisible();

});