import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Menu, Bell } from "lucide-react";

export function LoadingState() {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background">
      {/* TopAppBar Skeleton */}
      <div className="flex items-center justify-between p-4 pb-2">
        <div className="flex items-center gap-3">
          <Menu className="h-6 w-6 text-muted-foreground/20" />
          <Skeleton className="h-6 w-24 bg-slate-800/10 dark:bg-slate-800" />
        </div>
        <div className="flex items-center gap-4">
          <Bell className="h-6 w-6 text-muted-foreground/20" />
          <Skeleton className="h-8 w-8 rounded-full bg-slate-800/10 dark:bg-slate-800" />
        </div>
      </div>

      {/* Header Section Skeleton */}
      <div className="px-4 pb-3 pt-6">
        <Skeleton className="mb-3 h-10 w-48 rounded-lg bg-slate-800/10 dark:bg-slate-800" />
        <Skeleton className="h-4 w-32 rounded bg-slate-800/10 dark:bg-slate-800 opacity-60" />
      </div>

      {/* Summary Cards Grid Skeleton */}
      <div className="grid grid-cols-2 gap-3 p-4">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="relative flex flex-col gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800/50 dark:bg-card-dark"
          >
            <Skeleton className="h-10 w-10 rounded-lg bg-slate-800/10 dark:bg-slate-800" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-16 rounded bg-slate-800/10 dark:bg-slate-800 opacity-40" />
              <Skeleton className="h-6 w-12 rounded bg-slate-800/10 dark:bg-slate-800" />
            </div>
            {/* Shimmer overlay */}
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent dark:via-white/5" />
          </div>
        ))}
      </div>

      {/* Section Header Skeleton */}
      <div className="flex items-center justify-between px-4 pb-2 pt-4">
        <Skeleton className="h-6 w-40 rounded-lg bg-slate-800/10 dark:bg-slate-800" />
        <Skeleton className="h-4 w-12 rounded bg-slate-800/10 dark:bg-slate-800 opacity-40" />
      </div>

      {/* List Items Skeleton */}
      <div className="flex flex-col gap-px">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex min-h-[72px] items-center justify-between border-b border-slate-200 px-4 py-2 dark:border-slate-800/30"
          >
            <div className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 shrink-0 rounded-lg bg-slate-800/10 dark:bg-slate-800" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-40 rounded bg-slate-800/10 dark:bg-slate-800" />
                <Skeleton className="h-3 w-24 rounded bg-slate-800/10 dark:bg-slate-800 opacity-50" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
