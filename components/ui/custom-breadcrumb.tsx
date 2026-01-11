"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  active?: boolean;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex items-center", className)}>
      <ol className="flex items-center space-x-2">
        <li>
          <Link
            href="/"
            className="flex items-center text-slate-500 dark:text-slate-400 hover:text-primary transition-colors"
          >
            <Home className="w-4 h-4" />
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={index} className="flex items-center">
            <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-600 mx-1" />
            {item.href && !item.active ? (
              <Link
                href={item.href}
                className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-white transition-colors uppercase tracking-wider"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
