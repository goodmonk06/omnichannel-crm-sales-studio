/**
 * Email Service (Dummy Implementation)
 * In production, replace with actual Resend API calls
 */

export interface SendEmailParams {
  to: string;
  from: string;
  subject: string;
  html: string;
}

export class EmailService {
  async send(params: SendEmailParams): Promise<{ id: string; success: boolean }> {
    console.log('\n📧 [EMAIL SERVICE] Sending email:');
    console.log(`   To: ${params.to}`);
    console.log(`   From: ${params.from}`);
    console.log(`   Subject: ${params.subject}`);
    console.log(`   Body preview: ${params.html.substring(0, 100)}...`);
    console.log('   ✅ Email sent successfully (dummy mode)\n');

    // In production:
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // const result = await resend.emails.send(params);
    // return result;

    return {
      id: `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      success: true,
    };
  }
}
