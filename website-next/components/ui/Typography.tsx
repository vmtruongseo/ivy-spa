import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const headingVariants = cva("font-playfair font-bold text-ivy-ink", {
  variants: {
    variant: {
      h1: "text-4xl md:text-5xl leading-tight",
      h2: "text-3xl md:text-4xl leading-tight",
      h3: "text-2xl md:text-3xl leading-snug",
      h4: "text-xl md:text-2xl leading-snug",
      "section-large": "text-[32px] md:text-[42px] leading-[1.2]",
      "section-medium": "text-2xl md:text-[24px] leading-snug",
    },
  },
  defaultVariants: {
    variant: "h2",
  },
});

interface HeadingProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof headingVariants> {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
}

const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ className, variant, as, ...props }, ref) => {
    const Component = as || (variant === "section-large" ? "h2" : variant === "section-medium" ? "h3" : variant) || "h2";
    return (
      <Component
        ref={ref}
        className={cn(headingVariants({ variant, className }))}
        {...props}
      />
    );
  }
);
Heading.displayName = "Heading";

const textVariants = cva("text-ivy-ink", {
  variants: {
    variant: {
      body: "font-futura text-base leading-relaxed text-ivy-ink/75",
      ui: "font-montserrat text-sm font-medium",
      caption: "font-futura text-xs text-ivy-ink/50",
      lead: "font-futura text-lg text-ivy-ink/80",
    },
  },
  defaultVariants: {
    variant: "body",
  },
});

interface TextProps
  extends React.HTMLAttributes<HTMLParagraphElement>,
    VariantProps<typeof textVariants> {
  as?: React.ElementType;
}

const Text = React.forwardRef<HTMLParagraphElement, TextProps>(
  ({ className, variant, as: Component = "p", ...props }, ref) => {
    return (
      <Component
        ref={ref}
        className={cn(textVariants({ variant, className }))}
        {...props}
      />
    );
  }
);
Text.displayName = "Text";

export { Heading, Text, headingVariants, textVariants };
