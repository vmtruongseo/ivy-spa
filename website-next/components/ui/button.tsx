import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[15px] font-semibold transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ivy-primary disabled:pointer-events-none disabled:opacity-50 tracking-[0.03em]",
  {
    variants: {
      variant: {
        default:
          "bg-ivy-primary text-ivy-ink border border-ivy-primary hover:bg-ivy-primary-dark hover:border-ivy-primary-dark hover:-translate-y-0.5 hover:shadow-ivy-md",
        primary:
          "bg-ivy-primary text-ivy-ink border border-ivy-primary hover:bg-ivy-primary-dark hover:border-ivy-primary-dark hover:-translate-y-0.5 hover:shadow-ivy-md",
        secondary:
          "bg-ivy-primary-light text-ivy-primary border border-ivy-primary-light hover:bg-ivy-primary-subtle hover:border-ivy-primary",
        destructive:
          "bg-ivy-error text-white border border-ivy-error hover:bg-red-600 hover:border-red-600 hover:-translate-y-0.5 hover:shadow-ivy-md",
        outline:
          "bg-transparent text-ivy-primary border border-[rgba(10,186,181,0.3)] hover:bg-ivy-primary hover:text-ivy-ink hover:border-ivy-primary",
        ghost:
          "bg-transparent text-ivy-ink/75 hover:bg-ivy-primary-light hover:text-ivy-primary hover:translate-x-1",
        link: "text-ivy-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-[3rem] px-8 py-4", // 48px height, 32px padding-x, 16px padding-y (matches ivy-btn-padding)
        sm: "h-9 px-4 text-xs",
        lg: "h-14 px-10 text-lg",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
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
