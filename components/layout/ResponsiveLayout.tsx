"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { label: "Home", icon: Icons.Home, path: "/" },
  { label: "Word", icon: Icons.Zap, path: "/learn/words" },
  { label: "Quiz", icon: Icons.BookOpen, path: "/quiz" },
  { label: "Ranking", icon: Icons.Trophy, path: "/ranking" },
  { label: "More", icon: Icons.Menu, path: "/profile" },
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
    <div className="flex min-h-screen font-lexend  bg-slate-50 dark:bg-slate-950 w-full max-w-[100vw] overflow-x-hidden">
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
      <div className="flex-1 flex flex-col md:ml-64 min-h-screen w-full max-w-full overflow-x-hidden relative">
        {/* Mobile Header removed as per user request */}

        <main className="flex-1 w-full max-w-full">{children}</main>

        {/* Spacer for Bottom Nav on Mobile */}
        <div className="h-24 md:hidden" />
      </div>

      {/* MOBILE BOTTOM NAV - Hidden on Desktop */}
      <nav className="md:hidden fixed bottom-0  left-4 right-4 bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2 flex items-center justify-around shadow-2xl z-50 max-w-[calc(100vw-2rem)] mx-auto">
        <div className="flex justify-between items-center w-full">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.path;
            const isCenter = item.label === "Quiz"; // Center item usually special

            if (isCenter) {
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className="relative -top-6"
                >
                  <div className="flex items-center justify-center w-14 h-14 bg-primary rounded-full text-white shadow-lg shadow-primary/40 active:scale-95 transition-transform border-4 border-black">
                    <item.icon className="w-6 h-6" />
                  </div>
                </Link>
              );
            }

            return (
              <Link key={item.path} href={item.path} className="flex-1">
                <div
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 h-full w-full transition-colors",
                    isActive
                      ? "text-primary dark:text-primary"
                      : "text-slate-400 dark:text-slate-500 hover:text-white"
                  )}
                >
                  <item.icon
                    className={cn("w-6 h-6", isActive && "fill-current")}
                  />
                  <span className="text-[10px] font-medium mt-0.5">
                    {item.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
