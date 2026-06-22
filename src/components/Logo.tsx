import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export const Logo = ({ className = "", showText = true, size = "md" }: LogoProps) => {
  const sizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-3xl",
  };

  return (
    <span className={cn("font-display font-black tracking-tight select-none uppercase", sizeClasses[size], className)}>
      <span className="text-foreground">Hallyu</span>
      <span className="text-primary">+</span>
    </span>
  );
};
