"use client";

import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, TrendingUp, Users, Target } from "lucide-react";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function ReportsPage() {
  const { candidates, projects, allocations, scientists } = useHRSystem();

  // 1. Candidate Status Distribution
  const candidateStatusData = useMemo(() => {
    const statusCount = new Map<string, number>();
    candidates.forEach(c => {
      statusCount.set(c.status, (statusCount.get(c.status) || 0) + 1);
    });
    return Array.from(statusCount.entries()).map(([name, value]) => ({
      name,
      value,
    }));
  }, [candidates]);

  // 2. Skills Distribution (Top 10)
  const skillsDistribution = useMemo(() => {
    const skillCount = new Map<string, number>();
    candidates.forEach(c => {
      c.skills.forEach(skill => {
        skillCount.set(skill, (skillCount.get(skill) || 0) + 1);
      });
    });
    return Array.from(skillCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([skill, count]) => ({ name: skill, candidates: count }));
  }, [candidates]);

  // 3. Project Allocation Status
  const projectAllocationData = useMemo(() => {
    return projects.map(p => {
      const allocated = allocations.filter(
        a => a.projectId === p.id && a.status === "Active"
      ).length;
      return {
        project: p.projectTitle.substring(0, 20),
        required: p.internsRequired,
        allocated,
      };
    });
  }, [projects, allocations]);

  // 4. Candidate CGPA Distribution
  const cgpaDistribution = useMemo(() => {
    const ranges = [
      { name: "8.5-10", min: 8.5, max: 10, count: 0 },
      { name: "8.0-8.5", min: 8.0, max: 8.5, count: 0 },
      { name: "7.5-8.0", min: 7.5, max: 8.0, count: 0 },
      { name: "7.0-7.5", min: 7.0, max: 7.5, count: 0 },
      { name: "<7.0", min: 0, max: 7.0, count: 0 },
    ];

    candidates.forEach(c => {
      ranges.forEach(range => {
        if (c.cgpa >= range.min && c.cgpa < range.max) {
          range.count++;
        } else if (range.name === "<7.0" && c.cgpa < 7.0) {
          range.count++;
        }
      });
    });

    return ranges;
  }, [candidates]);

  // 5. Scientist Allocation Overview
  const scientistAllocationData = useMemo(() => {
    return scientists.map(scientist => {
      const scientistProjects = projects.filter(p => p.scientist === scientist.id);
      const scientistAllocations = allocations.filter(
        a => a.scientist === scientist.id && a.status === "Active"
      ).length;
      const totalNeeded = scientistProjects.reduce((sum, p) => sum + p.internsRequired, 0);

      return {
        scientist: scientist.name,
        allocated: scientistAllocations,
        needed: totalNeeded,
      };
    });
  }, [scientists, projects, allocations]);

  // 6. Branch Distribution
  const branchDistribution = useMemo(() => {
    const branchCount = new Map<string, number>();
    candidates.forEach(c => {
      branchCount.set(c.branch, (branchCount.get(c.branch) || 0) + 1);
    });
    return Array.from(branchCount.entries()).map(([branch, count]) => ({
      name: branch,
      value: count,
    }));
  }, [candidates]);

  // Statistics
  const stats = useMemo(() => {
    const totalAllocated = allocations.filter(a => a.status === "Active").length;
    const totalNeeded = projects.reduce((sum, p) => sum + p.internsRequired, 0);

    return {
      totalCandidates: candidates.length,
      availableCandidates: candidates.filter(c => c.status === "Available").length,
      totalProjects: projects.length,
      openProjects: projects.filter(p => p.status === "Open").length,
      totalAllocated,
      totalNeeded,
      allocationPercentage: totalNeeded > 0 ? Math.round((totalAllocated / totalNeeded) * 100) : 0,
      averageCGPA:
        candidates.length > 0
          ? (candidates.reduce((sum, c) => sum + c.cgpa, 0) / candidates.length).toFixed(2)
          : 0,
    };
  }, [candidates, projects, allocations]);

  const handleExportPDF = () => {
    alert("PDF export feature coming soon!");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-slate-600 mt-2">Comprehensive HR analytics dashboard</p>
        </div>
        <button
          onClick={handleExportPDF}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
        >
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm text-slate-600">Total Candidates</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{stats.totalCandidates}</p>
                <p className="text-xs text-slate-600 mt-2">
                  {stats.availableCandidates} available
                </p>
              </div>
              <Users className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm text-slate-600">Total Projects</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">{stats.totalProjects}</p>
                <p className="text-xs text-slate-600 mt-2">
                  {stats.openProjects} open
                </p>
              </div>
              <Target className="w-8 h-8 text-purple-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm text-slate-600">Allocation Progress</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">
                  {stats.totalAllocated}/{stats.totalNeeded}
                </p>
                <p className="text-xs text-slate-600 mt-2">
                  {stats.allocationPercentage}% complete
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm text-slate-600">Average CGPA</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">
                  {stats.averageCGPA}
                </p>
                <p className="text-xs text-slate-600 mt-2">out of 10.0</p>
              </div>
              <TrendingUp className="w-8 h-8 text-amber-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Candidate Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Candidate Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {candidateStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={candidateStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {candidateStatusData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-slate-600">No data available</p>
            )}
          </CardContent>
        </Card>

        {/* CGPA Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Candidate CGPA Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={cgpaDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Top Skills */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top 10 Most Common Skills</CardTitle>
          </CardHeader>
          <CardContent>
            {skillsDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={skillsDistribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="candidates" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-slate-600">No data available</p>
            )}
          </CardContent>
        </Card>

        {/* Branch Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Candidate Branch Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {branchDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={branchDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {branchDistribution.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-slate-600">No data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 3 */}
      {projectAllocationData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Project Allocation Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={projectAllocationData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="project" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="required" fill="#8b5cf6" />
                <Bar dataKey="allocated" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Scientist Allocation Table */}
      {scientistAllocationData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Allocation by Scientist</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Scientist
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Allocated
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Needed
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Progress
                  </th>
                </tr>
              </thead>
              <tbody>
                {scientistAllocationData.map((scientist, idx) => {
                  const progress =
                    scientist.needed > 0
                      ? Math.round((scientist.allocated / scientist.needed) * 100)
                      : 0;
                  return (
                    <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4 font-medium text-slate-900">
                        {scientist.scientist}
                      </td>
                      <td className="py-3 px-4 text-slate-900">
                        {scientist.allocated}
                      </td>
                      <td className="py-3 px-4 text-slate-900">
                        {scientist.needed}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-purple-500 to-purple-600"
                              style={{ width: `${Math.min(progress, 100)}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-900">
                            {progress}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
