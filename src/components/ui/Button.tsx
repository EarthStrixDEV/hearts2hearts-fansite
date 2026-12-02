import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  variant?: "primary" | "secondary";
  href?: string;
  loading?: boolean;
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;

/**
 * Pill button (Kit "Buttons"). With `href` it renders a link: <Link> for site paths, a plain <a> for
 * other origins. Without it, a <button> that never submits a form unless `type="submit"` is passed.
 */
export function Button({ variant = "primary", href, loading, className, children, type = "button", disabled, ...rest }: Props) {
  const cls = cn("btn", variant === "primary" ? "btn-p" : "btn-s", className);
  if (href) {
    const link = rest as unknown as AnchorHTMLAttributes<HTMLAnchorElement>;
    return /^[a-z][a-z0-9+.-]*:|^\/\//i.test(href) ? (
      <a rel="noopener noreferrer" {...link} href={href} className={cls}>
        {children}
      </a>
    ) : (
      <Link {...link} href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button {...rest} type={type} className={cls} aria-busy={loading || undefined} disabled={disabled || loading}>
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
        />
      )}
      {children}
    </button>
  );
}
