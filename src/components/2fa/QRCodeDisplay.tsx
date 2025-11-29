import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Card, CardContent } from '@/components/ui/card';

interface QRCodeDisplayProps {
  url: string;
  title: string;
}

export function QRCodeDisplay({ url, title }: QRCodeDisplayProps) {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  useEffect(() => {
    QRCode.toDataURL(url, {
      width: 256,
      margin: 2,
      color: {
        dark: '#2ECC71',
        light: '#FFFFFF',
      },
    })
      .then(setQrCodeDataUrl)
      .catch(console.error);
  }, [url]);

  if (!qrCodeDataUrl) return null;

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col items-center space-y-4">
          <img
            src={qrCodeDataUrl}
            alt="QR Code"
            className="w-64 h-64 rounded-lg"
          />
          <p className="text-sm text-center text-muted-foreground max-w-xs">
            {title}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
