"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAtomValue } from "jotai";
import { userAtom, authInitializedAtom } from "@/store/atoms";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Icons } from "@/components/icons";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export default function AdminDashboard() {
  const router = useRouter();
  const user = useAtomValue(userAtom);
  const authInitialized = useAtomValue(authInitializedAtom);
  useEffect(() => {
    if (authInitialized) {
      if (!user) {
        router.push("/login");
      } else if (user.role !== "admin") {
        router.push("/");
      }
    }
  }, [user, authInitialized, router]);

  if (!authInitialized || !user || user.role !== "admin") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-muted-foreground animate-pulse">
          Verifying access...
        </p>
      </div>
    );
  }

  const ADMIN_ACTIONS = [
    {
      title: "Add Questions",
      description: "Upload bulk questions via JSON",
      icon: Icons.BookOpen,
      href: "/admin/add-question",
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      title: "Manage Words",
      description: "Add new vocabulary words",
      icon: Icons.Zap,
      href: "/admin/add-words", // Assuming this path based on folder structure
      color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    },
  ];

  return (
    <div className="container mx-auto p-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground">
          Manage content and settings for ExamOrbit.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ADMIN_ACTIONS.map((action) => (
          <Link key={action.title} href={action.href}>
            <Card className="h-full hover:shadow-lg transition-all cursor-pointer border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-medium">
                  {action.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${action.color}`}>
                  <action.icon className="w-5 h-5" />
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription>{action.description}</CardDescription>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Separator className="my-8" />

      <div className="bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/50 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <Icons.Menu className="w-5 h-5 text-yellow-600 dark:text-yellow-500" />
          <h3 className="font-semibold text-yellow-800 dark:text-yellow-500">
            Admin Access Info
          </h3>
        </div>
        <p className="mt-2 text-sm text-yellow-700 dark:text-yellow-400">
          You are seeing this page because your account has the
          &apos;admin&apos; role. To grant admin access to others, you must
          manually update their user document in Firestore.
        </p>
      </div>
    </div>
  );
}
