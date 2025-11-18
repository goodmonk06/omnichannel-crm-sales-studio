import * as dotenv from 'dotenv';
import { SequenceService } from './services/sequence.service';

// Load environment variables
dotenv.config();

const CHECK_INTERVAL_SECONDS = parseInt(process.env.CHECK_INTERVAL_SECONDS || '60');

console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🤖 Omnichannel CRM - Sequence Worker                   ║
║                                                           ║
║   Automated follow-up and outreach engine                ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝

⚙️  Configuration:
   - Check interval: ${CHECK_INTERVAL_SECONDS} seconds
   - Database: ${process.env.DATABASE_URL ? '✅ Connected' : '❌ Not configured'}
   - OpenAI: ${process.env.OPENAI_API_KEY ? '✅ Configured' : '⚠️  Not configured (using fallback)'}

🚀 Worker started at ${new Date().toISOString()}
`);

const sequenceService = new SequenceService();

/**
 * Main worker loop
 */
async function runWorker() {
  try {
    console.log(`\n⏰ [${new Date().toISOString()}] Checking for pending enrollments...`);
    await sequenceService.processPendingEnrollments();
  } catch (error) {
    console.error('❌ Worker error:', error);
  }
}

// Run immediately on start
runWorker();

// Then run on interval
const interval = setInterval(runWorker, CHECK_INTERVAL_SECONDS * 1000);

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n\n🛑 Shutting down worker...');
  clearInterval(interval);
  await sequenceService.disconnect();
  console.log('👋 Worker stopped gracefully');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n\n🛑 Shutting down worker...');
  clearInterval(interval);
  await sequenceService.disconnect();
  console.log('👋 Worker stopped gracefully');
  process.exit(0);
});
