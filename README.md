# Omnichannel CRM & Sales Studio

A production-ready, multi-channel CRM and sales automation platform built for modern sales teams. Features AI-powered content generation, automated follow-up sequences, and comprehensive pipeline management.

## 🎯 Overview

Omnichannel CRM & Sales Studio is a full-stack TypeScript application that unifies customer relationship management, sales pipeline tracking, and automated outreach across multiple channels (Email, SMS, DM). Built with enterprise-grade technologies and designed for scalability.

**Key Capabilities:**
- **Pipeline Management**: Kanban-style deal tracking from Lead to Closed
- **Contact & Account Management**: Unified view of customers and organizations
- **Automated Sequences**: Multi-step email/SMS campaigns with AI personalization
- **Activity Tracking**: Complete history of all customer interactions
- **AI Content Generation**: GPT-4 powered message personalization

## 🏗️ Tech Stack

### Backend
- **NestJS** - Enterprise Node.js framework
- **tRPC** - End-to-end typesafe APIs
- **Prisma ORM** - Type-safe database access
- **PostgreSQL** - Primary database
- **OpenAI API** - AI content generation
- **Zod** - Runtime validation

### Frontend
- **Next.js 14** - React framework with App Router
- **React Query** - Server state management (via tRPC)
- **TailwindCSS** - Utility-first styling
- **date-fns** - Date utilities

### Infrastructure
- **Docker** - Containerization
- **Vitest** - Unit testing
- **ESLint + Prettier** - Code quality

## 📊 Domain Model

```
Account (Company/Individual)
  ├── Contacts (People)
  │     ├── Deals (Sales Opportunities)
  │     ├── Activities (Interactions)
  │     └── SequenceEnrollments (Campaign Membership)
  │
Sequence (Outreach Campaign)
  ├── SequenceSteps (Email/SMS templates)
  └── SequenceEnrollments (Active participants)
```

**Core Entities:**
- **Account**: Corporate or individual customer records
- **Contact**: Individual people with contact details
- **Deal**: Sales opportunities with amount, probability, stage
- **Activity**: Logged interactions (Call, Email, Meeting, DM, Note)
- **Sequence**: Multi-step automated campaigns
- **SequenceStep**: Individual messages with timing and templates
- **SequenceEnrollment**: Contact's progress through a sequence

## 🚀 Getting Started

### Requirements

- **Node.js** 18+
- **PostgreSQL** 14+
- **Docker** (optional, recommended)
- **OpenAI API Key** (for AI features)

### Quick Start with Docker

1. **Clone and setup**
   ```bash
   git clone <repository-url>
   cd omnichannel-crm-sales-studio
   cp .env.example .env
   ```

2. **Configure environment**
   Edit `.env` and set your `OPENAI_API_KEY`

3. **Start everything**
   ```bash
   docker compose up -d
   ```

4. **Run migrations and seed**
   ```bash
   docker compose exec backend npx prisma migrate deploy
   docker compose exec backend npm run db:seed
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001/trpc
   - Database: localhost:5432

### Local Development Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Setup PostgreSQL**
   ```bash
   # Create database
   createdb omnichannel_crm

   # Update DATABASE_URL in backend/.env
   ```

3. **Run migrations**
   ```bash
   npm run db:migrate
   npm run db:generate
   ```

4. **Seed demo data**
   ```bash
   npm run db:seed
   ```

5. **Start development servers**
   ```bash
   npm run dev
   ```

   This starts:
   - Backend on http://localhost:3001
   - Frontend on http://localhost:3000
   - Worker (background processor)

## 📱 Example Flow: Contact Management (Vertical Slice)

This repository includes a complete, working vertical slice for **Contact Management**:

### 1. Create a Contact
```typescript
// Frontend: POST via tRPC
const contact = await trpc.contact.create.mutate({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  title: 'CEO',
  tags: ['dental', 'decision-maker']
});
```

### 2. List All Contacts
Navigate to `/contacts` to see a table of all contacts with:
- Name, email, title
- Account association
- Tags
- Click any row to view details

### 3. View Contact Detail
Navigate to `/contacts/[id]` to see:
- Full contact information
- Associated deals
- Recent activities
- Sequence enrollments
- Metadata (created, updated timestamps)

### 4. Update Contact
Click "Edit" on detail page to modify:
- Personal information
- Contact details
- Tags
- Social media links

### 5. Delete Contact
Click "Delete" on detail page (with confirmation)

**API Routes (tRPC):**
- `contact.list` - Query all contacts
- `contact.get` - Get single contact with relations
- `contact.create` - Create new contact (validated)
- `contact.update` - Update existing contact
- `contact.delete` - Remove contact

**Frontend Pages:**
- `/contacts` - List view
- `/contacts/[id]` - Detail view with edit/delete

## 📜 Available Scripts

### Root Level
```bash
npm run dev              # Start all services (backend + frontend + worker)
npm run build            # Build all services for production
npm run start            # Start all services in production mode
npm test                 # Run tests across all packages
npm run lint             # Lint all packages
npm run db:migrate       # Run database migrations
npm run db:seed          # Seed database with demo data
npm run docker:up        # Start Docker services
npm run docker:down      # Stop Docker services
npm run docker:build     # Rebuild Docker images
npm run docker:logs      # View Docker logs
```

### Backend (`cd backend`)
```bash
npm run dev              # Start with hot reload
npm run build            # Compile TypeScript
npm run start:prod       # Start production server
npm test                 # Run Vitest tests
npm run test:coverage    # Generate coverage report
npm run lint             # Lint TypeScript files
npm run db:migrate       # Run Prisma migrations
npm run db:seed          # Seed database
npm run db:studio        # Open Prisma Studio
```

### Frontend (`cd frontend`)
```bash
npm run dev              # Start Next.js dev server
npm run build            # Build for production
npm start                # Start production server
npm run lint             # Run Next.js linter
npm test                 # Run component tests
```

### Worker (`cd worker`)
```bash
npm run dev              # Start worker with ts-node
npm run build            # Compile TypeScript
npm start                # Start compiled worker
npm test                 # Run tests
npm run lint             # Lint TypeScript files
```

## 🧪 Testing

The project uses **Vitest** for fast, modern testing:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage
```

**Test Coverage:**
- Contact validation logic
- Sequence template variable replacement
- Deal probability calculations
- Date/time calculations for sequences

## 🌱 Demo Data

After running `npm run db:seed`, you'll have:

- **2 Accounts**: Tokyo Dental Clinic, Shibuya Fashion Store
- **3 Contacts**: Sample contacts with various tags
- **3 Deals**: Across different pipeline stages
- **1 Sequence**: "Dental Practice Outreach" with 3 steps
- **2 Activities**: Sample email and call logs

**Try it out:**
1. Go to `/contacts` - see the 3 seeded contacts
2. Click on "Taro Yamada" - view full contact details
3. Go to `/sequences` - see the pre-configured sequence
4. Click "Dental Practice Outreach" - view steps
5. Enroll "Taro Yamada" in the sequence
6. Watch worker logs to see automated messages (every 60s)

## 🔄 Worker Process

The background worker automatically processes sequence enrollments:

1. Polls database every 60 seconds (configurable)
2. Finds enrollments where `nextActionAt <= now`
3. Generates personalized content via OpenAI
4. Sends email/SMS (currently logs to console)
5. Advances to next step or marks complete
6. Logs all activities for tracking

**To view worker in action:**
```bash
# In one terminal
npm run dev:worker

# In another terminal
# Enroll a contact in a sequence via UI
# Watch worker logs for processing
```

## 🔮 Future Extensions

### Planned Integrations
1. **unified-notification-hub**
   - Centralized multi-channel notifications
   - Unified delivery tracking
   - Template management
   - Priority-based routing

2. **ai-sales-call-assistant-template**
   - Real-time call transcription
   - AI-powered call coaching
   - Sentiment analysis
   - Automatic CRM sync

3. **Calendar Integration**
   - Calendly/Cal.com booking
   - Auto-create meeting activities
   - Send calendar invites from sequences

4. **Payment Processing**
   - Stripe integration
   - Invoice generation
   - Payment tracking in deals

5. **Advanced Analytics**
   - Conversion funnels
   - Sequence performance metrics
   - Revenue forecasting
   - Contact scoring

### Technical Improvements
- Authentication (NextAuth.js/Clerk)
- Multi-tenancy support
- Real-time updates (WebSockets)
- Advanced search (Elasticsearch)
- File attachments (S3)
- Audit logging
- Role-based permissions

## 🏢 Production Deployment

### Recommended Stack
- **Frontend**: Vercel
- **Backend**: Railway / Render
- **Database**: Neon / Supabase
- **Worker**: Railway background worker
- **Email**: Resend
- **SMS**: Twilio

### Environment Variables

See `.env.example` for all required variables. Critical ones:

```bash
DATABASE_URL=postgresql://...
OPENAI_API_KEY=sk-...
NEXT_PUBLIC_TRPC_URL=https://your-api.com/trpc
```

### Switching to Real Email/SMS

**Email (Resend):**
```typescript
// backend/src/modules/email/email.service.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const result = await resend.emails.send(params);
```

**SMS (Twilio):**
```typescript
// backend/src/modules/sms/sms.service.ts
import twilio from 'twilio';

const client = twilio(accountSid, authToken);
const result = await client.messages.create(params);
```

## 📚 Documentation

- [SETUP.md](./SETUP.md) - Detailed setup guide
- [CONTRIBUTING.md](./CONTRIBUTING.md) - Contribution guidelines
- [Prisma Schema](./backend/prisma/schema.prisma) - Database structure
- [tRPC Router](./backend/src/trpc/trpc.router.ts) - API definitions

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for:
- Development workflow
- Coding standards
- Pull request process
- Testing requirements

## 📝 License

MIT

---

**Built with ❤️ for modern sales teams**

For questions or issues, please open a GitHub issue.
