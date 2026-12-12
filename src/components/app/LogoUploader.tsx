import React, { useRef, useState } from 'react';
import { Upload, X, AlignLeft, AlignCenter, AlignRight, Image as ImageIcon } from 'lucide-react';
import { processLogoFile } from '../../utils/logoProcessor';
import type { Branding } from '../../types/quote';

interface LogoUploaderProps {
  branding: Branding;
  onChange: (updated: Branding) => void;
  onLogoUploaded?: (format: string) => void;
}

export const LogoUploader: React.FC<LogoUploaderProps> = ({ branding, onChange, onLogoUploaded }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    try {
      const processed = await processLogoFile(file);
      onChange({
        ...branding,
        logoUrl: processed.dataUrl
      });
      onLogoUploaded?.(processed.format);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to process image';
      setErrorMsg(msg);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      void handleFile(e.dataTransfer.files[0]);
    }
  };

  const removeLogo = () => {
    onChange({
      ...branding,
      logoUrl: ''
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-mono uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark) font-medium flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5" /> Company Logo
        </label>
        {branding.logoUrl && (
          <button
            type="button"
            onClick={removeLogo}
            className="min-h-[32px] text-xs text-(--color-error-deep) dark:text-(--color-error-text-dark) hover:bg-(--color-error)/10 px-2 py-1 rounded-full flex items-center gap-1 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" /> Remove
          </button>
        )}
      </div>

      {!branding.logoUrl ? (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                void handleFile(e.target.files[0]);
              }
            }}
          />
          <button
            type="button"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`w-full border border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer active:scale-[0.99] transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-ui)] ${
              isDragging
                ? 'border-(--color-accent) bg-(--color-accent)/15 dark:bg-(--color-accent)/10'
                : 'border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) hover:border-(--color-ink-warm)/40 dark:hover:border-(--color-hairline-dark-strong) bg-(--color-surface-card)/50 dark:bg-(--color-surface-card-dark)/50'
            }`}
          >
            <Upload className="w-5 h-5 text-(--color-body-warm) dark:text-(--color-body-dark) mb-1.5" aria-hidden="true" />
            <span className="text-xs font-medium text-(--color-body-warm) dark:text-(--color-body-dark)">Click to upload or drag &amp; drop</span>
            <span className="text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) mt-0.5">PNG, JPG, SVG, WebP, GIF (Max 8MB)</span>
            {errorMsg && <span role="alert" className="text-xs text-(--color-error-deep) dark:text-(--color-error-text-dark) mt-2">{errorMsg}</span>}
          </button>
        </div>
      ) : (
        <div className="bg-(--color-sheet) dark:bg-(--color-sheet-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-xl p-3 space-y-3">
          <div className="flex items-center justify-center p-2 bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-lg max-h-28 overflow-hidden">
            <img
              src={branding.logoUrl}
              alt="Uploaded company logo"
              style={{ width: `${branding.logoWidth}px` }}
              className="max-h-24 object-contain"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) text-xs">
            {/* Width Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) font-mono tabular-nums">
                <span>Size:</span>
                <span>{branding.logoWidth}px</span>
              </div>
              <input
                type="range"
                min="60"
                max="220"
                step="5"
                aria-label="Logo size in pixels"
                value={branding.logoWidth}
                onChange={(e) => onChange({ ...branding, logoWidth: Number(e.target.value) })}
                className="w-full cursor-pointer h-1.5 bg-(--color-hairline-warm) dark:bg-(--color-hairline-dark-soft) rounded-lg appearance-none"
                style={{ accentColor: 'var(--color-accent)' }}
              />
            </div>

            {/* Alignment */}
            <div className="space-y-1">
              <span className="text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark) font-mono">Alignment:</span>
              <div className="flex rounded-xl border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) overflow-hidden bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) p-0.5">
                {(['left', 'center', 'right'] as const).map((align) => (
                  <button
                    key={align}
                    type="button"
                    aria-label={`Align logo ${align}`}
                    aria-pressed={branding.logoAlignment === align}
                    onClick={() => onChange({ ...branding, logoAlignment: align })}
                    className={`flex-1 min-h-[32px] py-1 flex items-center justify-center rounded-lg text-(--color-body-warm) dark:text-(--color-body-dark) active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer ${
                      branding.logoAlignment === align
                        ? 'bg-(--color-paper) dark:bg-(--color-paper-dark) shadow-whisper text-(--color-ink-warm) dark:text-(--color-ink-dark) font-medium'
                        : 'hover:text-(--color-ink-warm) dark:hover:text-(--color-ink-dark)'
                    }`}
                  >
                    {align === 'left' && <AlignLeft className="w-3.5 h-3.5" />}
                    {align === 'center' && <AlignCenter className="w-3.5 h-3.5" />}
                    {align === 'right' && <AlignRight className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
