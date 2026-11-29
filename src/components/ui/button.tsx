import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[14px] font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-brand-600 text-white hover:bg-brand-700 shadow-sm dark:bg-brand-500 dark:text-white dark:hover:bg-brand-400",
        primary:
          "bg-brand-600 text-white hover:bg-brand-700 shadow-sm dark:bg-brand-500 dark:text-white dark:hover:bg-brand-400",
        // Logo amber needs dark text: white on #FF9B00 is only 2.1:1
        ember:
          "bg-accent-500 text-night hover:bg-accent-400 shadow-sm",
        outline:
          "border border-slate-300 dark:border-white/[0.18] text-slate-800 dark:text-slate-200 bg-transparent hover:bg-slate-100/80 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white",
        ghost:
          "text-slate-800 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white",
      },
      size: {
        default: "h-11 px-5 text-[14px]",
        sm: "h-10 px-4 text-[14px]",
        lg: "h-[46px] px-6 text-[15px]",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
