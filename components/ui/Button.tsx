"use client";
import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "success";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, children, disabled, ...props }, ref) => {
    const base = "inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

    const variants = {
      primary: "bg-[#6c63ff] hover:bg-[#7c74ff] text-white shadow-lg shadow-[#6c63ff]/20 hover:shadow-[#6c63ff]/30",
      secondary: "bg-[#1a1a24] hover:bg-[#22223a] text-[#e8e8f0] border border-[#2a2a3d] hover:border-[#6c63ff]",
      ghost: "bg-transparent hover:bg-[#1a1a24] text-[#9ca3af] hover:text-[#e8e8f0]",
      danger: "bg-[#ef444420] hover:bg-[#ef444430] text-[#ef4444] border border-[#ef444440]",
      success: "bg-[#22c55e20] hover:bg-[#22c55e30] text-[#22c55e] border border-[#22c55e40]",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-xs",
      md: "px-4 py-2 text-sm",
      lg: "px-6 py-3 text-base",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;
