"use client";

import React, { useMemo } from "react";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";

export default function AllotmentsPage() {
  const { allocations, candidates, projects, currentScientist } = useHRSystem();

  // Get only projects for current scientist
  const scientistProjects = projects.filter(p => p.scientist === currentScientist?.id);

  // Get allocations for this scientist's projects
  const scientistAllocations = useMemo(() => {
    return allocations
      .filter(a => a.scientist === currentScientist?.id && a.status === "Active")
      .map(allocation => ({
        allocation,
        candidate: candidates.find(c => c.id === allocation.candidateId),
        project: projects.find(p => p.id === allocation.projectId),
      }))
      .filter(item => item.candidate && item.project)
      .sort((a, b) => {
        if (a.project!.projectTitle !== b.project!.projectTitle) {
          return a.project!.projectTitle.localeCompare(b.project!.projectTitle);
        }
        return b.allocation.matchScore - a.allocation.matchScore;
      });
  }, [allocations, candidates, projects, currentScientist]);

  // Group allocations by project
  const groupedByProject = useMemo(() => {
    const grouped = new Map<string, typeof scientistAllocations>();
    scientistAllocations.forEach(item => {
      const projectId = item.project!.id;
      if (!grouped.has(projectId)) {
        grouped.set(projectId, []);
      }
      grouped.get(projectId)!.push(item);
    });
    return Array.from(grouped.entries()).map(([projectId, items]) => ({
      project: items[0].project!,
      allocations: items,
    }));
  }, [scientistAllocations]);

  // Calculate statistics
  const stats = useMemo(() => {
    return {
      totalProjects: scientistProjects.length,
      projectsWithAllocations: groupedByProject.length,
      totalAllocated: scientistAllocations.length,
      averageMatchScore:
        scientistAllocations.length > 0
          ? Math.round(
              scientistAllocations.reduce((sum, item) => sum + item.allocation.matchScore, 0) /
                scientistAllocations.length
            )
          : 0,
    };
  }, [scientistProjects, groupedByProject, scientistAllocations]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">My Allotments</h1>
        <p className="text-slate-600 mt-2">View allocated candidates for your projects</p>
      </div>

      {/* Statistics */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Total Projects</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{stats.totalProjects}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Projects with Allocations</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">{stats.projectsWithAllocations}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Total Candidates Allocated</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">{stats.totalAllocated}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Average Match Score</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">{stats.averageMatchScore}</p>
          </CardContent>
        </Card>
      </div>

      {/* Allotments by Project */}
      {groupedByProject.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600">No allocations yet. Create projects and allocate candidates through the HR portal.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {groupedByProject.map(({ project, allocations }) => (
            <Card key={project.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-xl">{project.projectTitle}</CardTitle>
                    <p className="text-sm text-slate-600 mt-2">{project.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-600 font-semibold uppercase">Status</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mt-2 ${
                      allocations.length >= project.internsRequired
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}>
                      {allocations.length} / {project.internsRequired}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {allocations.map((item, idx) => (
                    <div
                      key={item.allocation.id}
                      className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-lg font-bold text-blue-600">#{idx + 1}</span>
                            <div>
                              <h4 className="font-semibold text-slate-900">{item.candidate?.name}</h4>
                              <p className="text-sm text-slate-600">{item.candidate?.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-sm text-slate-600">
                            <span>{item.candidate?.degree}</span>
                            <span>{item.candidate?.branch}</span>
                            <span>CGPA: {item.candidate?.cgpa.toFixed(1)}/10</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-16 h-6 bg-slate-200 rounded overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-blue-500 to-blue-600"
                                style={{ width: `${item.allocation.matchScore}%` }}
                              />
                            </div>
                            <span className="text-lg font-bold text-blue-600">
                              {item.allocation.matchScore}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">
                            {new Date(item.allocation.allocationDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Skills Preview */}
                      {item.candidate && item.candidate.skills.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-200">
                          <p className="text-xs text-slate-600 font-semibold uppercase mb-2">Key Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {item.candidate.skills.slice(0, 5).map((skill, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                              >
                                {skill}
                              </span>
                            ))}
                            {item.candidate.skills.length > 5 && (
                              <span className="px-2 py-1 text-slate-600 text-xs">
                                +{item.candidate.skills.length - 5} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Project Details Table */}
      {scientistProjects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Project Overview</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Project</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Domain</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Required</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Allocated</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {scientistProjects.map(project => {
                  const projectAllocations = scientistAllocations.filter(
                    a => a.project?.id === project.id
                  );
                  const allocationCount = projectAllocations.length;
                  const requiredCount = project.internsRequired;
                  const isFullyAllocated = allocationCount >= requiredCount;

                  return (
                    <tr key={project.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4 font-medium text-slate-900">{project.projectTitle}</td>
                      <td className="py-3 px-4 text-slate-600">{project.domain}</td>
                      <td className="py-3 px-4 text-slate-900">{requiredCount}</td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-blue-600">{allocationCount}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                            isFullyAllocated
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {isFullyAllocated ? (
                            <>
                              <CheckCircle className="w-3 h-3" />
                              Fully Allocated
                            </>
                          ) : (
                            <>Pending ({requiredCount - allocationCount})</>
                          )}
                        </span>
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
