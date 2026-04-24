import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';

interface ActionButtonsProps {
  onDownload: () => void;
  onCopy: () => Promise<void> | void;
  onRegenerate: () => void;
  disabled?: boolean;
}

export default function ActionButtons({
  onDownload,
  onCopy,
  onRegenerate,
  disabled = false,
}: ActionButtonsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await onCopy();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const baseClass =
    'inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition';

  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={onDownload}
        disabled={disabled}
        className={baseClass}
        style={{
          background: 'var(--color-primary)',
          borderColor: 'var(--color-primary)',
          color: '#fff7ed',
          opacity: disabled ? 0.7 : 1,
        }}
      >
        <Download className="h-4 w-4" />
        Download
      </button>

      <motion.button
        type="button"
        whileHover={{ y: disabled ? 0 : -1 }}
        whileTap={{ scale: disabled ? 1 : 0.98 }}
        onClick={handleCopy}
        disabled={disabled}
        className={baseClass}
        style={{
          background: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-foreground)',
          opacity: disabled ? 0.7 : 1,
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="copied"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="inline-flex items-center gap-2 text-emerald-600"
            >
              <Check className="h-4 w-4" />
              Copied
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="inline-flex items-center gap-2"
            >
              <Copy className="h-4 w-4" />
              Copy
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <button
        type="button"
        onClick={onRegenerate}
        disabled={disabled}
        className={baseClass}
        style={{
          background: 'var(--color-surface)',
          borderColor: 'color-mix(in srgb, var(--color-primary) 35%, var(--color-border))',
          color: 'var(--color-primary)',
          opacity: disabled ? 0.7 : 1,
        }}
      >
        <RefreshCw className="h-4 w-4" />
        Regenerate
      </button>
    </div>
  );
}
