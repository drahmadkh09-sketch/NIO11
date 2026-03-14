export interface Account {
  id: number;
  handle: string;
  platform: string;
  pod_owner: string;
  backup_owner: string;
  priority_level: 'high' | 'medium' | 'low';
  status_tag: 'active' | 'paused' | 'archived';
  profile_url: string;
  platform_account_id?: string;
  last_post_ts?: string;
  last_ingest_ts?: string;
}

export interface Metric {
  id: number;
  account_id: number;
  date: string;
  reach: number;
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  follower_delta: number;
  total_followers: number;
  reach_7d: number;
  engagement_7d: number;
  likes_7d?: number;
  dislikes_7d?: number;
}

export interface AuditLog {
  id: number;
  account_id: number;
  handle?: string;
  platform?: string;
  reviewer: string;
  timestamp: string;
  thumbnail_ok: boolean;
  captions_ok: boolean;
  cta_ok: boolean;
  cadence_ok: boolean;
  notes: string;
  reviewed: boolean;
}

export interface Insight {
  id: number;
  content: string;
  tags: string; // JSON string of account IDs
  created_at: string;
}

export interface Alert {
  id: number;
  account_id: number;
  handle: string;
  platform: string;
  message: string;
  severity: 'high' | 'medium';
  timestamp: string;
}

export interface ScheduledPost {
  id: number;
  account_id: number;
  handle: string;
  platform: string;
  scheduled_time: string;
  content_type: string;
  caption?: string;
  asset_id?: number;
  asset_title?: string;
  thumbnail_url?: string;
  status: 'scheduled' | 'pending' | 'published';
}

export interface ReadyAsset {
  id: number;
  title: string;
  type: string;
  url: string;
  thumbnail_url?: string;
}

export interface Settings {
  api_keys: {
    gemini: string;
    youtube: string;
    meta: string;
  };
  alert_destinations: {
    email: string;
    slack: string;
    whatsapp: string;
  };
  thresholds: {
    reach_drop: number;
    cadence_gap_hours: number;
  };
}
