"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useHRSystem } from "@/lib/context";
import { LogOut, Home, PlusCircle, BarChart3, Award, Settings, Menu } from "lucide-react";
import { useState } from "react";

interface ScientistLayoutProps {
  children: React.ReactNode;
}

export default function ScientistLayout({ children }: ScientistLayoutProps) {
  const router = useRouter();
  const { setRole, currentScientist } = useHRSystem();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    setRole("HR");
    router.push("/");
  };

  const navItems = [
    { href: "/scientist", label: "Dashboard", icon: Home },
    { href: "/scientist/requirements", label: "My Requirements", icon: PlusCircle },
    { href: "/scientist/matches", label: "Candidate Matches", icon: BarChart3 },
    { href: "/scientist/allotments", label: "My Allotments", icon: Award },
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
              <Link href="/scientist" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">S</span>
                </div>
                <div>
                  <h1 className="text-lg font-bold text-slate-900">Scientist Portal</h1>
                  <p className="text-xs text-slate-600">{currentScientist?.name}</p>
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
          } md:translate-x-0 fixed md:relative w-64 h-[calc(100vh-73px)] bg-white border-r border-slate-200 transition-transform duration-200 z-30`}
        >
          <nav className="p-4 space-y-2">
            {navItems.map(item => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition"
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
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
