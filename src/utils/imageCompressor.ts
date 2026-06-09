const MAX_SIZE_BYTES = 200 * 1024;
const MAX_WIDTH = 1200;
const MAX_HEIGHT = 1200;

export async function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        try {
          const compressed = compress(img, MAX_SIZE_BYTES);
          resolve(compressed);
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function compress(img: HTMLImageElement, maxBytes: number): string {
  let width = img.width;
  let height = img.height;
  let quality = 0.9;

  if (width > MAX_WIDTH || height > MAX_HEIGHT) {
    const ratio = Math.min(MAX_WIDTH / width, MAX_HEIGHT / height);
    width = Math.floor(width * ratio);
    height = Math.floor(height * ratio);
  }

  let result = drawToCanvas(img, width, height, quality);
  let size = getBase64Size(result);

  while (size > maxBytes && quality > 0.1) {
    quality -= 0.1;
    result = drawToCanvas(img, width, height, quality);
    size = getBase64Size(result);
  }

  while (size > maxBytes && (width > 200 || height > 200)) {
    width = Math.floor(width * 0.9);
    height = Math.floor(height * 0.9);
    result = drawToCanvas(img, width, height, quality);
    size = getBase64Size(result);
  }

  return result;
}

function drawToCanvas(img: HTMLImageElement, width: number, height: number, quality: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Failed to get canvas context');
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

function getBase64Size(base64: string): number {
  const base64Length = base64.length - (base64.indexOf(',') + 1);
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return (base64Length * 3) / 4 - padding;
}

export { getBase64Size };

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    return { valid: false, error: '只支持 JPG、PNG、GIF、WebP 格式' };
  }
  if (file.size > 10 * 1024 * 1024) {
    return { valid: false, error: '图片大小不能超过 10MB' };
  }
  return { valid: true };
}
