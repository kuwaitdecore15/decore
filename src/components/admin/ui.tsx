"use client";

import { useState, type ReactNode } from "react";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  FolderOpen,
  Globe,
  Images,
  Inbox,
  Layers,
  Loader2,
  ScrollText,
  Trash2,
  Users,
  type LucideIcon,
} from "lucide-react";

/**
 * Admin design system primitives — charcoal/gold on ivory, matching the
 * public brand. Shared by every admin screen.
 */

export const inputCls =
  "w-full rounded-lg border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition placeholder:text-stone2/60 focus:border-gold focus:ring-2 focus:ring-gold/20";

export const selectCls = inputCls;

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-charcoal px-4 py-2.5 text-sm font-semibold text-ivory transition hover:bg-charcoal-light disabled:cursor-not-allowed disabled:opacity-50";

export const btnGold =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:bg-gold-dark hover:text-ivory disabled:cursor-not-allowed disabled:opacity-50";

export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-charcoal/15 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:border-gold hover:text-gold-dark disabled:cursor-not-allowed disabled:opacity-50";

export const btnDanger =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50";

// ── Page header ─────────────────────────────────────────────────────────────

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-heading text-2xl text-charcoal lg:text-3xl">{title}</h1>
        {description ? <p className="mt-1.5 text-sm text-stone2">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

// ── Card ────────────────────────────────────────────────────────────────────

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-card border border-charcoal/8 bg-white shadow-card ${className}`}>
      {children}
    </div>
  );
}

// ── Badges ──────────────────────────────────────────────────────────────────

type BadgeTone = "gold" | "green" | "gray" | "red" | "blue" | "amber";

const badgeTones: Record<BadgeTone, string> = {
  gold: "bg-gold-faint text-gold-dark border-gold/30",
  green: "bg-emerald-50 text-emerald-700 border-emerald-200",
  gray: "bg-charcoal/5 text-stone2 border-charcoal/10",
  red: "bg-red-50 text-red-600 border-red-200",
  blue: "bg-sky-50 text-sky-700 border-sky-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
};

export function Badge({ tone = "gray", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${badgeTones[tone]}`}
    >
      {children}
    </span>
  );
}

// ── Banners (inline toasts) ─────────────────────────────────────────────────

export function Banner({ kind, message }: { kind: "success" | "error"; message: string }) {
  const Icon = kind === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm ${
        kind === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

// ── Form field wrapper ──────────────────────────────────────────────────────

export function Field({
  label,
  hint,
  children,
  dir,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  dir?: "ltr" | "rtl";
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-charcoal/70">
        {label}
      </label>
      <div dir={dir}>{children}</div>
      {hint ? <p className="mt-1 text-xs text-stone2">{hint}</p> : null}
    </div>
  );
}

// ── Empty state ─────────────────────────────────────────────────────────────

/*
 * EmptyState is rendered from BOTH server and client components, so the icon
 * arrives as a serializable string key and is mapped to a Lucide component
 * here, inside the client module (functions cannot cross the RSC boundary).
 */
export type EmptyStateIcon =
  | "inbox"
  | "scroll-text"
  | "users"
  | "briefcase"
  | "globe"
  | "layers"
  | "folder-open"
  | "images";

const emptyStateIcons: Record<EmptyStateIcon, LucideIcon> = {
  inbox: Inbox,
  "scroll-text": ScrollText,
  users: Users,
  briefcase: Briefcase,
  globe: Globe,
  layers: Layers,
  "folder-open": FolderOpen,
  images: Images,
};

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: EmptyStateIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  const Icon = emptyStateIcons[icon] ?? Inbox;
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-faint">
        <Icon className="h-6 w-6 text-gold-dark" />
      </span>
      <h3 className="mt-4 font-heading text-lg text-charcoal">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-stone2">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

// ── Spinner ─────────────────────────────────────────────────────────────────

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return <Loader2 className={`animate-spin ${className}`} />;
}

// ── Delete button with two-step confirm ─────────────────────────────────────

export function DeleteButton({
  onDelete,
  label = "Delete",
  confirmLabel = "Confirm delete?",
  disabled,
}: {
  onDelete: () => Promise<void>;
  label?: string;
  confirmLabel?: string;
  disabled?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    if (!confirming) {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 4000);
      return;
    }
    setBusy(true);
    try {
      await onDelete();
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || busy}
      className={`${btnDanger} ${confirming ? "!border-red-500 !bg-red-600 !text-white hover:!bg-red-700" : ""}`}
    >
      {busy ? <Spinner /> : <Trash2 className="h-4 w-4" />}
      {confirming ? confirmLabel : label}
    </button>
  );
}

// ── Small toggle switch ─────────────────────────────────────────────────────

export function Toggle({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ?? "toggle"}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:opacity-40 ${
        checked ? "bg-gold" : "bg-charcoal/20"
      }`}
    >
      <span
        className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition ${
          checked ? "translate-x-5.5" : "translate-x-1"
        }`}
        style={{ width: 18, height: 18, transform: checked ? "translateX(22px)" : "translateX(4px)" }}
      />
    </button>
  );
}
