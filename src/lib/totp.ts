import * as OTPAuth from 'otpauth';
import type { TOTPConfig, TOTPCode } from '@/types/2fa';

export function generateSecret(): string {
  const secret = new OTPAuth.Secret({ size: 20 });
  return secret.base32;
}

export function generateTOTP(config: TOTPConfig): OTPAuth.TOTP {
  return new OTPAuth.TOTP({
    issuer: config.issuer,
    label: config.label,
    algorithm: config.algorithm || 'SHA1',
    digits: config.digits || 6,
    period: config.period || 30,
    secret: config.secret,
  });
}

export function getCurrentCode(totp: OTPAuth.TOTP): TOTPCode {
  const now = Date.now();
  const period = totp.period * 1000;
  const timeRemaining = Math.ceil((period - (now % period)) / 1000);
  
  return {
    code: totp.generate(),
    timeRemaining,
    period: totp.period,
  };
}

export function getPreviousCode(totp: OTPAuth.TOTP): string {
  const previousTime = Date.now() - totp.period * 1000;
  return totp.generate({ timestamp: previousTime });
}

export function getNextCode(totp: OTPAuth.TOTP): string {
  const nextTime = Date.now() + totp.period * 1000;
  return totp.generate({ timestamp: nextTime });
}

export function generateOTPAuthURL(config: TOTPConfig): string {
  const totp = generateTOTP(config);
  return totp.toString();
}

export function parseOTPAuthURL(url: string): TOTPConfig | null {
  try {
    const totp = OTPAuth.URI.parse(url);
    if (totp instanceof OTPAuth.TOTP) {
      return {
        issuer: totp.issuer || '',
        label: totp.label || '',
        secret: totp.secret.base32,
        algorithm: totp.algorithm as 'SHA1' | 'SHA256' | 'SHA512',
        digits: totp.digits,
        period: totp.period,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function validateSecret(secret: string): boolean {
  try {
    const base32Regex = /^[A-Z2-7]+=*$/;
    return base32Regex.test(secret.toUpperCase());
  } catch {
    return false;
  }
}
