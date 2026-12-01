"use client";
import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && <label className="text-xs font-medium text-[#9ca3af]">{label}</label>}
        <input
          ref={ref}
          className={cn(
            "w-full px-3 py-2 bg-[#1a1a24] border border-[#2a2a3d] rounded-lg text-sm text-[#e8e8f0]",
            "placeholder:text-[#4b5563] focus:outline-none focus:border-[#6c63ff] focus:ring-1 focus:ring-[#6c63ff40]",
            "transition-colors duration-200",
            error && "border-[#ef4444] focus:border-[#ef4444]",
            className
          )}
          {...props}
        />
        {error && <span className="text-xs text-[#ef4444]">{error}</span>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
