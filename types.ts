// types.ts

export enum Platform {
  TikTok = 'TikTok',
  Instagram = 'Instagram',
  YouTubeShorts = 'YouTube Shorts',
  Facebook = 'Facebook',
  Twitter = 'X (Twitter)',
}

export interface CaptionVariation {
  caption: string;
  hashtags: string;
}

export interface Feedback {
  id: string;
  comment: string;
  timestamp: string;
}

export interface TrackingEvent {
  id: string;
  event: string;
  timestamp: string;
  details: Record<string, any>;
}
