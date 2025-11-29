import { useState, useEffect } from 'react';
import { Shield, Key, RefreshCw, Copy, Save, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CodeDisplay } from '@/components/2fa/CodeDisplay';
import { QRCodeDisplay } from '@/components/2fa/QRCodeDisplay';
import { ImageUpload } from '@/components/2fa/ImageUpload';
import { QRScanner } from '@/components/2fa/QRScanner';
import { SavedAccounts } from '@/components/2fa/SavedAccounts';
import { generateSecret, generateTOTP, generateOTPAuthURL, validateSecret } from '@/lib/totp';
import { saveAccount, getAccounts, saveLanguage, getLanguage } from '@/services/storage';
import { useTranslation } from '@/lib/i18n';
import type { Language, SavedAccount } from '@/types/2fa';
import { toast } from 'sonner';
import * as OTPAuth from 'otpauth';

export default function Home() {
  const [language, setLanguage] = useState<Language>(getLanguage());
  const t = useTranslation(language);

  const [issuer, setIssuer] = useState('');
  const [label, setLabel] = useState('');
  const [secret, setSecret] = useState('');
  const [algorithm, setAlgorithm] = useState<'SHA1' | 'SHA256' | 'SHA512'>('SHA1');
  const [digits, setDigits] = useState<number>(6);
  const [period, setPeriod] = useState<number>(30);
  const [totp, setTotp] = useState<OTPAuth.TOTP | null>(null);
  const [savedAccounts, setSavedAccounts] = useState<SavedAccount[]>([]);

  useEffect(() => {
    setSavedAccounts(getAccounts());
  }, []);

  const handleLanguageToggle = () => {
    const newLang = language === 'zh' ? 'en' : 'zh';
    setLanguage(newLang);
    saveLanguage(newLang);
  };

  const handleGenerateSecret = () => {
    const newSecret = generateSecret();
    setSecret(newSecret);
    toast.success(t.generateSecret);
  };

  const handleGenerateCode = () => {
    if (!label.trim()) {
      toast.error(t.emptyAccountName);
      return;
    }

    if (!secret.trim()) {
      toast.error(t.emptySecret);
      return;
    }

    if (!validateSecret(secret)) {
      toast.error(t.invalidSecret);
      return;
    }

    const newTotp = generateTOTP({
      issuer: issuer || 'Authenticator',
      label: label,
      secret: secret.toUpperCase().replace(/\s/g, ''),
      algorithm,
      digits,
      period,
    });

    setTotp(newTotp);
  };

  const handleSaveToLocal = () => {
    if (!totp) return;

    saveAccount({
      issuer: issuer || 'Authenticator',
      label: label,
      secret: secret.toUpperCase().replace(/\s/g, ''),
      algorithm,
      digits,
      period,
    });

    setSavedAccounts(getAccounts());
    toast.success(t.saveSuccess);
  };

  const handleCopyLink = () => {
    if (!totp) return;

    const url = generateOTPAuthURL({
      issuer: issuer || 'Authenticator',
      label: label,
      secret: secret.toUpperCase().replace(/\s/g, ''),
      algorithm,
      digits,
      period,
    });

    navigator.clipboard.writeText(url)
      .then(() => toast.success(t.copySuccess))
      .catch(() => toast.error(t.copyFailed));
  };

  const handleLoadAccount = (account: SavedAccount) => {
    setIssuer(account.issuer);
    setLabel(account.label);
    setSecret(account.secret);
    setAlgorithm(account.algorithm || 'SHA1');
    setDigits(account.digits || 6);
    setPeriod(account.period || 30);
    
    const newTotp = generateTOTP({
      issuer: account.issuer,
      label: account.label,
      secret: account.secret,
      algorithm: account.algorithm,
      digits: account.digits,
      period: account.period,
    });
    setTotp(newTotp);
  };

  const handleScanned = (scannedIssuer: string, scannedLabel: string, scannedSecret: string, scannedAlgorithm?: 'SHA1' | 'SHA256' | 'SHA512', scannedDigits?: number, scannedPeriod?: number) => {
    setIssuer(scannedIssuer);
    setLabel(scannedLabel);
    setSecret(scannedSecret);
    setAlgorithm(scannedAlgorithm || 'SHA1');
    setDigits(scannedDigits || 6);
    setPeriod(scannedPeriod || 30);
    
    const newTotp = generateTOTP({
      issuer: scannedIssuer,
      label: scannedLabel,
      secret: scannedSecret,
      algorithm: scannedAlgorithm,
      digits: scannedDigits,
      period: scannedPeriod,
    });
    setTotp(newTotp);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary rounded-xl">
              <Shield className="w-8 h-8 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">{t.title}</h1>
              <p className="text-muted-foreground mt-1">{t.subtitle}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={handleLanguageToggle}
            className="rounded-full"
          >
            <Languages className="w-5 h-5" />
          </Button>
        </div>

        <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="w-5 h-5" />
                  {t.generateCode}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="issuer">{t.issuer}</Label>
                  <Input
                    id="issuer"
                    value={issuer}
                    onChange={(e) => setIssuer(e.target.value)}
                    placeholder="Google, GitHub, etc."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="label">{t.accountName}</Label>
                  <Input
                    id="label"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder={t.accountPlaceholder}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="secret">{t.secret}</Label>
                  <div className="flex gap-2">
                    <Input
                      id="secret"
                      value={secret}
                      onChange={(e) => setSecret(e.target.value)}
                      placeholder={t.secretPlaceholder}
                      className="font-mono"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleGenerateSecret}
                      title={t.generateNewSecret}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {language === 'zh' ? '由服务提供商提供的密钥字符串（通常为Base32编码）' : 'Secret key provided by the service (usually Base32 encoded)'}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="algorithm">{t.algorithm}</Label>
                    <Select value={algorithm} onValueChange={(value: 'SHA1' | 'SHA256' | 'SHA512') => setAlgorithm(value)}>
                      <SelectTrigger id="algorithm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SHA1">SHA1</SelectItem>
                        <SelectItem value="SHA256">SHA256</SelectItem>
                        <SelectItem value="SHA512">SHA512</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="digits">{t.digits}</Label>
                    <Select value={digits.toString()} onValueChange={(value) => setDigits(Number(value))}>
                      <SelectTrigger id="digits">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="6">{t.digits6}</SelectItem>
                        <SelectItem value="8">{t.digits8}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="period">{t.period}</Label>
                    <Select value={period.toString()} onValueChange={(value) => setPeriod(Number(value))}>
                      <SelectTrigger id="period">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">{t.period30}</SelectItem>
                        <SelectItem value="60">{t.period60}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  onClick={handleGenerateCode}
                  className="w-full"
                  size="lg"
                >
                  {t.generateCode}
                </Button>
              </CardContent>
            </Card>

            {totp && (
              <>
                <CodeDisplay totp={totp} t={t} />

                <div className="grid grid-cols-2 gap-4">
                  <Button
                    onClick={handleSaveToLocal}
                    variant="outline"
                    className="w-full"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {t.saveToLocal}
                  </Button>
                  <Button
                    onClick={handleCopyLink}
                    variant="outline"
                    className="w-full"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {t.copyLink}
                  </Button>
                </div>

                <QRCodeDisplay
                  url={generateOTPAuthURL({
                    issuer: issuer || 'Authenticator',
                    label: label,
                    secret: secret.toUpperCase().replace(/\s/g, ''),
                  })}
                  title={t.qrCodeTitle}
                />
              </>
            )}
          </div>

          <div className="space-y-6">
            <SavedAccounts
              accounts={savedAccounts}
              onLoad={handleLoadAccount}
              onDelete={() => setSavedAccounts(getAccounts())}
              t={t}
            />

            <Tabs defaultValue="upload" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">{t.uploadImage}</TabsTrigger>
                <TabsTrigger value="scan">{t.scanQRCode}</TabsTrigger>
              </TabsList>
              <TabsContent value="upload">
                <ImageUpload
                  onSecretGenerated={(newSecret) => setSecret(newSecret)}
                  t={t}
                />
              </TabsContent>
              <TabsContent value="scan">
                <QRScanner onScanned={handleScanned} t={t} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
