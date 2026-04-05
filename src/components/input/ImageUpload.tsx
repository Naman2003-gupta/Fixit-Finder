'use client';

import { useState } from 'react';
import ThreeDIcon from '@/components/ThreeDIcon';

interface ImageUploadProps {
  onImageUpload: (imageData: string) => void;
}

export default function ImageUpload({ onImageUpload }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageData = reader.result as string;
        setPreview(imageData);
        onImageUpload(imageData);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        style={{ display: 'none' }}
        id="image-upload"
      />
      <label htmlFor="image-upload" style={styles.label}>
        <ThreeDIcon name="camera" size={26} />
      </label>
      {preview && (
        <div style={styles.preview}>
          <img src={preview} alt="Preview" style={styles.previewImage} />
          <button onClick={() => setPreview(null)} style={styles.remove}>✕</button>
        </div>
      )}
    </div>
  );
}

const styles = {
  label: {
    padding: '12px 20px',
    border: '1px solid rgba(139, 90, 43, 0.2)',
    borderRadius: '50px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(139, 90, 43, 0.1)',
  },
  preview: {
    position: 'relative' as const,
    marginTop: '10px',
  },
  previewImage: {
    maxWidth: '100px',
    maxHeight: '100px',
    borderRadius: '8px',
  },
  remove: {
    position: 'absolute' as const,
    top: '-8px',
    right: '-8px',
    background: '#8B5A2B',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '20px',
    height: '20px',
    cursor: 'pointer',
    fontSize: '12px',
  },
};
