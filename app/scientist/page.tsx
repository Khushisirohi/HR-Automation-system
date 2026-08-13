"use client";

import React from "react";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, Clock, Users } from "lucide-react";
import { getProjectStatus, calculateProjectStats } from "@/lib/utils";

export default function ScientistDashboard() {
  const { projects, allocations, currentScientist, candidates } = useHRSystem();

  const myProjects = projects.filter(p => p.scientist === currentScientist?.name);
  const stats = calculateProjectStats(myProjects, allocations);

  const getProjectMetrics = (projectId: string) => {
    const allocated = allocations.filter(a => a.projectId === projectId && a.status === "Active").length;
    const project = projects.find(p => p.id === projectId);
    return {
      allocated,
      required: project?.internsRequired || 0,
      remaining: (project?.internsRequired || 0) - allocated,
    };
  };

  const getSummaryMetrics = () => {
    const totalAllocated = allocations.filter(a => a.status === "Active").length;
    const totalRequired = myProjects.reduce((sum, p) => sum + p.internsRequired, 0);
    
    return {
      activeProjects: myProjects.filter(p => p.status !== "Closed").length,
      totalRequired,
      totalAllocated,
      pendingRequests: myProjects.filter(p => p.status === "Open").length,
      averageMatchScore: allocations.length > 0
        ? Math.round(allocations.reduce((sum, a) => sum + a.matchScore, 0) / allocations.length)
        : 0,
    };
  };

  const summary = getSummaryMetrics();

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600 mt-2">Welcome back, {currentScientist?.name}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <AlertCircle className="w-4 h-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.activeProjects}</div>
            <p className="text-xs text-slate-600">Project requirements</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interns Requested</CardTitle>
            <Users className="w-4 h-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalRequired}</div>
            <p className="text-xs text-slate-600">Total positions needed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Allocated</CardTitle>
            <CheckCircle2 className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{summary.totalAllocated}</div>
            <p className="text-xs text-slate-600">Interns assigned</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Remaining</CardTitle>
            <Clock className="w-4 h-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalRequired - summary.totalAllocated}</div>
            <p className="text-xs text-slate-600">Positions open</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Match</CardTitle>
            <BarChart3 className="w-4 h-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{summary.averageMatchScore}</div>
            <p className="text-xs text-slate-600">ATS score average</p>
          </CardContent>
        </Card>
      </div>

      {/* Projects Table */}
      {myProjects.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>My Requirements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Project</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Required</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Allocated</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Remaining</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myProjects.map(project => {
                    const metrics = getProjectMetrics(project.id);
                    const status = getProjectStatus(project, allocations);
                    return (
                      <tr key={project.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900">{project.projectTitle}</div>
                          <div className="text-xs text-slate-600">{project.domain}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-900 font-medium">{metrics.required}</td>
                        <td className="py-3 px-4 text-green-600 font-medium">{metrics.allocated}</td>
                        <td className="py-3 px-4 text-slate-900">{metrics.remaining}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold
                            ${status === "Fully Allocated" ? "bg-green-100 text-green-800" : ""}
                            ${status === "Partially Allocated" ? "bg-yellow-100 text-yellow-800" : ""}
                            ${status === "Open" ? "bg-blue-100 text-blue-800" : ""}
                            ${status === "Draft" ? "bg-slate-100 text-slate-800" : ""}
                          `}>
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600">No projects yet. Create a new requirement to get started!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

import { BarChart3 } from "lucide-react";
