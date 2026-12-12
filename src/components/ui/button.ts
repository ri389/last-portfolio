/** Shared button/link classes (pill shape, 44px touch target), from the prototype. */
const base =
  "inline-flex min-h-touch items-center justify-center gap-2 rounded-full border px-[18px] py-3 text-sm font-medium leading-none no-underline transition-colors duration-200";

export const buttonVariants = {
  primary: `${base} border-cyan bg-cyan text-on-accent hover:border-cyan-light hover:bg-cyan-light`,
  ghost: `${base} border-line bg-bg/60 text-ink backdrop-blur-sm hover:border-accent`,
} as const;

export type ButtonVariant = keyof typeof buttonVariants;

export const buttonClass = (variant: ButtonVariant = "ghost", extra = "") =>
  `${buttonVariants[variant]} ${extra}`.trim();
