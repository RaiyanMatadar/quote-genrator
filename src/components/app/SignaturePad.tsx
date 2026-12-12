import React, { useRef, useState, useEffect, useCallback } from 'react';
import { PenTool, Type, Eraser } from 'lucide-react';
import type { SignatureData } from '../../types/quote';

interface SignaturePadProps {
  signature: SignatureData;
  onChange: (updated: SignatureData) => void;
  labels?: {
    signatureTitle?: string;
    includeSignature?: string;
    typeName?: string;
    drawSignature?: string;
    clear?: string;
    drawHint?: string;
    typePlaceholder?: string;
    signerTitle?: string;
    signedDate?: string;
    statement?: string;
  };
}

export const SignaturePad: React.FC<SignaturePadProps> = ({ signature, onChange, labels = {} }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastDrawnDataUrlRef = useRef<string>('');
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    if (signature.type === 'drawn' && canvasRef.current && signature.dataUrl) {
      if (signature.dataUrl === lastDrawnDataUrlRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = signature.dataUrl;
      }
    }
  }, [signature.type, signature.dataUrl]);

  const getCoordinates = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();

      let clientX = 0;
      let clientY = 0;

      if ('touches' in e) {
        const touch = e.touches[0] ?? e.changedTouches[0];
        if (touch) {
          clientX = touch.clientX;
          clientY = touch.clientY;
        }
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      const scaleX = canvas.width / (rect.width || 1);
      const scaleY = canvas.height / (rect.height || 1);

      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
      };
    },
    []
  );

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if ('touches' in e && e.cancelable) {
      e.preventDefault();
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const { x, y } = getCoordinates(e);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#171717';
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    if ('touches' in e && e.cancelable) {
      e.preventDefault();
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing || !canvasRef.current) return;
    setIsDrawing(false);
    const dataUrl = canvasRef.current.toDataURL('image/png');
    lastDrawnDataUrlRef.current = dataUrl;
    onChange({
      ...signature,
      dataUrl
    });
  };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    lastDrawnDataUrlRef.current = '';
    onChange({
      ...signature,
      dataUrl: ''
    });
  };

  return (
    <div className="bg-(--color-sheet) dark:bg-(--color-sheet-dark) border border-(--color-hairline-warm) dark:border-(--color-hairline-dark) rounded-2xl p-4 sm:p-5 shadow-whisper space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-(--color-body-warm) dark:text-(--color-body-dark) font-medium flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5" /> {labels.signatureTitle || 'Client Acceptance & Signature'}
        </span>
        <label className="inline-flex items-center gap-1.5 min-h-[24px] text-xs text-(--color-body-warm) dark:text-(--color-body-dark) cursor-pointer">
          <input
            type="checkbox"
            checked={signature.enabled}
            onChange={(e) => onChange({ ...signature, enabled: e.target.checked })}
            className="rounded border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) accent-(--color-accent) w-4 h-4"
          />
          <span>{labels.includeSignature || 'Include Signature Section'}</span>
        </label>
      </div>

      {signature.enabled && (
        <div className="space-y-4 pt-3 border-t border-(--color-hairline-warm) dark:border-(--color-hairline-dark)">
          {/* Method tabs: Drawn vs Typed */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={signature.type === 'typed'}
              onClick={() => onChange({ ...signature, type: 'typed' })}
              className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-full flex items-center gap-1.5 active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer ${
                signature.type === 'typed'
                  ? 'bg-(--color-ink-warm) dark:bg-(--color-ink-dark) text-(--color-sheet) dark:text-(--color-ink-warm)'
                  : 'bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-body-warm) dark:text-(--color-body-dark) hover:bg-(--color-hairline-warm)/60 dark:hover:bg-(--color-hairline-dark)'
              }`}
            >
              <Type className="w-3.5 h-3.5" /> {labels.typeName || 'Type Name'}
            </button>
            <button
              type="button"
              aria-pressed={signature.type === 'drawn'}
              onClick={() => onChange({ ...signature, type: 'drawn' })}
              className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-full flex items-center gap-1.5 active:scale-[0.97] transition-[background-color,color,transform] duration-150 ease-[var(--ease-ui)] cursor-pointer ${
                signature.type === 'drawn'
                  ? 'bg-(--color-ink-warm) dark:bg-(--color-ink-dark) text-(--color-sheet) dark:text-(--color-ink-warm)'
                  : 'bg-(--color-surface-card) dark:bg-(--color-surface-card-dark) text-(--color-body-warm) dark:text-(--color-body-dark) hover:bg-(--color-hairline-warm)/60 dark:hover:bg-(--color-hairline-dark)'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" /> {labels.drawSignature || 'Draw Signature'}
            </button>
          </div>

          {signature.type === 'drawn' ? (
            <div className="space-y-2">
              <div className="relative border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-xl bg-white overflow-hidden shadow-whisper">
                <canvas
                  ref={canvasRef}
                  width={600}
                  height={160}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  style={{ touchAction: 'none' }}
                  className="w-full h-32 cursor-crosshair bg-white"
                />
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="absolute bottom-2 right-2 text-xs text-(--color-body-warm) hover:text-(--color-ink-warm) bg-(--color-sheet)/95 border border-(--color-hairline-warm) px-2.5 py-1 rounded-full shadow-whisper flex items-center gap-1 cursor-pointer"
                >
                  <Eraser className="w-3 h-3" /> {labels.clear || 'Clear'}
                </button>
              </div>
              <p className="text-[11px] text-(--color-body-warm) dark:text-(--color-body-dark)">
                {labels.drawHint || 'Sign with your mouse, trackpad, or finger on touch screens.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <input
                type="text"
                aria-label={labels.typeName || 'Authorized signatory name'}
                placeholder={labels.typePlaceholder || 'Enter authorized signatory name...'}
                value={signature.typedName || ''}
                onChange={(e) => onChange({ ...signature, typedName: e.target.value })}
                className="w-full text-sm px-3 py-2 border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-xl bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) placeholder:text-(--color-body-warm)/75 dark:placeholder:text-(--color-body-dark)/70 focus:border-(--color-ink-warm) dark:focus:border-(--color-body-dark) transition-colors"
              />
              {signature.typedName && (
                <div className="p-3 bg-(--color-surface-card)/60 dark:bg-(--color-surface-card-dark)/60 border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-xl text-center">
                  <span className="font-serif italic text-2xl tracking-wide text-(--color-ink-warm) dark:text-(--color-ink-dark)">
                    {signature.typedName}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label htmlFor="sig-signer-title" className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-1">
                {labels.signerTitle || 'Signer Title / Role'}
              </label>
              <input
                id="sig-signer-title"
                type="text"
                placeholder="e.g. Managing Director"
                value={signature.signerTitle || ''}
                onChange={(e) => onChange({ ...signature, signerTitle: e.target.value })}
                className="w-full text-xs px-2.5 py-1.5 border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-xl bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) placeholder:text-(--color-body-warm)/75 dark:placeholder:text-(--color-body-dark)/70 focus:border-(--color-ink-warm) dark:focus:border-(--color-body-dark) transition-colors"
              />
            </div>
            <div>
              <label htmlFor="sig-signed-date" className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-1">
                {labels.signedDate || 'Signed Date'}
              </label>
              <input
                id="sig-signed-date"
                type="date"
                value={signature.signedDate || ''}
                onChange={(e) => onChange({ ...signature, signedDate: e.target.value })}
                className="w-full text-xs px-2.5 py-1.5 border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-xl bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-ink-warm) dark:text-(--color-ink-dark) font-mono focus:border-(--color-ink-warm) dark:focus:border-(--color-body-dark) transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sig-statement" className="text-[11px] font-mono text-(--color-body-warm) dark:text-(--color-body-dark) block mb-1">
              {labels.statement || 'Acceptance Statement'}
            </label>
            <textarea
              id="sig-statement"
              rows={2}
              value={signature.declarationText || ''}
              onChange={(e) => onChange({ ...signature, declarationText: e.target.value })}
              className="w-full text-xs px-2.5 py-1.5 border border-(--color-hairline-warm) dark:border-(--color-hairline-dark-soft) rounded-xl bg-(--color-sheet) dark:bg-(--color-sheet-dark) text-(--color-body-warm) dark:text-(--color-body-dark) focus:border-(--color-ink-warm) dark:focus:border-(--color-body-dark) transition-colors resize-none"
            />
          </div>
        </div>
      )}
    </div>
  );
};
