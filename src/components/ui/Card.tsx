"use client";

import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";

interface CardProps extends Omit<HTMLMotionProps<"div">, "ref"> {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

export function Card({
  children,
  className,
  hoverable = true,
  ...props
}: CardProps) {
  return (
    <motion.div
      className={cn(
        "group rounded-xl border border-border-subtle bg-bg-surface p-6 md:p-10 transition-all duration-[250ms] ease-in-out shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]",
        hoverable && "hover:border-border-medium hover:bg-[rgba(10,158,245,0.025)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)]",
        className,
      )}
      whileHover={hoverable ? { y: -2, scale: 1.0 } : {}}
      whileTap={hoverable ? { scale: 0.97 } : {}}
      data-cursor={hoverable ? "pointer" : undefined}
      tabIndex={hoverable ? 0 : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
}
