"use client";

import React from "react";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Briefcase, TrendingUp, Award, Clock, Target } from "lucide-react";
import { getCandidateStats, getMostRequestedSkills, getMostCommonSkills } from "@/lib/utils";

export default function HRDashboard() {
  const { candidates, projects, allocations } = useHRSystem();

  const candidateStats = getCandidateStats(candidates);
  const activeProjects = projects.filter(p => p.status !== "Closed");
  const mostRequestedSkills = getMostRequestedSkills(projects, 6);
  const mostCommonSkills = getMostCommonSkills(candidates, 6);
  
  const averageAtsScore = allocations.length > 0
    ? Math.round(allocations.reduce((sum, a) => sum + a.matchScore, 0) / allocations.length)
    : 0;

  const candidateStatuses = {
    available: candidates.filter(c => c.status === "Available").length,
    shortlisted: candidates.filter(c => c.status === "Shortlisted").length,
    allocated: candidates.filter(c => c.status === "Allocated").length,
    onHold: candidates.filter(c => c.status === "On Hold").length,
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600 mt-2">HR Administration Overview</p>
      </div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Candidates</CardTitle>
            <Users className="w-4 h-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{candidateStats.total}</div>
            <p className="text-xs text-slate-600">In the system</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available</CardTitle>
            <Clock className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{candidateStats.available}</div>
            <p className="text-xs text-slate-600">Ready to allocate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scientists</CardTitle>
            <Target className="w-4 h-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{projects.length > 0 ? new Set(projects.map(p => p.scientist)).size : 0}</div>
            <p className="text-xs text-slate-600">Active researchers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <Briefcase className="w-4 h-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeProjects.length}</div>
            <p className="text-xs text-slate-600">Open requirements</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Allocations</CardTitle>
            <Award className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{allocations.filter(a => a.status === "Active").length}</div>
            <p className="text-xs text-slate-600">Active assignments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg ATS Score</CardTitle>
            <TrendingUp className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{averageAtsScore}</div>
            <p className="text-xs text-slate-600">Average matching</p>
          </CardContent>
        </Card>
      </div>

      {/* Two Column Layout */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Candidate Status */}
        <Card>
          <CardHeader>
            <CardTitle>Candidate Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700">Available</span>
                  <span className="text-sm text-slate-600">{candidateStatuses.available}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${(candidateStatuses.available / candidateStats.total) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700">Shortlisted</span>
                  <span className="text-sm text-slate-600">{candidateStatuses.shortlisted}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-yellow-600 h-2 rounded-full"
                    style={{ width: `${(candidateStatuses.shortlisted / candidateStats.total) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700">Allocated</span>
                  <span className="text-sm text-slate-600">{candidateStatuses.allocated}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${(candidateStatuses.allocated / candidateStats.total) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700">On Hold</span>
                  <span className="text-sm text-slate-600">{candidateStatuses.onHold}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-red-600 h-2 rounded-full"
                    style={{ width: `${(candidateStatuses.onHold / candidateStats.total) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Most Requested Skills */}
        <Card>
          <CardHeader>
            <CardTitle>Most Requested Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mostRequestedSkills.map(({ skill, count }) => (
                <div key={skill}>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-slate-700">{skill}</span>
                    <span className="text-sm text-slate-600">{count} projects</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full"
                      style={{ width: `${(count / (mostRequestedSkills[0]?.count || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Most Common Candidate Skills */}
      <Card>
        <CardHeader>
          <CardTitle>Most Common Candidate Skills</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mostCommonSkills.map(({ skill, count }) => (
              <div key={skill} className="p-3 bg-slate-50 rounded-lg">
                <div className="font-medium text-slate-900">{skill}</div>
                <div className="text-sm text-slate-600">{count} candidates</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
