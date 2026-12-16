import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type IconButtonProps = Omit<React.ComponentProps<typeof Button>, "variant" | "size">;

/**
 * Header and toolbar icon-only ghost button with Wordol's enforced 44x44px
 * minimum touch target and responsive icon sizing.
 */
export function IconButton({
  className,
  asChild = false,
  type,
  children,
  ...props
}: IconButtonProps) {
  const baseClassName = cn(
    "min-h-11 min-w-11 cursor-pointer [&>svg:not([class*='size-'])]:size-5 md:[&>svg:not([class*='size-'])]:size-6",
    className
  );

  if (asChild) {
    return (
      <Button
        asChild
        variant="ghost"
        size="icon"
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
      variant="ghost"
      size="icon"
      className={baseClassName}
      {...props}
    >
      {children}
    </Button>
  );
}
