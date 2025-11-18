import { Injectable } from '@nestjs/common';

export interface SendSmsParams {
  to: string;
  message: string;
  from?: string;
}

export interface SmsResponse {
  id: string;
  success: boolean;
}

/**
 * Dummy SMS Service
 * Replace with actual SMS provider (Twilio, etc.) in production
 */
@Injectable()
export class SmsService {
  async send(params: SendSmsParams): Promise<SmsResponse> {
    // Simulate SMS sending
    console.log('📱 [SMS SERVICE] Sending SMS:');
    console.log(`   To: ${params.to}`);
    console.log(`   From: ${params.from || 'DEFAULT_SENDER'}`);
    console.log(`   Message: ${params.message.substring(0, 50)}...`);

    // In production, replace with actual SMS provider:
    // const client = new Twilio(accountSid, authToken);
    // const result = await client.messages.create({
    //   to: params.to,
    //   from: params.from,
    //   body: params.message,
    // });
    // return result;

    // Dummy response
    return {
      id: `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      success: true,
    };
  }

  async sendBatch(messages: SendSmsParams[]): Promise<SmsResponse[]> {
    console.log(`📱 [SMS SERVICE] Sending batch of ${messages.length} SMS messages`);
    return Promise.all(messages.map(msg => this.send(msg)));
  }
}
