export type Provider = 'anthropic' | 'google';

export interface GeneratedComponent {
  id: string;
  prompt: string;
  code: string;
  createdAt: Date;
}

export interface ComponentHistory {
  id: string;
  prompt: string;
  timestamp: number;
}
