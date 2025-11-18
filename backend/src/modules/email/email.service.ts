import { Injectable } from '@nestjs/common';

export interface SendEmailParams {
  to: string;
  from: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export interface EmailResponse {
  id: string;
  success: boolean;
}

/**
 * Dummy Email Service (Resend-compatible interface)
 * Replace with actual Resend implementation in production
 */
@Injectable()
export class EmailService {
  async send(params: SendEmailParams): Promise<EmailResponse> {
    // Simulate email sending
    console.log('📧 [EMAIL SERVICE] Sending email:');
    console.log(`   To: ${params.to}`);
    console.log(`   From: ${params.from}`);
    console.log(`   Subject: ${params.subject}`);
    console.log(`   HTML length: ${params.html.length} chars`);

    // In production, replace with:
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // const result = await resend.emails.send(params);
    // return result;

    // Dummy response
    return {
      id: `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      success: true,
    };
  }

  async sendBatch(emails: SendEmailParams[]): Promise<EmailResponse[]> {
    console.log(`📧 [EMAIL SERVICE] Sending batch of ${emails.length} emails`);
    return Promise.all(emails.map(email => this.send(email)));
  }
}
