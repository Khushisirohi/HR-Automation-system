"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useHRSystem } from "@/lib/context";
import { Users, Briefcase, Settings, ChevronRight, RotateCw } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const { setRole, setCurrentScientist, scientists, resetToDemo } = useHRSystem();
  const [showRoleDialog, setShowRoleDialog] = useState(false);

  const handleScientistClick = (scientistId: string) => {
    const scientist = scientists.find(s => s.id === scientistId);
    if (scientist) {
      setCurrentScientist(scientist);
      setRole("Scientist");
      router.push("/scientist");
    }
  };

  const handleHRClick = () => {
    setRole("HR");
    router.push("/hr");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">HR Automation Portal</h1>
                <p className="text-sm text-slate-600">Internal Talent Allocation System</p>
              </div>
            </div>
            <button
              onClick={resetToDemo}
              className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
              title="Reset to demo data"
            >
              <RotateCw className="w-4 h-4" />
              Reset Demo
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            Welcome to the HR Automation System
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Select your role to access the platform. Scientists can create project requirements and view candidate matches. HR can manage candidates, upload resumes, and allocate interns.
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Scientist Card */}
          <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition overflow-hidden border border-slate-200">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-8">
              <Briefcase className="w-12 h-12 text-white mb-4" />
              <h3 className="text-2xl font-bold text-white">Scientist</h3>
              <p className="text-blue-100 mt-2">Research Professional</p>
            </div>
            <div className="p-6">
              <p className="text-slate-600 mb-6">
                Create project requirements, specify skill needs, and view matched candidates.
              </p>
              <div className="space-y-2 mb-8">
                <div className="flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Create project requirements</span>
                </div>
                <div className="flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Define required and preferred skills</span>
                </div>
                <div className="flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">View candidate recommendations</span>
                </div>
                <div className="flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Track internship allocations</span>
                </div>
              </div>
              <button
                onClick={() => setShowRoleDialog(true)}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
              >
                Login as Scientist
              </button>
            </div>
          </div>

          {/* HR Card */}
          <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition overflow-hidden border border-slate-200">
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-8">
              <Users className="w-12 h-12 text-white mb-4" />
              <h3 className="text-2xl font-bold text-white">HR Administrator</h3>
              <p className="text-purple-100 mt-2">Administrative Access</p>
            </div>
            <div className="p-6">
              <p className="text-slate-600 mb-6">
                Manage candidates, upload resumes, match candidates with projects, and allocate interns.
              </p>
              <div className="space-y-2 mb-8">
                <div className="flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Upload and parse resumes</span>
                </div>
                <div className="flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Smart ATS-based candidate matching</span>
                </div>
                <div className="flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Manage allocations and assignments</span>
                </div>
                <div className="flex items-start gap-3">
                  <ChevronRight className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600">Import/export data via CSV</span>
                </div>
              </div>
              <button
                onClick={handleHRClick}
                className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition"
              >
                Login as HR Administrator
              </button>
            </div>
          </div>
        </div>

        {/* Features Overview */}
        <div className="bg-white rounded-xl shadow-lg p-8 border border-slate-200">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-semibold text-slate-900">Candidate Management</h4>
              </div>
              <p className="text-sm text-slate-600">
                Manage a pool of candidates with detailed profiles including skills, experience, and academic qualifications.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="font-semibold text-slate-900">Smart Matching</h4>
              </div>
              <p className="text-sm text-slate-600">
                Advanced ATS-style matching engine calculates compatibility scores based on skills, academics, and project relevance.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Settings className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-semibold text-slate-900">CSV Support</h4>
              </div>
              <p className="text-sm text-slate-600">
                Import and export candidate data, projects, and allocations using CSV format for easy data management.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Scientist Selection Modal */}
      {showRoleDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-2">Select Your Profile</h3>
              <p className="text-sm text-slate-600 mb-6">
                Choose the scientist profile you want to log in as
              </p>
              <div className="space-y-2">
                {scientists.map(scientist => (
                  <button
                    key={scientist.id}
                    onClick={() => handleScientistClick(scientist.id)}
                    className="w-full p-4 text-left border border-slate-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition"
                  >
                    <div className="font-medium text-slate-900">{scientist.name}</div>
                    <div className="text-sm text-slate-600">{scientist.department}</div>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setShowRoleDialog(false)}
                className="w-full mt-6 px-4 py-2 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
