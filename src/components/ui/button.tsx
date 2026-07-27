import { cn } from "@/lib/utils";
import Link from "next/link";
import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from "react";

const base =
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-card)] font-medium transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const variants = {
  primary:
    "bg-accent text-accent-foreground shadow-[0_1px_0_0_rgba(255,255,255,0.12)_inset,0_8px_20px_-10px_var(--accent)] hover:bg-accent-hover hover:shadow-[0_1px_0_0_rgba(255,255,255,0.16)_inset,0_10px_28px_-8px_var(--accent)]",
  secondary: "bg-foreground text-background hover:opacity-90",
  outline:
    "border border-border bg-surface text-foreground hover:border-border-strong hover:bg-surface-2",
  ghost: "text-foreground hover:bg-white/8",
  danger: "bg-danger-solid text-white hover:bg-danger-solid-hover",
};

const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

type Variant = keyof typeof variants;
type Size = keyof typeof sizes;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({ className, variant = "primary", size = "md", ...props }: ButtonProps) {
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props} />
  );
}

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: Variant;
  size?: Size;
};

export function ButtonLink({
  className,
  variant = "primary",
  size = "md",
  href,
  ...props
}: ButtonLinkProps) {
  return (
    <Link href={href} className={cn(base, variants[variant], sizes[size], className)} {...props} />
  );
}
