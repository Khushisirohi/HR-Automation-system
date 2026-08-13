"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useHRSystem } from "@/lib/context";
import { LogOut, Home, Users, Upload, Briefcase, BarChart3, Award, Settings, Menu, Download } from "lucide-react";
import { useState } from "react";

interface HRLayoutProps {
  children: React.ReactNode;
}

export default function HRLayout({ children }: HRLayoutProps) {
  const router = useRouter();
  const { setRole } = useHRSystem();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    setRole("HR");
    router.push("/");
  };

  const navItems = [
    { href: "/hr", label: "Dashboard", icon: Home },
    { href: "/hr/candidates", label: "Candidates", icon: Users },
    { href: "/hr/upload", label: "Resume Upload", icon: Upload },
    { href: "/hr/requirements", label: "Sci. Requirements", icon: Briefcase },
    { href: "/hr/matching", label: "Smart Matching", icon: BarChart3 },
    { href: "/hr/allocations", label: "Allocations", icon: Award },
    { href: "/hr/reports", label: "Reports", icon: BarChart3 },
    { href: "/hr/csv", label: "CSV Import/Export", icon: Download },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 hover:bg-slate-100 rounded-lg"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link href="/hr" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">HR</span>
                </div>
                <div>
                  <h1 className="text-lg font-bold text-slate-900">HR Portal</h1>
                  <p className="text-xs text-slate-600">Administrator</p>
                </div>
              </Link>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } md:translate-x-0 fixed md:relative w-64 h-[calc(100vh-73px)] bg-white border-r border-slate-200 transition-transform duration-200 z-30 overflow-y-auto`}
        >
          <nav className="p-4 space-y-2">
            {navItems.map(item => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-purple-50 hover:text-purple-600 rounded-lg transition"
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium text-sm">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8">
          {children}
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 md:hidden z-20"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
