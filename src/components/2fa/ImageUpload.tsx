import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateImageMD5 } from '@/lib/crypto-utils';
import { toast } from 'sonner';

interface ImageUploadProps {
  onSecretGenerated: (secret: string) => void;
  t: Record<string, string>;
}

export function ImageUpload({ onSecretGenerated, t }: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error(t.imageUploadFailed);
      return;
    }

    try {
      const secret = await calculateImageMD5(file);
      onSecretGenerated(secret);
      toast.success(t.imageUploadSuccess);
    } catch (error) {
      console.error('Error calculating MD5:', error);
      toast.error(t.imageUploadFailed);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          {t.uploadImage}
        </CardTitle>
        <CardDescription>{t.uploadImageDesc}</CardDescription>
      </CardHeader>
      <CardContent>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
          id="image-upload"
        />
        <Button
          onClick={() => fileInputRef.current?.click()}
          variant="outline"
          className="w-full"
        >
          <Upload className="w-4 h-4 mr-2" />
          {t.selectImage}
        </Button>
      </CardContent>
    </Card>
  );
}
