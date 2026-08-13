"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, ChevronRight, Edit, Trash2 } from "lucide-react";
import { getProjectStatus } from "@/lib/utils";

export default function ScientistRequirements() {
  const { projects, allocations, currentScientist } = useHRSystem();

  const myProjects = projects.filter(p => p.scientist === currentScientist?.name);

  const getRequiredSkillsDisplay = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    return project?.requiredSkills.map(s => s.name).slice(0, 3).join(", ") || "";
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Requirements</h1>
          <p className="text-slate-600 mt-2">Manage your intern requirements</p>
        </div>
        <Link
          href="/scientist/requirements/new"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" />
          New Requirement
        </Link>
      </div>

      {/* Requirements List */}
      {myProjects.length > 0 ? (
        <div className="grid gap-4">
          {myProjects.map(project => {
            const status = getProjectStatus(project, allocations);
            const allocatedCount = allocations.filter(a => a.projectId === project.id && a.status === "Active").length;
            
            return (
              <Card key={project.id} className="hover:shadow-md transition">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{project.projectTitle}</CardTitle>
                      <p className="text-sm text-slate-600 mt-1">{project.description.slice(0, 100)}...</p>
                    </div>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ml-4
                      ${status === "Fully Allocated" ? "bg-green-100 text-green-800" : ""}
                      ${status === "Partially Allocated" ? "bg-yellow-100 text-yellow-800" : ""}
                      ${status === "Open" ? "bg-blue-100 text-blue-800" : ""}
                      ${status === "Draft" ? "bg-slate-100 text-slate-800" : ""}
                      ${status === "Closed" ? "bg-red-100 text-red-800" : ""}
                    `}>
                      {status}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-slate-600">Required Skills</div>
                      <div className="text-sm text-slate-900 font-medium mt-1">
                        {getRequiredSkillsDisplay(project.id)}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-slate-600">Allocation Progress</div>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-green-600 h-2 rounded-full"
                            style={{ width: `${(allocatedCount / project.internsRequired) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-slate-900">{allocatedCount}/{project.internsRequired}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/scientist/requirements/${project.id}`}
                      className="flex items-center gap-1 px-3 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition text-sm"
                    >
                      <Edit className="w-4 h-4" />
                      View/Edit
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600 mb-4">No requirements yet</p>
            <Link
              href="/scientist/requirements/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="w-4 h-4" />
              Create First Requirement
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
