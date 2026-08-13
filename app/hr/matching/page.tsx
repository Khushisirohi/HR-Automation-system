"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { rankCandidatesForProject, calculateATSScore } from "@/lib/scoring";
import { getMatchClassification } from "@/lib/utils";
import { AlertCircle, CheckCircle2, TrendingUp, ChevronDown } from "lucide-react";

export default function SmartMatching() {
  const { candidates, projects, allocations, addAllocation } = useHRSystem();
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || "");
  const [showConfirm, setShowConfirm] = useState(false);
  const [allocatingCandidate, setAllocatingCandidate] = useState<any>(null);

  const selectedProject = projects.find(p => p.id === selectedProjectId);
  const rankedCandidates = selectedProject ? rankCandidatesForProject(candidates, selectedProject) : [];

  const handleAllocate = (candidateId: string) => {
    const candidate = candidates.find(c => c.id === candidateId);
    if (candidate && selectedProject) {
      setAllocatingCandidate({ candidateId, candidate });
      setShowConfirm(true);
    }
  };

  const confirmAllocation = () => {
    if (allocatingCandidate && selectedProject) {
      const matchResult = calculateATSScore(
        allocatingCandidate.candidate,
        selectedProject
      );

      addAllocation({
        id: `alloc-${Date.now()}`,
        candidateId: allocatingCandidate.candidateId,
        projectId: selectedProject.id,
        scientist: selectedProject.scientist,
        matchScore: matchResult.totalScore,
        allocationDate: new Date().toISOString(),
        status: "Active",
      });

      setShowConfirm(false);
      setAllocatingCandidate(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClass = "inline-block px-3 py-1 rounded-full text-xs font-semibold";
    switch (status) {
      case "Excellent Match":
        return `${baseClass} bg-green-100 text-green-800`;
      case "Strong Match":
        return `${baseClass} bg-blue-100 text-blue-800`;
      case "Good Match":
        return `${baseClass} bg-purple-100 text-purple-800`;
      case "Moderate Match":
        return `${baseClass} bg-yellow-100 text-yellow-800`;
      default:
        return `${baseClass} bg-red-100 text-red-800`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Smart Matching</h1>
        <p className="text-slate-600 mt-2">ATS-based candidate ranking and allocation</p>
      </div>

      {/* Project Selector */}
      {projects.length > 0 ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Select a Project</CardTitle>
            </CardHeader>
            <CardContent>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {projects.map(project => (
                  <option key={project.id} value={project.id}>
                    {project.projectTitle} - {project.scientist}
                  </option>
                ))}
              </select>
            </CardContent>
          </Card>

          {selectedProject && (
            <>
              {/* Project Details */}
              <Card>
                <CardHeader>
                  <CardTitle>{selectedProject.projectTitle}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Description</p>
                    <p className="text-slate-900">{selectedProject.description}</p>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-slate-600 mb-1">Required Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedProject.requiredSkills.map(skill => (
                          <span key={skill.name} className="inline-block px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600 mb-1">Preferred Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedProject.preferredSkills.map(skill => (
                          <span key={skill.name} className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-slate-600">Minimum CGPA</p>
                      <p className="font-semibold text-slate-900">{selectedProject.minimumCGPA}</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Interns Required</p>
                      <p className="font-semibold text-slate-900">{selectedProject.internsRequired}</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Duration</p>
                      <p className="font-semibold text-slate-900">{selectedProject.duration}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Ranked Candidates */}
              <Card>
                <CardHeader>
                  <CardTitle>Candidate Rankings</CardTitle>
                </CardHeader>
                <CardContent>
                  {rankedCandidates.length > 0 ? (
                    <div className="space-y-4">
                      {rankedCandidates.map((match, index) => {
                        const candidate = candidates.find(c => c.id === match.candidateId);
                        if (!candidate) return null;

                        const isAllocated = allocations.some(
                          a => a.candidateId === candidate.id && a.status === "Active"
                        );

                        return (
                          <div key={match.candidateId} className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition">
                            <div className="grid md:grid-cols-3 gap-4 mb-4">
                              <div>
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="text-xl font-bold text-slate-900">#{index + 1}</span>
                                  <h4 className="text-lg font-semibold text-slate-900">{candidate.name}</h4>
                                </div>
                                <p className="text-sm text-slate-600">{candidate.email}</p>
                                <p className="text-sm text-slate-600">{candidate.branch}, {candidate.university}</p>
                              </div>

                              <div>
                                <div className="text-3xl font-bold text-purple-600 mb-2">{match.totalScore}</div>
                                <span className={getStatusBadge(match.classification)}>
                                  {match.classification}
                                </span>
                              </div>

                              <div className="space-y-2">
                                <div>
                                  <p className="text-xs text-slate-600 mb-1">CGPA: {candidate.cgpa}</p>
                                </div>
                                <div className="text-sm">
                                  {isAllocated && (
                                    <span className="text-yellow-600 font-semibold">⚠ Already Allocated</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Score Breakdown */}
                            <div className="grid md:grid-cols-4 gap-4 mb-4 pb-4 border-b border-slate-200">
                              <div>
                                <p className="text-xs text-slate-600">Skills</p>
                                <p className="font-semibold text-slate-900">{match.skillScore} / 50</p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-600">Academics</p>
                                <p className="font-semibold text-slate-900">{match.academicScore} / 15</p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-600">Project Relevance</p>
                                <p className="font-semibold text-slate-900">{match.projectRelevanceScore} / 20</p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-600">Experience</p>
                                <p className="font-semibold text-slate-900">{match.experienceScore} / 10</p>
                              </div>
                            </div>

                            {/* Strengths and Warnings */}
                            <div className="grid md:grid-cols-2 gap-4 mb-4">
                              <div>
                                <h5 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                                  Strengths
                                </h5>
                                <ul className="text-sm text-slate-600 space-y-1">
                                  {match.strengths.length > 0 ? (
                                    match.strengths.map((s, i) => <li key={i}>✓ {s}</li>)
                                  ) : (
                                    <li>No strengths identified</li>
                                  )}
                                </ul>
                              </div>
                              <div>
                                <h5 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                                  <AlertCircle className="w-4 h-4 text-yellow-600" />
                                  Warnings
                                </h5>
                                <ul className="text-sm text-slate-600 space-y-1">
                                  {match.warnings.length > 0 ? (
                                    match.warnings.map((w, i) => <li key={i}>⚠ {w}</li>)
                                  ) : (
                                    <li>No warnings</li>
                                  )}
                                </ul>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                              <Link
                                href={`/hr/candidates/${candidate.id}`}
                                className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition text-sm font-medium"
                              >
                                View Profile
                              </Link>
                              <button
                                onClick={() => handleAllocate(candidate.id)}
                                disabled={isAllocated}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium disabled:bg-slate-300 disabled:cursor-not-allowed"
                              >
                                {isAllocated ? "Already Allocated" : "Allocate"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-center text-slate-600">No candidates available for matching</p>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600">No projects available for matching</p>
          </CardContent>
        </Card>
      )}

      {/* Allocation Confirmation Modal */}
      {showConfirm && allocatingCandidate && selectedProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle>Confirm Allocation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-slate-600 mb-1">Candidate</p>
                <p className="font-semibold text-slate-900">{allocatingCandidate.candidate.name}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 mb-1">Project</p>
                <p className="font-semibold text-slate-900">{selectedProject.projectTitle}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600 mb-1">Match Score</p>
                <p className="font-semibold text-purple-600 text-lg">
                  {calculateATSScore(allocatingCandidate.candidate, selectedProject).totalScore}%
                </p>
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmAllocation}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                >
                  Allocate
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
