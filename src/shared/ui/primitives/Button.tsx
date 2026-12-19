import type { ComponentPropsWithoutRef } from "react";

/**
 * Site chrome button styles (see DESIGN.md \u2192 Components). Exported as class strings so
 * router links that look like buttons share them: `<Link className={buttonClassName("primary")}>`.
 * Primary and accent are chunky game buttons: they sit on a hard shadow and press into it.
 */
const variantClasses = {
  primary:
    "bg-marker px-6 py-3 font-semibold text-marker-ink shadow-press transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-none motion-reduce:transition-none motion-reduce:hover:translate-y-0",
  accent:
    "bg-accent px-6 py-3 font-semibold text-accent-ink shadow-press-accent transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-none motion-reduce:transition-none motion-reduce:hover:translate-y-0",
  quiet:
    "border-2 border-rule bg-surface px-4 py-2 font-medium text-graphite transition-colors hover:border-rule-strong hover:text-ink aria-pressed:border-marker aria-pressed:text-ink motion-reduce:transition-none",
  /** Square icon-only button; give it an `aria-label`. */
  icon: "size-10 justify-center rounded-full text-graphite hover:bg-field hover:text-ink",
  /** Quiet button on the always-light demo `canvas`. */
  quietOnCanvas: "px-2 py-1 text-canvas-muted hover:bg-canvas-raised hover:text-canvas-ink",
} as const;

export type ButtonVariant = keyof typeof variantClasses;

export function buttonClassName(variant: ButtonVariant): string {
  const shape = variant === "icon" || variant === "quietOnCanvas" ? "" : "rounded-full";
  return `inline-flex items-center gap-1.5 text-caption disabled:pointer-events-none disabled:opacity-50 ${shape} ${variantClasses[variant]}`;
}

export interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  readonly variant?: ButtonVariant;
}

export function Button({
  variant = "quiet",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return <button type={type} className={`${buttonClassName(variant)} ${className}`} {...props} />;
}
