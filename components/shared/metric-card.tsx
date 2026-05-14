import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: number | string;
  description?: string;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  className?: string;
  loading?: boolean;
  color?: "default" | "blue" | "green" | "amber" | "purple";
}

const colorMap = {
  default: "bg-muted text-muted-foreground",
  blue: "bg-sky-50 text-sky-600 dark:bg-sky-900/20 dark:text-sky-400",
  green: "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400",
  purple: "bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400",
};

export function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  className,
  loading,
  color = "default",
}: MetricCardProps) {
  if (loading) {
    return (
      <Card className={cn("overflow-hidden", className)}>
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-7 w-16" />
            </div>
            <Skeleton className="h-10 w-10 rounded-lg" />
          </div>
          <Skeleton className="mt-3 h-3 w-32" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{title}</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
          </div>
          <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", colorMap[color])}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        {(description || trend) && (
          <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
            {trend && (
              <span
                className={cn(
                  "font-medium",
                  trend.value >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"
                )}
              >
                {trend.value >= 0 ? "+" : ""}{trend.value}%
              </span>
            )}
            <span>{description ?? trend?.label}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
