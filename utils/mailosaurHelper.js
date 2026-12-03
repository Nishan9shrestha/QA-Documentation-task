import MailosaurClient from 'mailosaur';

// Initialize the Mailosaur client with your API key and server ID
const mailosaur = new MailosaurClient(process.env.MAILOSAUR_API_KEY);
const serverId = process.env.MAILOSAUR_SERVER_ID;

// Generate a random email address using the Mailosaur server ID
export function generateRandomEmail() {
  // Generate a random string to ensure uniqueness
  const randomString = (Math.random() + 1).toString(36).substring(7);
  return `${randomString}@${serverId}.mailosaur.net`;
}

// Function to retrieve the verification code from the email sent to the generated address
export async function getVerificationCodeFromEmail(emailAddress, timeout = 30000) {
  const message = await mailosaur.messages.get(
    serverId,
    { sentTo: emailAddress },
    { timeout }
  );

  // Extract the verification code from the email content. This assumes the code is in the email body and is a 6-digit number.
  const code = message.html?.codes?.[0] ?? message.text?.codes?.[0];
  if (!code?.value) {
    throw new Error(`No verification code found in email sent to ${emailAddress}`);
  }
  return code.value;
}

// Function to generate a random phone number with a specific format
export function generateRandomPhoneNumber() {
  const sixDigits = Math.floor(100000 + Math.random() * 900000).toString(); // 100000–999999
  return `9818${sixDigits}`;
}