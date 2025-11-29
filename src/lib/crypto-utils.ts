import CryptoJS from 'crypto-js';

export async function calculateImageMD5(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
        const md5Hash = CryptoJS.MD5(wordArray);
        const base32 = convertMD5ToBase32(md5Hash.toString());
        resolve(base32);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsArrayBuffer(file);
  });
}

function convertMD5ToBase32(md5Hex: string): string {
  const bytes = CryptoJS.enc.Hex.parse(md5Hex);
  const base32Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let result = '';
  let bits = 0;
  let value = 0;

  const byteArray = [];
  for (let i = 0; i < bytes.sigBytes; i++) {
    byteArray.push((bytes.words[i >>> 2] >>> (24 - (i % 4) * 8)) & 0xff);
  }

  for (const byte of byteArray) {
    value = (value << 8) | byte;
    bits += 8;

    while (bits >= 5) {
      result += base32Chars[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    result += base32Chars[(value << (5 - bits)) & 31];
  }

  while (result.length % 8 !== 0) {
    result += '=';
  }

  return result;
}
