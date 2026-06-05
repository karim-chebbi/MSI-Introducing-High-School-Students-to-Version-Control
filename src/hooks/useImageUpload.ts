import { useState } from 'react';
import { uploadListingImage } from '@/lib/storage';

export function useImageUpload() {
  const [uploading, setUploading] = useState(false);

  const upload = async (userId: string, file: File): Promise<string> => {
    setUploading(true);
    try {
      const url = await uploadListingImage(userId, file);
      return url;
    } finally {
      setUploading(false);
    }
  };

  return { upload, uploading };
}
