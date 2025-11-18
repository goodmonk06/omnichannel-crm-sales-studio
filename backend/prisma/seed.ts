import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create sample accounts
  const dentalClinic = await prisma.account.create({
    data: {
      name: 'Tokyo Dental Clinic',
      type: 'CORPORATE',
      industry: 'dental',
      email: 'info@tokyodental.com',
      phone: '+81-3-1234-5678',
      website: 'https://tokyodental.com',
    },
  });

  const retailStore = await prisma.account.create({
    data: {
      name: 'Shibuya Fashion Store',
      type: 'CORPORATE',
      industry: 'retail',
      email: 'contact@shibuyafashion.com',
      phone: '+81-3-9876-5432',
    },
  });

  console.log('✅ Created 2 accounts');

  // Create sample contacts
  const contact1 = await prisma.contact.create({
    data: {
      accountId: dentalClinic.id,
      firstName: 'Taro',
      lastName: 'Yamada',
      email: 'yamada@tokyodental.com',
      phone: '+81-90-1234-5678',
      title: 'Clinic Director',
      tags: ['dental', 'decision-maker'],
    },
  });

  const contact2 = await prisma.contact.create({
    data: {
      accountId: retailStore.id,
      firstName: 'Hanako',
      lastName: 'Sato',
      email: 'sato@shibuyafashion.com',
      phone: '+81-90-9876-5432',
      title: 'Store Manager',
      tags: ['retail', 'warm-lead'],
    },
  });

  const contact3 = await prisma.contact.create({
    data: {
      firstName: 'John',
      lastName: 'Smith',
      email: 'john@example.com',
      phone: '+1-555-123-4567',
      title: 'Sales Director',
      tags: ['tech', 'cold-lead'],
    },
  });

  console.log('✅ Created 3 contacts');

  // Create sample deals
  await prisma.deal.create({
    data: {
      accountId: dentalClinic.id,
      contactId: contact1.id,
      name: 'New Patient Management System',
      amount: 500000,
      status: 'PROPOSAL',
      probability: 60,
      expectedCloseDate: new Date('2024-03-31'),
    },
  });

  await prisma.deal.create({
    data: {
      accountId: retailStore.id,
      contactId: contact2.id,
      name: 'POS System Upgrade',
      amount: 300000,
      status: 'NEGOTIATION',
      probability: 80,
      expectedCloseDate: new Date('2024-02-28'),
    },
  });

  await prisma.deal.create({
    data: {
      contactId: contact3.id,
      name: 'CRM Implementation',
      amount: 1000000,
      status: 'LEAD',
      probability: 20,
    },
  });

  console.log('✅ Created 3 deals');

  // Create sample sequence
  const dentalSequence = await prisma.sequence.create({
    data: {
      name: 'Dental Practice Outreach',
      description: 'Automated follow-up sequence for dental practices',
      industry: 'dental',
      isActive: true,
    },
  });

  // Add steps to sequence
  await prisma.sequenceStep.create({
    data: {
      sequenceId: dentalSequence.id,
      stepNumber: 1,
      type: 'EMAIL',
      subject: 'Improve Your Practice Efficiency',
      bodyTemplate: `Hi {{firstName}},

I noticed {{company}} is a leading dental practice in the area.

I wanted to reach out because we help dental clinics like yours streamline patient management and increase revenue by 30% on average.

Would you be open to a quick 15-minute call to discuss how we can help {{company}}?

Best regards,
Sales Team`,
      delayDays: 0,
      delayHours: 0,
    },
  });

  await prisma.sequenceStep.create({
    data: {
      sequenceId: dentalSequence.id,
      stepNumber: 2,
      type: 'EMAIL',
      subject: 'Quick follow-up',
      bodyTemplate: `Hi {{firstName}},

Just following up on my previous email. I understand you're busy running {{company}}.

I'd love to show you a quick demo of how our system can save your staff 10+ hours per week on administrative tasks.

Do you have 15 minutes this week?

Best,
Sales Team`,
      delayDays: 3,
      delayHours: 0,
    },
  });

  await prisma.sequenceStep.create({
    data: {
      sequenceId: dentalSequence.id,
      stepNumber: 3,
      type: 'SMS',
      bodyTemplate: `Hi {{firstName}}! Quick question - would you be interested in learning how {{company}} can improve patient retention? - Sales Team`,
      delayDays: 2,
      delayHours: 0,
    },
  });

  console.log('✅ Created 1 sequence with 3 steps');

  // Create sample activities
  await prisma.activity.create({
    data: {
      contactId: contact1.id,
      accountId: dentalClinic.id,
      type: 'EMAIL',
      subject: 'Initial outreach',
      body: 'Sent introduction email about patient management system',
      sentAt: new Date(),
    },
  });

  await prisma.activity.create({
    data: {
      contactId: contact2.id,
      type: 'CALL',
      subject: 'Discovery call',
      body: 'Discussed current POS system pain points',
      completedAt: new Date(),
    },
  });

  console.log('✅ Created 2 activities');

  console.log('\n🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
