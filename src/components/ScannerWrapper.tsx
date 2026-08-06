import React from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';

interface ScannerWrapperProps {
  onScan: (text: string) => void;
  onError?: (error: any) => void;
}

export default function ScannerWrapper({ onScan, onError }: ScannerWrapperProps) {
  const handleScan = (detected: any) => {
    if (!detected) return;

    // Robust extraction supporting multiple library version formats
    if (Array.isArray(detected)) {
      const code = detected[0]?.rawValue || detected[0]?.text;
      if (code) onScan(code);
    } else if (typeof detected === 'string') {
      onScan(detected);
    } else if (typeof detected === 'object') {
      const code = detected.rawValue || detected.text || detected.value;
      if (code) onScan(code);
    }
  };

  return (
    <div className="w-full h-full overflow-hidden rounded-2xl border border-slate-850 bg-black flex items-center justify-center relative">
      <Scanner
        onScan={handleScan}
        onError={(err) => {
          console.error('QR Scanner Component Error:', err);
          if (onError) onError(err);
        }}
        allowMultiple={true} // Continuous camera feed
        scanDelay={1000} // Time delay between scanner triggers
        components={{
          torch: false, // Default off
        }}
        styles={{
          container: {
            width: '100%',
            height: '100%',
          },
          video: {
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }
        }}
      />
    </div>
  );
}
