export interface TOTPConfig {
  issuer: string;
  label: string;
  secret: string;
  algorithm?: 'SHA1' | 'SHA256' | 'SHA512';
  digits?: number;
  period?: number;
}

export interface TOTPCode {
  code: string;
  timeRemaining: number;
  period: number;
}

export interface SavedAccount {
  id: string;
  issuer: string;
  label: string;
  secret: string;
  algorithm?: 'SHA1' | 'SHA256' | 'SHA512';
  digits?: number;
  period?: number;
  createdAt: number;
}

export type Language = 'zh' | 'en';
