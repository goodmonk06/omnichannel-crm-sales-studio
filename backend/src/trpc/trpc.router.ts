import { initTRPC } from '@trpc/server';
import { z } from 'zod';
import { PrismaService } from '../prisma/prisma.service';
import { OpenAI } from 'openai';

export interface Context {
  prisma: PrismaService;
  openai: OpenAI;
}

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

// Account router
const accountRouter = router({
  list: publicProcedure
    .input(z.object({
      skip: z.number().optional(),
      take: z.number().optional(),
      industry: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const where = input.industry ? { industry: input.industry } : {};
      return ctx.prisma.account.findMany({
        where,
        skip: input.skip,
        take: input.take || 50,
        include: {
          contacts: true,
          deals: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }),

  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.prisma.account.findUnique({
        where: { id: input.id },
        include: {
          contacts: true,
          deals: true,
          activities: true,
        },
      });
    }),

  create: publicProcedure
    .input(z.object({
      name: z.string(),
      type: z.enum(['CORPORATE', 'INDIVIDUAL']),
      industry: z.string().optional(),
      website: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().optional(),
      address: z.string().optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.account.create({
        data: input,
      });
    }),

  update: publicProcedure
    .input(z.object({
      id: z.string(),
      name: z.string().optional(),
      type: z.enum(['CORPORATE', 'INDIVIDUAL']).optional(),
      industry: z.string().optional(),
      website: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().optional(),
      address: z.string().optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.prisma.account.update({
        where: { id },
        data,
      });
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.account.delete({
        where: { id: input.id },
      });
    }),
});

// Contact router
const contactRouter = router({
  list: publicProcedure
    .input(z.object({
      skip: z.number().optional(),
      take: z.number().optional(),
      accountId: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const where = input.accountId ? { accountId: input.accountId } : {};
      return ctx.prisma.contact.findMany({
        where,
        skip: input.skip,
        take: input.take || 50,
        include: {
          account: true,
          deals: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }),

  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.prisma.contact.findUnique({
        where: { id: input.id },
        include: {
          account: true,
          deals: true,
          activities: true,
          sequenceEnrollments: {
            include: {
              sequence: true,
            },
          },
        },
      });
    }),

  create: publicProcedure
    .input(z.object({
      accountId: z.string().optional(),
      firstName: z.string(),
      lastName: z.string(),
      email: z.string().email(),
      phone: z.string().optional(),
      title: z.string().optional(),
      linkedinUrl: z.string().optional(),
      twitterHandle: z.string().optional(),
      tags: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.contact.create({
        data: input,
      });
    }),

  update: publicProcedure
    .input(z.object({
      id: z.string(),
      accountId: z.string().optional(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      title: z.string().optional(),
      linkedinUrl: z.string().optional(),
      twitterHandle: z.string().optional(),
      tags: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.prisma.contact.update({
        where: { id },
        data,
      });
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.contact.delete({
        where: { id: input.id },
      });
    }),
});

// Deal router
const dealRouter = router({
  list: publicProcedure
    .input(z.object({
      skip: z.number().optional(),
      take: z.number().optional(),
      status: z.enum(['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']).optional(),
    }))
    .query(async ({ ctx, input }) => {
      const where = input.status ? { status: input.status } : {};
      return ctx.prisma.deal.findMany({
        where,
        skip: input.skip,
        take: input.take || 100,
        include: {
          account: true,
          contact: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }),

  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.prisma.deal.findUnique({
        where: { id: input.id },
        include: {
          account: true,
          contact: true,
          activities: true,
        },
      });
    }),

  create: publicProcedure
    .input(z.object({
      accountId: z.string().optional(),
      contactId: z.string().optional(),
      name: z.string(),
      amount: z.number().optional(),
      status: z.enum(['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']).optional(),
      probability: z.number().min(0).max(100).optional(),
      expectedCloseDate: z.string().optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const data = {
        ...input,
        expectedCloseDate: input.expectedCloseDate ? new Date(input.expectedCloseDate) : undefined,
      };
      return ctx.prisma.deal.create({
        data,
      });
    }),

  update: publicProcedure
    .input(z.object({
      id: z.string(),
      accountId: z.string().optional(),
      contactId: z.string().optional(),
      name: z.string().optional(),
      amount: z.number().optional(),
      status: z.enum(['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']).optional(),
      probability: z.number().min(0).max(100).optional(),
      expectedCloseDate: z.string().optional(),
      actualCloseDate: z.string().optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...rest } = input;
      const data = {
        ...rest,
        expectedCloseDate: rest.expectedCloseDate ? new Date(rest.expectedCloseDate) : undefined,
        actualCloseDate: rest.actualCloseDate ? new Date(rest.actualCloseDate) : undefined,
      };
      return ctx.prisma.deal.update({
        where: { id },
        data,
      });
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.deal.delete({
        where: { id: input.id },
      });
    }),

  getByStatus: publicProcedure
    .query(async ({ ctx }) => {
      const statuses = ['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'] as const;
      const result: Record<string, any[]> = {};

      for (const status of statuses) {
        result[status] = await ctx.prisma.deal.findMany({
          where: { status },
          include: {
            account: true,
            contact: true,
          },
          orderBy: { createdAt: 'desc' },
        });
      }

      return result;
    }),
});

// Activity router
const activityRouter = router({
  list: publicProcedure
    .input(z.object({
      skip: z.number().optional(),
      take: z.number().optional(),
      contactId: z.string().optional(),
      dealId: z.string().optional(),
      type: z.enum(['CALL', 'EMAIL', 'MEETING', 'DM', 'NOTE']).optional(),
    }))
    .query(async ({ ctx, input }) => {
      const where: any = {};
      if (input.contactId) where.contactId = input.contactId;
      if (input.dealId) where.dealId = input.dealId;
      if (input.type) where.type = input.type;

      return ctx.prisma.activity.findMany({
        where,
        skip: input.skip,
        take: input.take || 50,
        include: {
          account: true,
          contact: true,
          deal: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }),

  create: publicProcedure
    .input(z.object({
      accountId: z.string().optional(),
      contactId: z.string().optional(),
      dealId: z.string().optional(),
      type: z.enum(['CALL', 'EMAIL', 'MEETING', 'DM', 'NOTE']),
      subject: z.string(),
      body: z.string().optional(),
      scheduledAt: z.string().optional(),
      completedAt: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const data = {
        ...input,
        scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : undefined,
        completedAt: input.completedAt ? new Date(input.completedAt) : undefined,
      };
      return ctx.prisma.activity.create({
        data,
      });
    }),
});

// Sequence router
const sequenceRouter = router({
  list: publicProcedure
    .input(z.object({
      skip: z.number().optional(),
      take: z.number().optional(),
      isActive: z.boolean().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const where = input.isActive !== undefined ? { isActive: input.isActive } : {};
      return ctx.prisma.sequence.findMany({
        where,
        skip: input.skip,
        take: input.take || 50,
        include: {
          steps: {
            orderBy: { stepNumber: 'asc' },
          },
          enrollments: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }),

  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.prisma.sequence.findUnique({
        where: { id: input.id },
        include: {
          steps: {
            orderBy: { stepNumber: 'asc' },
          },
          enrollments: {
            include: {
              contact: true,
            },
          },
        },
      });
    }),

  create: publicProcedure
    .input(z.object({
      name: z.string(),
      description: z.string().optional(),
      industry: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.sequence.create({
        data: input,
      });
    }),

  update: publicProcedure
    .input(z.object({
      id: z.string(),
      name: z.string().optional(),
      description: z.string().optional(),
      industry: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.prisma.sequence.update({
        where: { id },
        data,
      });
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.sequence.delete({
        where: { id: input.id },
      });
    }),

  // Add step to sequence
  addStep: publicProcedure
    .input(z.object({
      sequenceId: z.string(),
      type: z.enum(['EMAIL', 'SMS', 'TASK', 'DM']),
      subject: z.string().optional(),
      bodyTemplate: z.string(),
      delayDays: z.number().optional(),
      delayHours: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Get the max step number for this sequence
      const maxStep = await ctx.prisma.sequenceStep.findFirst({
        where: { sequenceId: input.sequenceId },
        orderBy: { stepNumber: 'desc' },
      });

      const stepNumber = (maxStep?.stepNumber || 0) + 1;

      return ctx.prisma.sequenceStep.create({
        data: {
          ...input,
          stepNumber,
          delayDays: input.delayDays || 0,
          delayHours: input.delayHours || 0,
        },
      });
    }),

  // Enroll contact in sequence
  enrollContact: publicProcedure
    .input(z.object({
      sequenceId: z.string(),
      contactId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Get first step to calculate nextActionAt
      const firstStep = await ctx.prisma.sequenceStep.findFirst({
        where: { sequenceId: input.sequenceId, stepNumber: 1 },
      });

      if (!firstStep) {
        throw new Error('Sequence has no steps');
      }

      const nextActionAt = new Date();
      nextActionAt.setDate(nextActionAt.getDate() + firstStep.delayDays);
      nextActionAt.setHours(nextActionAt.getHours() + firstStep.delayHours);

      return ctx.prisma.sequenceEnrollment.create({
        data: {
          sequenceId: input.sequenceId,
          contactId: input.contactId,
          currentStepNumber: 1,
          nextActionAt,
        },
      });
    }),
});

// AI router for content generation
const aiRouter = router({
  generateEmailContent: publicProcedure
    .input(z.object({
      templateId: z.string().optional(),
      bodyTemplate: z.string(),
      contactId: z.string(),
      industry: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Get contact details
      const contact = await ctx.prisma.contact.findUnique({
        where: { id: input.contactId },
        include: {
          account: true,
        },
      });

      if (!contact) {
        throw new Error('Contact not found');
      }

      // Prepare variables for template replacement
      const variables = {
        firstName: contact.firstName,
        lastName: contact.lastName,
        fullName: `${contact.firstName} ${contact.lastName}`,
        email: contact.email,
        title: contact.title || '',
        company: contact.account?.name || '',
        industry: input.industry || contact.account?.industry || '',
      };

      // Build the prompt for OpenAI
      const systemPrompt = `You are a professional sales email writer. Generate a personalized email based on the template provided.
Replace template variables like {{firstName}}, {{company}}, etc. with actual values.
Make it sound natural, professional, and engaging.${input.industry ? `\nTarget industry: ${input.industry}` : ''}`;

      const userPrompt = `Template: ${input.bodyTemplate}

Contact details:
- Name: ${variables.fullName}
- Title: ${variables.title}
- Company: ${variables.company}
- Industry: ${variables.industry}

Generate a personalized email based on this template.`;

      try {
        const completion = await ctx.openai.chat.completions.create({
          model: 'gpt-4-turbo-preview',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.7,
          max_tokens: 500,
        });

        const generatedContent = completion.choices[0]?.message?.content || '';

        return {
          content: generatedContent,
          variables,
        };
      } catch (error) {
        console.error('OpenAI API error:', error);
        // Fallback: simple template replacement
        let content = input.bodyTemplate;
        for (const [key, value] of Object.entries(variables)) {
          content = content.replace(new RegExp(`{{${key}}}`, 'g'), value);
        }
        return {
          content,
          variables,
        };
      }
    }),
});

// Main app router
export const appRouter = router({
  account: accountRouter,
  contact: contactRouter,
  deal: dealRouter,
  activity: activityRouter,
  sequence: sequenceRouter,
  ai: aiRouter,
});

export type AppRouter = typeof appRouter;
