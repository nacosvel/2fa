import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { TOTPCode } from '@/types/2fa';
import * as OTPAuth from 'otpauth';
import { getCurrentCode, getPreviousCode, getNextCode } from '@/lib/totp';

interface CodeDisplayProps {
  totp: OTPAuth.TOTP;
  t: Record<string, string>;
}

export function CodeDisplay({ totp, t }: CodeDisplayProps) {
  const [currentCode, setCurrentCode] = useState<TOTPCode | null>(null);
  const [previousCode, setPreviousCode] = useState<string>('');
  const [nextCode, setNextCode] = useState<string>('');

  useEffect(() => {
    const updateCodes = () => {
      setCurrentCode(getCurrentCode(totp));
      setPreviousCode(getPreviousCode(totp));
      setNextCode(getNextCode(totp));
    };

    updateCodes();
    const interval = setInterval(updateCodes, 1000);

    return () => clearInterval(interval);
  }, [totp]);

  if (!currentCode) return null;

  const progressValue = (currentCode.timeRemaining / currentCode.period) * 100;

  return (
    <div className="space-y-4">
      <Card className="bg-primary-light/20 border-primary/20">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">{t.previousCode}</p>
            <div className="text-2xl font-mono text-muted-foreground/60">
              {previousCode}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-primary/10 border-primary">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <p className="text-sm font-medium text-primary">{t.currentCode}</p>
            <div className="text-5xl font-mono font-bold text-primary tracking-wider">
              {currentCode.code}
            </div>
            <div className="space-y-2">
              <Progress value={progressValue} className="h-2" />
              <p className="text-sm text-muted-foreground">
                {t.timeRemaining}: {currentCode.timeRemaining}{t.seconds}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-primary-light/20 border-primary/20">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">{t.nextCode}</p>
            <div className="text-2xl font-mono text-muted-foreground/60">
              {nextCode}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
