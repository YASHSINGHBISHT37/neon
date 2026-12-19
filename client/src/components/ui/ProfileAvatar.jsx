/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Pencil, X } from 'lucide-react';
import {
  PRESET_AVATARS,
  getAvatarPreset,
  inferAvatarGroup,
  resolveAvatarId,
} from '../../lib/avatars';

const SIZE_MAP = {
  xs: { box: 'h-7 w-7', pad: 'p-[2px]', text: 'text-[10px]', radius: 'rounded-full' },
  sm: { box: 'h-9 w-9', pad: 'p-[2px]', text: 'text-[11px]', radius: 'rounded-full' },
  md: { box: 'h-11 w-11', pad: 'p-[3px]', text: 'text-[13px]', radius: 'rounded-2xl' },
  lg: { box: 'h-14 w-14', pad: 'p-[3px]', text: 'text-[16px]', radius: 'rounded-2xl' },
  xl: { box: 'h-18 w-18', pad: 'p-[4px]', text: 'text-[20px]', radius: 'rounded-[22px]' },
};

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function AvatarImage({ preset, name, pad, text, className = '' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [preset.src]);

  if (failed) {
    return (
      <span
        className={`flex h-full w-full items-center justify-center font-display font-bold text-slate-700 select-none ${text}`}
        aria-hidden="true"
      >
        {getInitials(name)}
      </span>
    );
  }

  const isCover = preset.fit === 'cover';

  return (
    <img
      src={preset.src}
      alt={preset.label}
      draggable={false}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full select-none ${
        isCover
          ? 'object-cover object-center p-0'
          : `object-contain object-center ${pad}`
      } ${className}`}
    />
  );
}

export function ProfileAvatar({
  avatarId,
  avatarCustom = false,
  enrollmentNo,
  name,
  size = 'sm',
  rounded = 'auto',
  editable = false,
  onClick,
  className = '',
}) {
  const preset = getAvatarPreset(avatarId, enrollmentNo, name, avatarCustom);
  const spec = SIZE_MAP[size] ?? SIZE_MAP.sm;
  const radiusClass =
    rounded === 'full'
      ? 'rounded-full'
      : rounded === 'square'
        ? 'rounded-2xl'
        : spec.radius;

  const badge = (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08),0_2px_8px_rgba(15,23,42,0.12)] ${spec.box} ${radiusClass} ${className}`}
      style={{ backgroundColor: preset.bg }}
      aria-hidden={onClick ? undefined : 'true'}
    >
      <span
        className={`flex h-full w-full items-center justify-center overflow-hidden ${radiusClass}`}
      >
        <AvatarImage
          preset={preset}
          name={name}
          pad={spec.pad}
          text={spec.text}
        />
      </span>
      {editable && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[var(--t-surface)] bg-[var(--t-masthead)] text-[var(--t-bg)] shadow-xs transition-transform duration-150 group-hover:scale-105"
        >
          <Pencil className="h-2.5 w-2.5" />
        </span>
      )}
    </span>
  );

  if (!onClick) return badge;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Change profile avatar for ${name || 'student'}`}
      title="Change profile avatar"
      className={`group relative inline-flex shrink-0 cursor-pointer transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--t-accent)] active:scale-[0.96] ${radiusClass}`}
    >
      {badge}
    </button>
  );
}

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'girl', label: 'Girls' },
  { id: 'boy', label: 'Boys' },
];

export function AvatarPickerModal({
  open,
  onClose,
  selectedAvatarId,
  avatarCustom = false,
  enrollmentNo,
  studentName,
  onSave,
}) {
  const [draftId, setDraftId] = useState(() =>
    resolveAvatarId(selectedAvatarId, enrollmentNo, studentName, avatarCustom)
  );
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (open) {
      setDraftId(
        resolveAvatarId(selectedAvatarId, enrollmentNo, studentName, avatarCustom)
      );
      const inferred = inferAvatarGroup(studentName);
      setFilter(inferred === 'girl' || inferred === 'boy' ? inferred : 'all');
    }
  }, [open, selectedAvatarId, enrollmentNo, studentName, avatarCustom]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const activePreset = getAvatarPreset(draftId, enrollmentNo, studentName, true);

  const visibleAvatars = useMemo(() => {
    if (filter === 'all') return PRESET_AVATARS;
    return PRESET_AVATARS.filter((a) => a.group === filter);
  }, [filter]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          role="dialog"
          aria-modal="true"
          aria-label="Choose profile avatar"
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 p-3 backdrop-blur-md sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            className="ios-liquid-glass w-full max-w-md rounded-[28px] p-6"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--t-border-strong)] sm:hidden" />

            <div className="flex items-start justify-between gap-4 border-b border-[var(--t-border)] pb-4">
              <div>
                <h2 className="font-display text-[19px] font-bold tracking-[-0.02em] text-[var(--t-masthead)]">
                  Choose Profile Avatar
                </h2>
                <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
                  Select a predefined avatar shown on the leaderboard.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close avatar picker"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] transition-colors hover:bg-[var(--t-surface-hover)] hover:text-[var(--t-masthead)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex items-center gap-4 rounded-2xl border border-[var(--t-border)] bg-[var(--t-bg)] p-3.5">
              <ProfileAvatar
                avatarId={draftId}
                avatarCustom
                enrollmentNo={enrollmentNo}
                name={studentName}
                size="lg"
              />
              <div className="min-w-0">
                <p className="truncate font-display text-[15px] font-bold text-[var(--t-masthead)]">
                  {studentName || 'GGSIPU Student'}
                </p>
                <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
                  {activePreset.label}
                  {enrollmentNo ? (
                    <>
                      {' '}
                      · <span className="font-mono tabular-nums">{enrollmentNo}</span>
                    </>
                  ) : null}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-1 rounded-full bg-[var(--t-surface-alt)] p-1">
              {FILTER_TABS.map((tab) => {
                const active = filter === tab.id;
                const count =
                  tab.id === 'all'
                    ? PRESET_AVATARS.length
                    : PRESET_AVATARS.filter((a) => a.group === tab.id).length;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`flex-1 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-all duration-150 ${
                      active
                        ? 'bg-[var(--t-surface)] text-[var(--t-masthead)] shadow-xs'
                        : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                    }`}
                  >
                    {tab.label}{' '}
                    <span className="font-mono text-[11px] font-normal opacity-70 tabular-nums">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="radiogroup"
              aria-label="Available profile avatars"
              className="mt-4 grid max-h-[38vh] grid-cols-3 gap-2.5 overflow-y-auto pr-0.5 sm:grid-cols-4"
            >
              {visibleAvatars.map((preset) => {
                const selected = draftId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setDraftId(preset.id)}
                    className={`relative flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-2.5 transition-all duration-150 active:scale-[0.96] ${
                      selected
                        ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)]'
                        : 'border-[var(--t-border)] bg-[var(--t-bg)] hover:border-[var(--t-border-strong)] hover:bg-[var(--t-surface-alt)]/60'
                    }`}
                  >
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 right-1.5 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--t-accent)] text-[var(--t-accent-text)]"
                      >
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className="flex h-13 w-13 items-center justify-center overflow-hidden rounded-2xl shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08),0_2px_6px_rgba(15,23,42,0.1)]"
                      style={{ backgroundColor: preset.bg }}
                    >
                      <AvatarImage
                        preset={preset}
                        name={preset.label}
                        pad="p-[3px]"
                        text="text-[12px]"
                      />
                    </span>
                    <span
                      className={`text-[11.5px] whitespace-nowrap ${
                        selected
                          ? 'font-semibold text-[var(--t-masthead)]'
                          : 'font-medium text-[var(--t-text-secondary)]'
                      }`}
                    >
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <p className="text-[11.5px] text-[var(--t-text-muted)]">
                Predefined avatars only · no uploads
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="pro-btn-secondary h-9 px-4 text-[12.5px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSave(draftId);
                    onClose();
                  }}
                  className="pro-btn-primary h-9 px-5 text-[12.5px] font-semibold"
                >
                  Save Avatar
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
