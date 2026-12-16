import * as React from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type ActionButtonProps = Omit<React.ComponentProps<typeof Button>, "size"> & {
  /** Shows a leading spinner and disables interaction while an async action runs */
  loading?: boolean;
  /** Optional label shown while loading (defaults to children) */
  loadingText?: React.ReactNode;
};

/**
 * Full-width 48px broadsheet CTA button used for primary and secondary actions
 * across Home, Login, and modal forms.
 */
export function ActionButton({
  className,
  variant = "default",
  asChild = false,
  loading = false,
  loadingText,
  disabled,
  type,
  children,
  ...props
}: ActionButtonProps) {
  const baseClassName = cn(
    "min-h-12 h-auto w-full rounded-2xl px-6 py-2.5 text-base whitespace-normal text-center cursor-pointer",
    variant === "outline" && "hover:border-foreground/60",
    className
  );

  if (asChild) {
    return (
      <Button
        asChild
        variant={variant}
        className={baseClassName}
        {...props}
      >
        {children}
      </Button>
    );
  }

  return (
    <Button
      type={type ?? "button"}
      variant={variant}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={baseClassName}
      {...props}
    >
      {loading ? (
        <>
          <Spinner
            data-icon="inline-start"
            aria-hidden="true"
            role={undefined}
            aria-label={undefined}
          />
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
