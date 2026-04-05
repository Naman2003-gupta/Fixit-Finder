'use client';

import { useState } from 'react';
import ThreeDIcon from '@/components/ThreeDIcon';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
}

export default function VoiceInput({ onTranscript }: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false);

  const startRecording = () => {
    setIsRecording(true);
    setTimeout(() => {
      const mockText = "My laptop keyboard isn't working properly";
      onTranscript(mockText);
      setIsRecording(false);
    }, 2000);
  };

  return (
    <button
      onClick={startRecording}
      style={{
        ...styles.button,
        background: isRecording ? '#E6B17E' : 'rgba(139, 90, 43, 0.1)',
        animation: isRecording ? 'pulse 1s infinite' : 'none',
      }}
      title="Voice Input"
    >
      <ThreeDIcon name="microphone" size={26} float={!isRecording} />
      {isRecording && <span style={styles.recording}>Recording...</span>}
    </button>
  );
}

const styles = {
  button: {
    padding: '12px 20px',
    border: '1px solid rgba(139, 90, 43, 0.2)',
    borderRadius: '50px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    position: 'relative' as const,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recording: {
    position: 'absolute' as const,
    top: '-20px',
    left: '50%',
    transform: 'translateX(-50%)',
    fontSize: '10px',
    whiteSpace: 'nowrap' as const,
    background: '#8B5A2B',
    color: 'white',
    padding: '2px 8px',
    borderRadius: '12px',
  },
};

if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.6; }
    }
  `;
  document.head.appendChild(style);
}
