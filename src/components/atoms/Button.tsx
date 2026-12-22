import { forwardRef, type ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'quiet';

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-ocean text-white hover:bg-[color-mix(in_oklab,var(--c-ocean)_85%,black)] dark:text-[#0b1a2a] dark:hover:bg-[color-mix(in_oklab,var(--c-ocean)_85%,white)]',
  secondary: 'bg-surface text-ink ring-1 ring-inset ring-line hover:ring-ink-2',
  quiet: 'text-ocean underline-offset-4 hover:underline',
};

/** Classes for a button look, also used on links that act as calls to action. */
export function buttonClass(variant: Variant = 'secondary', extra = ''): string {
  return `ui-text inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.95rem] font-semibold no-underline transition-colors disabled:opacity-50 aria-disabled:opacity-50 ${VARIANTS[variant]} ${extra}`;
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', className = '', type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonClass(variant, className)}
      {...rest}
    />
  );
});
