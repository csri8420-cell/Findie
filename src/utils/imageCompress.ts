/**
 * Compresses an uploaded image file via an offscreen canvas so that the
 * resulting Data URL fits comfortably under Firestore's 250,000 character rule limit.
 */
export async function compressImageFile(file: File, maxDimension = 800, maxChars = 220000): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });

  if (dataUrl.length <= maxChars && file.type === 'image/jpeg') {
    return dataUrl;
  }

  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl.slice(0, maxChars));
        return;
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      let quality = 0.78;
      let compressed = canvas.toDataURL('image/jpeg', quality);
      while (compressed.length > maxChars && quality > 0.35) {
        quality -= 0.1;
        compressed = canvas.toDataURL('image/jpeg', quality);
      }

      if (compressed.length > maxChars) {
        const smallerCanvas = document.createElement('canvas');
        smallerCanvas.width = Math.max(1, Math.round(canvas.width * 0.65));
        smallerCanvas.height = Math.max(1, Math.round(canvas.height * 0.65));
        const sCtx = smallerCanvas.getContext('2d');
        if (sCtx) {
          sCtx.drawImage(canvas, 0, 0, smallerCanvas.width, smallerCanvas.height);
          compressed = smallerCanvas.toDataURL('image/jpeg', 0.65);
        }
      }

      resolve(compressed);
    };
    img.onerror = () => reject(new Error('Invalid image file'));
    img.src = dataUrl;
  });
}
