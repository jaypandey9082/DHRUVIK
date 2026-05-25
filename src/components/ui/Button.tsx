"use client";

import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

type ButtonVariant = "primary" | "ghost" | "link";
type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-cta-text font-semibold rounded-md hover:brightness-[1.08] hover:scale-[1.02] transition-all duration-base ease-in-out focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:brightness-100",
  ghost:
    "border border-[rgba(10,158,245,0.35)] text-text-primary rounded-md hover:border-[rgba(10,158,245,0.65)] hover:bg-[rgba(10,158,245,0.04)] transition-all duration-base focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent",
  link:
    "text-accent hover:underline underline-offset-4 transition-all duration-base bg-transparent focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:no-underline",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-5 py-2.5 text-xs",
  md: "px-7 py-3.5 text-sm",
  lg: "px-9 py-4 text-base",
};

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "ref"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
  href?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant = "primary", size = "md", className, children, href, ...props },
    ref,
  ) {
    const classes = cn(
      "inline-flex items-center justify-center gap-2 cursor-pointer select-none min-h-[44px] min-w-[44px]",
      variantClasses[variant],
      variant !== "link" && sizeClasses[size],
      className,
    );

    if (href) {
      return (
        <motion.a
          href={href}
          className={classes}
          whileTap={props.disabled ? undefined : { scale: 0.97 }}
          transition={{ duration: 0.2 }}
          data-cursor={props.disabled ? "not-allowed" : "pointer"}
        >
          {children}
        </motion.a>
      );
    }

    return (
      <motion.button
        ref={ref}
        className={classes}
        whileTap={props.disabled ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.2 }}
        data-cursor={props.disabled ? "not-allowed" : "pointer"}
        {...props}
      >
        {children}
      </motion.button>
    );
  },
);
