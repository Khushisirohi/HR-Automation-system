"use client";

import React, { useState } from "react";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  rankCandidatesForProject,
  calculateATSScore,
} from "@/lib/scoring";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function ScientistMatchesPage() {
  const {
    candidates,
    projects,
    allocations,
  } = useHRSystem();

  const [selectedProjectId, setSelectedProjectId] = useState(
    projects[0]?.id || ""
  );

  const selectedProject = projects.find(
    (project) => project.id === selectedProjectId
  );

  const rankedCandidates = selectedProject
    ? rankCandidatesForProject(candidates, selectedProject)
    : [];

  const getMatchBadge = (score: number) => {
    if (score >= 90) {
      return "bg-green-100 text-green-800";
    }

    if (score >= 80) {
      return "bg-blue-100 text-blue-800";
    }

    if (score >= 70) {
      return "bg-purple-100 text-purple-800";
    }

    if (score >= 60) {
      return "bg-yellow-100 text-yellow-800";
    }

    return "bg-red-100 text-red-800";
  };

  const getMatchLabel = (score: number) => {
    if (score >= 90) return "Excellent Match";
    if (score >= 80) return "Strong Match";
    if (score >= 70) return "Good Match";
    if (score >= 60) return "Moderate Match";
    return "Low Match";
  };

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Candidate Matches
        </h1>

        <p className="text-slate-600 mt-2">
          View matched candidates for your projects
        </p>
      </div>

      {/* PROJECT SELECTOR */}
      {projects.length > 0 ? (
        <>
          <Card>
            <CardContent className="pt-6">

              <label className="block text-sm font-medium text-slate-700 mb-2">
                Select Project
              </label>

              <select
                value={selectedProjectId}
                onChange={(e) =>
                  setSelectedProjectId(e.target.value)
                }
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {projects.map((project) => (
                  <option
                    key={project.id}
                    value={project.id}
                  >
                    {project.projectTitle}
                  </option>
                ))}
              </select>

            </CardContent>
          </Card>

          {/* PROJECT DETAILS */}
          {selectedProject && (
            <Card>
              <CardContent className="pt-6 space-y-5">

                <h2 className="text-xl font-bold text-slate-900">
                  {selectedProject.projectTitle}
                </h2>

                {/* DESCRIPTION */}
                <div>
                  <p className="text-xs font-medium text-slate-600 uppercase mb-2">
                    Description
                  </p>

                  <p className="text-slate-800">
                    {selectedProject.description}
                  </p>
                </div>

                {/* PROJECT INFORMATION */}
                <div className="grid md:grid-cols-3 gap-6">

                  <div>
                    <p className="text-xs font-medium text-slate-600 uppercase mb-1">
                      Domain
                    </p>

                    <p className="text-slate-900">
                      {selectedProject.domain}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-600 uppercase mb-1">
                      Duration
                    </p>

                    <p className="text-slate-900">
                      {selectedProject.duration}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-600 uppercase mb-1">
                      Interns Required
                    </p>

                    <p className="text-slate-900">
                      {selectedProject.internsRequired}
                    </p>
                  </div>

                </div>

                {/* REQUIRED SKILLS */}
                <div>
                  <p className="text-xs font-medium text-slate-600 uppercase mb-2">
                    Required Skills
                  </p>

                  <div className="flex flex-wrap gap-2">

                    {selectedProject.requiredSkills.map(
                      (skill) => (
                        <span
                          key={skill.name}
                          className="inline-block px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold"
                        >
                          {skill.name}
                        </span>
                      )
                    )}

                  </div>
                </div>

                {/* PREFERRED SKILLS */}
                <div>
                  <p className="text-xs font-medium text-slate-600 uppercase mb-2">
                    Preferred Skills
                  </p>

                  <div className="flex flex-wrap gap-2">

                    {selectedProject.preferredSkills.map(
                      (skill) => (
                        <span
                          key={skill.name}
                          className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold"
                        >
                          {skill.name}
                        </span>
                      )
                    )}

                  </div>
                </div>

              </CardContent>
            </Card>
          )}

          {/* MATCHED CANDIDATES */}
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              Matched Candidates ({rankedCandidates.length})
            </h2>

            {rankedCandidates.length > 0 ? (
              <div className="space-y-4">

                {rankedCandidates.map((match, index) => {

                  const candidate = candidates.find(
                    (c) => c.id === match.candidateId
                  );

                  if (!candidate) return null;

                  const isAllocated = allocations.some(
                    (allocation) =>
                      allocation.candidateId === candidate.id &&
                      allocation.status === "Active"
                  );

                  const score = match.totalScore;

                  return (
                    <Card
                      key={match.candidateId}
                      className="hover:shadow-md transition"
                    >
                      <CardContent className="pt-6">

                        {/* TOP SECTION */}
                        <div className="grid md:grid-cols-3 gap-6">

                          {/* CANDIDATE */}
                          <div>

                            <div className="flex items-center gap-3 mb-2">

                              <span className="text-xl font-bold text-blue-600">
                                #{index + 1}
                              </span>

                              <h3 className="text-lg font-bold text-slate-900">
                                {candidate.name}
                              </h3>

                            </div>

                            <p className="text-sm text-slate-600">
                              {candidate.email}
                            </p>

                            <p className="text-sm text-slate-600 mt-2">
                              {candidate.branch} •{" "}
                              {candidate.university}
                            </p>

                          </div>

                          {/* SCORE */}
                          <div>

                            <p className="text-4xl font-bold text-blue-600">
                              {score}
                            </p>

                            <span
                              className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${getMatchBadge(
                                score
                              )}`}
                            >
                              {getMatchLabel(score)}
                            </span>

                          </div>

                          {/* CGPA / ALLOCATION */}
                          <div>

                            <p className="text-sm text-slate-600">
                              CGPA
                            </p>

                            <p className="text-lg font-semibold text-slate-900">
                              {candidate.cgpa}
                            </p>

                            {isAllocated && (
                              <div className="flex items-center gap-2 mt-3 text-yellow-600 font-semibold text-sm">
                                <AlertCircle className="w-4 h-4" />
                                Already Allocated
                              </div>
                            )}

                          </div>

                        </div>

                        {/* SCORE BREAKDOWN */}
                        <div className="grid md:grid-cols-4 gap-6 mt-6 pt-5 border-t border-slate-200">

                          <div>
                            <p className="text-sm text-slate-600">
                              Skills Score
                            </p>

                            <p className="text-xl font-bold text-slate-900">
                              {match.skillScore}/50
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-slate-600">
                              Academic Score
                            </p>

                            <p className="text-xl font-bold text-slate-900">
                              {match.academicScore}/15
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-slate-600">
                              Project Relevance
                            </p>

                            <p className="text-xl font-bold text-slate-900">
                              {match.projectRelevanceScore}/20
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-slate-600">
                              Experience Score
                            </p>

                            <p className="text-xl font-bold text-slate-900">
                              {match.experienceScore}/10
                            </p>
                          </div>

                        </div>

                        {/* STRENGTHS AND WARNINGS */}
                        <div className="grid md:grid-cols-2 gap-6 mt-6 pt-5 border-t border-slate-200">

                          {/* STRENGTHS */}
                          <div>

                            <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">

                              <CheckCircle2 className="w-4 h-4 text-green-600" />

                              Strengths

                            </h4>

                            {match.strengths.length > 0 ? (
                              <ul className="space-y-1 text-sm text-slate-600">

                                {match.strengths.map(
                                  (strength, i) => (
                                    <li key={i}>
                                      ✓ {strength}
                                    </li>
                                  )
                                )}

                              </ul>
                            ) : (
                              <p className="text-sm text-slate-500">
                                No strengths identified
                              </p>
                            )}

                          </div>

                          {/* WARNINGS */}
                          <div>

                            <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">

                              <AlertCircle className="w-4 h-4 text-yellow-600" />

                              Warnings

                            </h4>

                            {match.warnings.length > 0 ? (
                              <ul className="space-y-1 text-sm text-slate-600">

                                {match.warnings.map(
                                  (warning, i) => (
                                    <li key={i}>
                                      ⚠ {warning}
                                    </li>
                                  )
                                )}

                              </ul>
                            ) : (
                              <p className="text-sm text-slate-500">
                                No warnings
                              </p>
                            )}

                          </div>

                        </div>

                      </CardContent>
                    </Card>
                  );
                })}

              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-slate-600">
                    No candidates available for matching
                  </p>
                </CardContent>
              </Card>
            )}

          </div>

        </>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600">
              No projects available for matching
            </p>
          </CardContent>
        </Card>
      )}

    </div>
  );
}