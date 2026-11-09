import { TwilioResponse } from '@/types/api/auth';
import twilio from 'twilio';

// Created on first use: the Twilio SDK throws when credentials are missing, and creating the
// client at import time would crash every module that imports this file.
let client: ReturnType<typeof twilio> | null = null;

function getClient() {
  client ??= twilio(
    process.env.TWILIO_ACCOUNT_SID!,
    process.env.TWILIO_AUTH_TOKEN!
  );
  return client;
}

export async function sendSMS(to: string, message: string): Promise<TwilioResponse> {
  try {
    const client = getClient();
    // Using Twilio Verify Service (no custom message, Twilio generates the OTP)
    const verification = await client.verify.v2
      .services(process.env.TWILIO_VERIFY_SERVICE_SID!)
      .verifications
      .create({
        to: to, // +21651906020 format
        channel: 'sms'
      });

    console.log('Verification sent successfully:', verification.sid);
    return { success: true, sid: verification.sid };
  } catch (error: any) {
    console.error('Twilio Verify error:', error);
    return { success: false, error: error.message };
  }
}
