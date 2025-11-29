import { useRef, useState } from 'react';
import { Scan, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import jsQR from 'jsqr';
import { parseOTPAuthURL } from '@/lib/totp';
import { toast } from 'sonner';

interface QRScannerProps {
  onScanned: (issuer: string, label: string, secret: string, algorithm?: 'SHA1' | 'SHA256' | 'SHA512', digits?: number, period?: number) => void;
  t: Record<string, string>;
}

export function QRScanner({ onScanned, t }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);

  const startScanning = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        streamRef.current = stream;
        setIsScanning(true);
        scanQRCode();
      }
    } catch (error) {
      console.error('Camera access error:', error);
      toast.error(t.noCamera);
    }
  };

  const stopScanning = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    setIsScanning(false);
  };

  const scanQRCode = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx || video.readyState !== video.HAVE_ENOUGH_DATA) {
      animationRef.current = requestAnimationFrame(scanQRCode);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height);

    if (code) {
      const config = parseOTPAuthURL(code.data);
      if (config) {
        onScanned(config.issuer, config.label, config.secret, config.algorithm, config.digits, config.period);
        toast.success(t.scanSuccess);
        stopScanning();
        return;
      }
    }

    animationRef.current = requestAnimationFrame(scanQRCode);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Scan className="w-5 h-5" />
          {t.scanQRCode}
        </CardTitle>
        <CardDescription>{t.scanQRCodeDesc}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isScanning && (
          <div className="relative w-full aspect-video bg-muted rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
            />
            <canvas ref={canvasRef} className="hidden" />
          </div>
        )}
        <Button
          onClick={isScanning ? stopScanning : startScanning}
          variant={isScanning ? 'destructive' : 'outline'}
          className="w-full"
        >
          <Camera className="w-4 h-4 mr-2" />
          {isScanning ? t.stopScan : t.startScan}
        </Button>
      </CardContent>
    </Card>
  );
}
