/**
 * SMS Service (Dummy Implementation)
 * In production, replace with actual SMS provider (Twilio, etc.)
 */

export interface SendSmsParams {
  to: string;
  from: string;
  message: string;
}

export class SmsService {
  async send(params: SendSmsParams): Promise<{ id: string; success: boolean }> {
    console.log('\n📱 [SMS SERVICE] Sending SMS:');
    console.log(`   To: ${params.to}`);
    console.log(`   From: ${params.from}`);
    console.log(`   Message: ${params.message}`);
    console.log('   ✅ SMS sent successfully (dummy mode)\n');

    // In production:
    // const client = new Twilio(accountSid, authToken);
    // const result = await client.messages.create({
    //   to: params.to,
    //   from: params.from,
    //   body: params.message,
    // });
    // return result;

    return {
      id: `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      success: true,
    };
  }
}
