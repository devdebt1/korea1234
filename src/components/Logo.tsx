import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export const Logo = ({ className = "", size = "md" }: LogoProps) => {
  const sizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-3xl",
  };

  return (
    <span className={cn("font-display font-black tracking-tight select-none uppercase inline-flex items-baseline", sizeClasses[size], className)}>
      <span className="text-foreground">Hallyu</span>
      <span
        className="ml-0.5 bg-gradient-to-br from-primary via-primary to-primary/60 bg-clip-text text-transparent drop-shadow-[0_0_12px_hsl(var(--primary)/0.55)]"
      >
        +
      </span>
    </span>
  );
};
