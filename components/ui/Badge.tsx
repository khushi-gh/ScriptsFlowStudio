import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "error" | "info";
  className?: string;
}

export default function Badge({ children, variant = "default", className }: BadgeProps) {
  const variants = {
    default: "bg-[#6c63ff20] text-[#a78bfa] border-[#6c63ff40]",
    success: "bg-[#22c55e20] text-[#22c55e] border-[#22c55e40]",
    warning: "bg-[#f59e0b20] text-[#f59e0b] border-[#f59e0b40]",
    error: "bg-[#ef444420] text-[#ef4444] border-[#ef444440]",
    info: "bg-[#3b82f620] text-[#60a5fa] border-[#3b82f640]",
  };

  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border", variants[variant], className)}>
      {children}
    </span>
  );
}
