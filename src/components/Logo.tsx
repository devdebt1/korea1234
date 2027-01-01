import { cn } from "@/lib/utils";
interface LogoProps { className?: string; showText?: boolean; size?: "sm" | "md" | "lg"; }
export const Logo = ({ className, size = "md" }: LogoProps) => <span className={cn("inline-flex items-center gap-1 font-display font-extrabold tracking-tighter select-none", size === "lg" ? "text-4xl" : size === "sm" ? "text-xl" : "text-2xl", className)}><span className="text-primary">#</span><span className="text-foreground">korea1234</span><span className="ml-1 h-1.5 w-1.5 rounded-full bg-primary" /></span>;
