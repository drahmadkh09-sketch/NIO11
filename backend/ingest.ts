import db from './db';
import { socialApi } from './socialApi';

export async function ingest() {
  console.log('Starting ingestion cycle...');
  const accounts = db.prepare("SELECT * FROM accounts WHERE status_tag = 'active'").all() as any[];
  const settingsRaw = db.prepare('SELECT * FROM settings').all() as any[];
  const settings: any = {};
  settingsRaw.forEach(s => settings[s.key] = JSON.parse(s.value));

  for (const account of accounts) {
    try {
      let metrics: any;
      if (account.platform === 'Instagram') {
        metrics = await socialApi.getInstagramMetrics(account.platform_account_id, settings.api_keys.meta);
      } else if (account.platform === 'YouTube') {
        metrics = await socialApi.getYouTubeMetrics(account.platform_account_id, settings.api_keys.youtube);
      } else {
        metrics = await socialApi.fallbackToGemini(account.platform, account.handle, settings.api_keys.gemini);
      }

      const date = new Date().toISOString().split('T')[0];
      
      // Get previous metrics for drop detection
      const prevMetrics = db.prepare('SELECT * FROM account_metrics WHERE account_id = ? ORDER BY date DESC LIMIT 1').get(account.id) as any;

      db.prepare(`
        INSERT INTO account_metrics (account_id, date, reach, likes, comments, saves, shares, follower_delta, total_followers, reach_7d, engagement_7d, likes_7d, dislikes_7d)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        account.id,
        date,
        metrics.reach || 0,
        metrics.likes || 0,
        metrics.comments || 0,
        metrics.saves || 0,
        metrics.shares || 0,
        metrics.follower_delta || 0,
        metrics.total_followers || 0,
        (metrics.reach || 0) * 7, // Simplified 7d reach
        (metrics.engagement || 0) * 7,
        metrics.likes_7d || 0,
        metrics.dislikes_7d || 0
      );

      db.prepare('UPDATE accounts SET last_ingest_ts = ? WHERE id = ?').run(new Date().toISOString(), account.id);

      // Alert Logic: Metric Drop
      if (prevMetrics && metrics.reach < prevMetrics.reach * (1 - settings.thresholds.reach_drop / 100)) {
        const message = `Reach dropped by more than ${settings.thresholds.reach_drop}% for @${account.handle}`;
        createAlert(account.id, message, 'high');
      }

    } catch (error) {
      console.error(`Failed to ingest for @${account.handle}:`, error);
    }
  }

  await checkCadenceGaps(accounts, settings);
  console.log('Ingestion cycle complete.');
}

async function checkCadenceGaps(accounts: any[], settings: any) {
  const now = new Date();
  for (const account of accounts) {
    if (!account.last_post_ts) continue;
    const lastPost = new Date(account.last_post_ts);
    const diffHours = (now.getTime() - lastPost.getTime()) / (1000 * 3600);
    
    if (diffHours > settings.thresholds.cadence_gap_hours) {
      const message = `Cadence gap detected: @${account.handle} has not posted in ${Math.floor(diffHours)} hours.`;
      createAlert(account.id, message, 'medium');
    }
  }
}

function createAlert(accountId: number, message: string, severity: string) {
  // Check if alert already exists recently
  const existing = db.prepare('SELECT * FROM alerts WHERE account_id = ? AND message = ? AND resolved = 0').get(accountId, message);
  if (existing) return;

  db.prepare('INSERT INTO alerts (account_id, message, severity, timestamp) VALUES (?, ?, ?, ?)').run(
    accountId,
    message,
    severity,
    new Date().toISOString()
  );

  sendNotification(message, severity);
}

async function sendNotification(message: string, severity: string) {
  // Notifications disabled as per user request
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  ingest().catch(console.error);
}
