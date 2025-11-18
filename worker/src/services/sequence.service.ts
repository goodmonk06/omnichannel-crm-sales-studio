import { PrismaClient } from '@prisma/client';
import { OpenAI } from 'openai';
import { EmailService } from './email.service';
import { SmsService } from './sms.service';

export class SequenceService {
  private prisma: PrismaClient;
  private openai: OpenAI;
  private emailService: EmailService;
  private smsService: SmsService;

  constructor() {
    this.prisma = new PrismaClient();
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || 'dummy-key',
    });
    this.emailService = new EmailService();
    this.smsService = new SmsService();
  }

  /**
   * Process all pending sequence enrollments
   */
  async processPendingEnrollments() {
    const now = new Date();

    // Find all active enrollments where nextActionAt is in the past
    const pendingEnrollments = await this.prisma.sequenceEnrollment.findMany({
      where: {
        status: 'ACTIVE',
        nextActionAt: {
          lte: now,
        },
      },
      include: {
        sequence: {
          include: {
            steps: {
              orderBy: { stepNumber: 'asc' },
            },
          },
        },
        contact: {
          include: {
            account: true,
          },
        },
      },
    });

    console.log(`\n🔄 [SEQUENCE WORKER] Found ${pendingEnrollments.length} pending enrollments to process`);

    for (const enrollment of pendingEnrollments) {
      try {
        await this.processEnrollment(enrollment);
      } catch (error) {
        console.error(`❌ Error processing enrollment ${enrollment.id}:`, error);
      }
    }
  }

  /**
   * Process a single enrollment
   */
  private async processEnrollment(enrollment: any) {
    const currentStep = enrollment.sequence.steps.find(
      (step: any) => step.stepNumber === enrollment.currentStepNumber
    );

    if (!currentStep) {
      console.log(`⚠️  No step found for enrollment ${enrollment.id}, marking as completed`);
      await this.prisma.sequenceEnrollment.update({
        where: { id: enrollment.id },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      });
      return;
    }

    console.log(`\n📤 Processing enrollment ${enrollment.id}`);
    console.log(`   Contact: ${enrollment.contact.firstName} ${enrollment.contact.lastName}`);
    console.log(`   Sequence: ${enrollment.sequence.name}`);
    console.log(`   Step: ${currentStep.stepNumber} (${currentStep.type})`);

    // Generate personalized content
    const content = await this.generateContent(currentStep, enrollment.contact, enrollment.sequence);

    // Send the message based on step type
    let activityData: any = {
      contactId: enrollment.contact.id,
      accountId: enrollment.contact.accountId,
      type: currentStep.type === 'DM' ? 'DM' : currentStep.type,
      subject: currentStep.subject || `Step ${currentStep.stepNumber}`,
      body: content,
      sentAt: new Date(),
    };

    switch (currentStep.type) {
      case 'EMAIL':
        const emailResult = await this.emailService.send({
          to: enrollment.contact.email,
          from: process.env.FROM_EMAIL || 'noreply@yourcompany.com',
          subject: currentStep.subject || 'Message from our team',
          html: content,
        });
        activityData.externalId = emailResult.id;
        break;

      case 'SMS':
        if (enrollment.contact.phone) {
          const smsResult = await this.smsService.send({
            to: enrollment.contact.phone,
            from: process.env.FROM_PHONE || '+15551234567',
            message: content,
          });
          activityData.externalId = smsResult.id;
        } else {
          console.log(`⚠️  Contact has no phone number, skipping SMS`);
        }
        break;

      case 'DM':
        console.log('💬 [DM] Message would be sent via social media platform (not implemented)');
        break;

      case 'TASK':
        console.log('📝 [TASK] Manual task created for user');
        activityData.type = 'NOTE';
        break;
    }

    // Log the activity
    await this.prisma.activity.create({
      data: activityData,
    });

    // Move to next step or complete enrollment
    const nextStepNumber = currentStep.stepNumber + 1;
    const nextStep = enrollment.sequence.steps.find(
      (step: any) => step.stepNumber === nextStepNumber
    );

    if (nextStep) {
      // Calculate next action time
      const nextActionAt = new Date();
      nextActionAt.setDate(nextActionAt.getDate() + nextStep.delayDays);
      nextActionAt.setHours(nextActionAt.getHours() + nextStep.delayHours);

      await this.prisma.sequenceEnrollment.update({
        where: { id: enrollment.id },
        data: {
          currentStepNumber: nextStepNumber,
          nextActionAt,
        },
      });

      console.log(`✅ Moved to step ${nextStepNumber}, next action at ${nextActionAt.toISOString()}`);
    } else {
      // No more steps, mark as completed
      await this.prisma.sequenceEnrollment.update({
        where: { id: enrollment.id },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      });

      console.log(`🎉 Sequence completed for ${enrollment.contact.firstName} ${enrollment.contact.lastName}`);
    }
  }

  /**
   * Generate personalized content using template and optionally OpenAI
   */
  private async generateContent(step: any, contact: any, sequence: any): Promise<string> {
    const variables = {
      firstName: contact.firstName,
      lastName: contact.lastName,
      fullName: `${contact.firstName} ${contact.lastName}`,
      email: contact.email,
      phone: contact.phone || '',
      title: contact.title || '',
      company: contact.account?.name || '',
      industry: sequence.industry || contact.account?.industry || '',
    };

    // Try to use OpenAI for better personalization
    try {
      const systemPrompt = `You are a professional sales communication writer. Generate a personalized message based on the template provided.
Replace template variables like {{firstName}}, {{company}}, etc. with actual values.
Make it sound natural, professional, and engaging.${sequence.industry ? `\nTarget industry: ${sequence.industry}` : ''}`;

      const userPrompt = `Template: ${step.bodyTemplate}

Contact details:
- Name: ${variables.fullName}
- Title: ${variables.title}
- Company: ${variables.company}
- Industry: ${variables.industry}

Generate a personalized message based on this template. Keep it concise and professional.`;

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      const generatedContent = completion.choices[0]?.message?.content;
      if (generatedContent) {
        return generatedContent;
      }
    } catch (error) {
      console.log('⚠️  OpenAI generation failed, falling back to template replacement');
    }

    // Fallback: simple template variable replacement
    let content = step.bodyTemplate;
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      content = content.replace(regex, value);
    }

    return content;
  }

  /**
   * Close database connection
   */
  async disconnect() {
    await this.prisma.$disconnect();
  }
}
