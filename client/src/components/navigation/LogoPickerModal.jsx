import React, { useEffect } from 'react';
import BrandLogo, { DEFAULT_LOGO_VARIANT, LOGO_VARIANTS } from './BrandLogo';

export default function LogoPickerModal({ open, onClose, activeVariant, onSelect }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-10000 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Choose myResult logo style"
    >
      <div
        className="w-full max-w-2xl bg-bg text-text rounded-2xl border border-border-10 dark:border-border-20 p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="font-dot font-bold text-xl tracking-tight">Choose Logo Style</h2>
            <p className="text-xs text-muted-text mt-1">
              Click any icon to preview it live in the navbar and browser tab favicon.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close logo picker"
            className="w-8 h-8 rounded-full border border-border-10 bg-muted-bg flex items-center justify-center cursor-pointer hover:border-accent transition-colors shrink-0"
          >
            <i className="ph ph-x text-base" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {LOGO_VARIANTS.map((item) => {
            const isActive = item.id === activeVariant;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`group text-left p-3.5 rounded-xl border transition-all duration-150 cursor-pointer flex flex-col gap-3 ${
                  isActive
                    ? 'border-accent bg-accent/5'
                    : 'border-border-10 bg-muted-bg hover:border-border-20'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <BrandLogo
                    variant={item.id}
                    size={56}
                    idPrefix="picker"
                    className="transition-transform duration-150 ease-out group-hover:scale-105 shrink-0"
                  />
                  {isActive && (
                    <span className="text-xs font-dot font-bold text-accent">Active</span>
                  )}
                </div>

                <div>
                  <p className="font-dot font-bold text-sm leading-tight">{item.name}</p>
                  <p className="text-xs text-muted-text mt-0.5 leading-snug">{item.subtitle}</p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-border-10">
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#ECf1ff] text-[#121212]">
                    <BrandLogo variant={item.id} size={18} idPrefix="mini-l" />
                    <span className="text-[11px] font-dot">Light</span>
                  </div>
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#121212] text-[#ECf1ff]">
                    <BrandLogo variant={item.id} size={18} idPrefix="mini-d" />
                    <span className="text-[11px] font-dot">Dark</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 mt-5 pt-4 border-t border-border-10">
          <div className="flex items-center gap-2 text-xs text-muted-text">
            <span>Favicon scale:</span>
            <BrandLogo variant={activeVariant} size={16} idPrefix="fav-prev" />
            <span className="font-dot text-text">myResult</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelect(DEFAULT_LOGO_VARIANT)}
              className="px-3.5 py-2 text-xs font-dot border border-border-10 rounded-lg bg-muted-bg hover:border-border-20 cursor-pointer transition-colors"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-dot font-bold rounded-lg bg-accent text-white hover:opacity-90 cursor-pointer transition-opacity"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
