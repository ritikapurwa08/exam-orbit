"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Home, BookOpen, BarChart2, User, Menu, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { label: "Home", icon: Home, path: "/" },
  { label: "Learn", icon: BookOpen, path: "/quiz" },
  { label: "Words", icon: Zap, path: "/learn/words" },
  { label: "Stats", icon: BarChart2, path: "/statistics" },
  { label: "Profile", icon: User, path: "/profile" },
];

export function ResponsiveLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Hide nav on specific routes
  const hideNav = ["/login", "/register", "/quiz/attempt", "/admin"].some((p) =>
    pathname.startsWith(p)
  );

  // If hidden, just render children
  if (hideNav) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* DESKTOP SIDEBAR - Hidden on Mobile */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 fixed h-full z-20">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
          <h1 className="text-2xl font-bold bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            ExamOrbit
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link key={item.path} href={item.path}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-4 text-base font-medium h-12",
                    isActive
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                      : "text-slate-600 dark:text-slate-400"
                  )}
                >
                  <item.icon
                    className={cn(
                      "w-5 h-5",
                      isActive
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-slate-400"
                    )}
                  />
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <div className="bg-linear-to-br from-blue-500 to-indigo-600 rounded-xl p-4 text-white">
            <p className="font-bold text-sm mb-1">Stay Consistent!</p>
            <p className="text-xs text-blue-100 opacity-90">
              Daily practice improves retention by 70%.
            </p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col md:ml-64 min-h-screen">
        {/* Top Header for Mobile */}
        <header className="md:hidden sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 flex justify-between items-center">
          <span className="font-bold text-lg bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            ExamOrbit
          </span>
          <Button variant="ghost" size="icon" className="text-slate-500">
            <Menu className="w-6 h-6" />
          </Button>
        </header>

        <main className="flex-1">{children}</main>

        {/* Spacer for Bottom Nav on Mobile */}
        <div className="h-20 md:hidden" />
      </div>

      {/* MOBILE BOTTOM NAV - Hidden on Desktop */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 z-50 pb-safe">
        <div className="flex justify-around items-center h-16">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link key={item.path} href={item.path} className="flex-1">
                <div
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 h-full w-full transition-colors",
                    isActive
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-slate-400 dark:text-slate-500 hover:text-slate-600"
                  )}
                >
                  <div
                    className={cn(
                      "p-1.5 rounded-full transition-all",
                      isActive && "bg-blue-50 dark:bg-blue-900/20"
                    )}
                  >
                    <item.icon
                      className={cn("w-6 h-6", isActive && "fill-current")}
                    />
                  </div>
                  <span className="text-[10px] font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
