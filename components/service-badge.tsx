import { cn } from "@/lib/utils";

const SERVICE_STYLES: Record<string, string> = {
  HEALTH: "bg-[#f0efeb] text-[#5c6340]",
  AESTHETICS: "bg-[#fdf2f8] text-[#9333ea]",
  SPORT: "bg-[#eff6ff] text-[#3b82f6]",
  LONGEVITY: "bg-[#f0fdf4] text-[#16a34a]",
};

export function ServiceBadge({
  type,
  className,
}: {
  type?: string | null;
  className?: string;
}) {
  if (!type) return <span className="text-[#6b7280] text-xs">—</span>;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        SERVICE_STYLES[type] ?? "bg-[#f0efeb] text-[#6b7280]",
        className
      )}
    >
      {type}
    </span>
  );
}
