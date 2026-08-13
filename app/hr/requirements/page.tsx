"use client";

import React, { useState, useMemo } from "react";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Filter } from "lucide-react";

export default function RequirementsPage() {
  const { projects, scientists, allocations } = useHRSystem();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterScientist, setFilterScientist] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [expandedProjectId, setExpandedProjectId] = useState<string>("");

  const projectStatuses = ["Draft", "Open", "Partially Allocated", "Fully Allocated", "Closed"];
  const scientistList = [...new Set(projects.map(p => p.scientist))];

  const filtered = useMemo(() => {
    return projects.filter(p => {
      const scientist = scientists.find(s => s.id === p.scientist);
      const searchText = `${p.projectTitle} ${p.description} ${scientist?.name || ""} ${p.domain}`.toLowerCase();
      
      const matchesSearch = searchText.includes(searchTerm.toLowerCase());
      const matchesScientist = !filterScientist || p.scientist === filterScientist;
      const matchesStatus = !filterStatus || p.status === filterStatus;
      
      return matchesSearch && matchesScientist && matchesStatus;
    });
  }, [searchTerm, filterScientist, filterStatus, projects, scientists]);

  const getScientistName = (scientistId: string) => {
    return scientists.find(s => s.id === scientistId)?.name || "Unknown";
  };

  const getProjectAllocations = (projectId: string) => {
    return allocations.filter(a => a.projectId === projectId && a.status === "Active").length;
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "Draft":
        return "bg-slate-100 text-slate-800";
      case "Open":
        return "bg-blue-100 text-blue-800";
      case "Partially Allocated":
        return "bg-yellow-100 text-yellow-800";
      case "Fully Allocated":
        return "bg-green-100 text-green-800";
      case "Closed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  // Statistics
  const stats = useMemo(() => {
    const totalAllocated = projects.reduce(
      (sum, p) => sum + getProjectAllocations(p.id),
      0
    );
    const totalNeeded = projects.reduce((sum, p) => sum + p.internsRequired, 0);
    
    return {
      totalProjects: projects.length,
      openProjects: projects.filter(p => p.status === "Open").length,
      fullyAllocated: projects.filter(p => p.status === "Fully Allocated").length,
      totalAllocated,
      totalNeeded,
      allocationPercentage: totalNeeded > 0 ? Math.round((totalAllocated / totalNeeded) * 100) : 0,
    };
  }, [projects]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Scientist Requirements</h1>
        <p className="text-slate-600 mt-2">View all project requirements from scientists</p>
      </div>

      {/* Statistics */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Total Projects</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{stats.totalProjects}</p>
            <div className="mt-2 flex gap-4 text-xs text-slate-600">
              <span>{stats.openProjects} Open</span>
              <span>{stats.fullyAllocated} Allocated</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Allocation Progress</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{stats.allocationPercentage}%</p>
            <p className="text-xs text-slate-600 mt-2">
              {stats.totalAllocated} / {stats.totalNeeded} interns allocated
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Allocation Overview</p>
            <div className="mt-4 h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-purple-600"
                style={{ width: `${stats.allocationPercentage}%` }}
              />
            </div>
            <p className="text-xs text-slate-600 mt-2">
              {stats.totalNeeded - stats.totalAllocated} positions remaining
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by project title, description, or domain..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Scientist</label>
              <select
                value={filterScientist}
                onChange={(e) => setFilterScientist(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">All Scientists</option>
                {scientistList.map(scientistId => (
                  <option key={scientistId} value={scientistId}>
                    {getScientistName(scientistId)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">All Status</option>
                {projectStatuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Projects List */}
      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((project, idx) => {
            const allocatedCount = getProjectAllocations(project.id);
            const allocationPercentage = Math.round(
              (allocatedCount / project.internsRequired) * 100
            );

            return (
              <Card
                key={project.id}
                className={`cursor-pointer transition ${
                  expandedProjectId === project.id ? "ring-2 ring-purple-500" : ""
                }`}
                onClick={() =>
                  setExpandedProjectId(
                    expandedProjectId === project.id ? "" : project.id
                  )
                }
              >
                <CardContent className="pt-6">
                  {/* Header Row */}
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 mb-1">
                        {project.projectTitle}
                      </h3>
                      <p className="text-sm text-slate-600">
                        Scientist: <span className="font-medium">{getScientistName(project.scientist)}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 font-semibold uppercase mb-2">Status</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(project.status)}`}>
                        {project.status}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-600 font-semibold uppercase mb-2">Allocation</p>
                      <p className="text-2xl font-bold text-slate-900">
                        {allocatedCount} / {project.internsRequired}
                      </p>
                    </div>
                  </div>

                  {/* Allocation Progress Bar */}
                  <div className="mb-4">
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-purple-600"
                        style={{ width: `${Math.min(allocationPercentage, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{allocationPercentage}% allocated</p>
                  </div>

                  {/* Quick Info */}
                  <div className="grid md:grid-cols-4 gap-3 text-sm text-slate-600">
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">Domain</p>
                      <p className="mt-1">{project.domain}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">Duration</p>
                      <p className="mt-1">{project.duration}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">Min CGPA</p>
                      <p className="mt-1">{project.minimumCGPA.toFixed(1)}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">Created</p>
                      <p className="mt-1">{new Date(project.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedProjectId === project.id && (
                    <div className="mt-4 pt-4 border-t border-slate-200 space-y-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-700 mb-2">Description</p>
                        <p className="text-slate-600">{project.description}</p>
                      </div>

                      {/* Required Skills */}
                      {project.requiredSkills.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-slate-700 mb-2">Required Skills</p>
                          <div className="flex flex-wrap gap-2">
                            {project.requiredSkills.map((skill, idx) => (
                              <span key={idx} className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs">
                                {skill.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Preferred Skills */}
                      {project.preferredSkills.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-slate-700 mb-2">Preferred Skills</p>
                          <div className="flex flex-wrap gap-2">
                            {project.preferredSkills.map((skill, idx) => (
                              <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                                {skill.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Keywords */}
                      {project.keywords.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-slate-700 mb-2">Keywords</p>
                          <div className="flex flex-wrap gap-2">
                            {project.keywords.map((keyword, idx) => (
                              <span key={idx} className="px-3 py-1 bg-slate-100 text-slate-800 rounded-full text-xs">
                                {keyword}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Additional Requirements */}
                      {(project.degree || project.branch) && (
                        <div className="grid md:grid-cols-2 gap-4">
                          {project.degree && (
                            <div>
                              <p className="text-xs font-semibold uppercase text-slate-600">Degree</p>
                              <p className="mt-1 text-slate-900">{project.degree}</p>
                            </div>
                          )}
                          {project.branch && (
                            <div>
                              <p className="text-xs font-semibold uppercase text-slate-600">Branch</p>
                              <p className="mt-1 text-slate-900">{project.branch}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600">No requirements found matching your filters</p>
          </CardContent>
        </Card>
      )}

      <p className="text-sm text-slate-600">Showing {filtered.length} of {projects.length} requirements</p>
    </div>
  );
}
