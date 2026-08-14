"use client";

import React, { useState } from "react";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculateATSScore } from "@/lib/scoring";
import {
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function CandidateMatches() {
  const {
    candidates,
    projects,
    currentScientist,
    allocations,
    addAllocation,
  } = useHRSystem();

  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [expandedCandidateId, setExpandedCandidateId] =
    useState<string>("");

  // Get only projects created by the current scientist
  const scientistProjects = projects.filter(
    (p) => p.scientist === currentScientist?.name
  );

  const selectedProject = scientistProjects.find(
    (p) => p.id === selectedProjectId
  );

  // Automatically select the first project
  React.useEffect(() => {
    if (!selectedProjectId && scientistProjects.length > 0) {
      setSelectedProjectId(scientistProjects[0].id);
    }
  }, [scientistProjects, selectedProjectId]);

  // Calculate and rank candidates
  const matchedCandidates = selectedProject
    ? candidates
        .map((candidate) => ({
          candidate,
          match: calculateATSScore(candidate, selectedProject),
        }))
        .filter((item) => {
          // Candidate must meet minimum CGPA
          if (
            selectedProject.minimumCGPA &&
            item.candidate.cgpa < selectedProject.minimumCGPA
          ) {
            return false;
          }

          // Candidate should have at least one relevant skill
          if (
            item.match.matchedRequiredSkills.length === 0 &&
            item.match.matchedPreferredSkills.length === 0
          ) {
            return false;
          }

          // Score must be greater than zero
          return item.match.totalScore > 0;
        })
        .sort((a, b) => {
          // First priority:
          // Candidate matching more required skills comes first
          if (
            a.match.matchedRequiredSkills.length !==
            b.match.matchedRequiredSkills.length
          ) {
            return (
              b.match.matchedRequiredSkills.length -
              a.match.matchedRequiredSkills.length
            );
          }

          // Second priority:
          // Higher total score comes first
          return b.match.totalScore - a.match.totalScore;
        })
    : [];

  // Check whether candidate is already allocated
  const isAllocated = (candidateId: string) => {
    return allocations.some(
      (a) =>
        a.candidateId === candidateId &&
        a.projectId === selectedProjectId &&
        a.status === "Active"
    );
  };

  // Allocate candidate to selected project
  const handleAllocate = (candidateId: string) => {
    if (!selectedProject) return;

    // Prevent duplicate allocation
    if (isAllocated(candidateId)) {
      return;
    }

    const candidate = candidates.find(
      (c) => c.id === candidateId
    );

    if (!candidate) return;

    const matchResult = calculateATSScore(
      candidate,
      selectedProject
    );

    addAllocation({
      id: `alloc-${Date.now()}`,
      candidateId: candidate.id,
      projectId: selectedProject.id,
      scientist: selectedProject.scientist,
      matchScore: matchResult.totalScore,
      allocationDate: new Date().toISOString(),
      status: "Active",
    });

    // Close expanded candidate after allocation
    setExpandedCandidateId("");
  };

  // Match classification colors
  const getMatchBadgeColor = (classification: string) => {
    switch (classification) {
      case "Excellent Match":
        return "bg-green-100 text-green-800";

      case "Strong Match":
        return "bg-blue-100 text-blue-800";

      case "Good Match":
        return "bg-purple-100 text-purple-800";

      case "Moderate Match":
        return "bg-yellow-100 text-yellow-800";

      case "Low Match":
        return "bg-red-100 text-red-800";

      default:
        return "bg-slate-100 text-slate-800";
    }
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

      {/* NO PROJECT */}
      {scientistProjects.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600">
              You haven't created any projects yet
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* PROJECT SELECTOR */}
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
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {scientistProjects.map((project) => (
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

              <CardHeader>
                <CardTitle className="text-lg">
                  {selectedProject.projectTitle}
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">

                {/* DESCRIPTION */}
                <div>
                  <p className="text-xs text-slate-600 font-semibold uppercase mb-2">
                    Description
                  </p>

                  <p className="text-slate-700">
                    {selectedProject.description}
                  </p>
                </div>

                {/* PROJECT INFORMATION */}
                <div className="grid md:grid-cols-3 gap-4">

                  <div>
                    <p className="text-xs text-slate-600 font-semibold uppercase mb-1">
                      Domain
                    </p>

                    <p className="text-slate-900 font-medium">
                      {selectedProject.domain}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-600 font-semibold uppercase mb-1">
                      Duration
                    </p>

                    <p className="text-slate-900 font-medium">
                      {selectedProject.duration}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-600 font-semibold uppercase mb-1">
                      Interns Required
                    </p>

                    <p className="text-slate-900 font-medium">
                      {selectedProject.internsRequired}
                    </p>
                  </div>

                </div>

                {/* REQUIRED SKILLS */}
                <div>
                  <p className="text-xs text-slate-600 font-semibold uppercase mb-2">
                    Required Skills
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {selectedProject.requiredSkills.map(
                      (skill, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs"
                        >
                          {skill.name}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {/* PREFERRED SKILLS */}
                {selectedProject.preferredSkills.length > 0 && (
                  <div>

                    <p className="text-xs text-slate-600 font-semibold uppercase mb-2">
                      Preferred Skills
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {selectedProject.preferredSkills.map(
                        (skill, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                          >
                            {skill.name}
                          </span>
                        )
                      )}
                    </div>

                  </div>
                )}

              </CardContent>
            </Card>
          )}

          {/* MATCHED CANDIDATES */}
          <div className="space-y-3">

            <h2 className="text-xl font-bold text-slate-900">
              Matched Candidates ({matchedCandidates.length})
            </h2>

            {matchedCandidates.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-slate-600">
                    No matching candidates found
                  </p>
                </CardContent>
              </Card>
            ) : (
              matchedCandidates.map(
                ({ candidate, match }, idx) => (

                  <Card
                    key={candidate.id}
                    className={`cursor-pointer transition ${
                      expandedCandidateId === candidate.id
                        ? "ring-2 ring-blue-500"
                        : ""
                    }`}
                    onClick={() =>
                      setExpandedCandidateId(
                        expandedCandidateId === candidate.id
                          ? ""
                          : candidate.id
                      )
                    }
                  >

                    <CardContent className="pt-6">

                      {/* CANDIDATE HEADER */}
                      <div className="flex items-start justify-between gap-4">

                        <div className="flex-1">

                          <div className="flex items-center gap-3 mb-2">

                            <span className="text-xl font-bold text-blue-600">
                              #{idx + 1}
                            </span>

                            <div>

                              <h3 className="text-lg font-bold text-slate-900">
                                {candidate.name}
                              </h3>

                              <p className="text-sm text-slate-600">
                                {candidate.email}
                              </p>

                            </div>

                          </div>

                          <p className="text-sm text-slate-600">
                            {candidate.degree} in{" "}
                            {candidate.branch} •{" "}
                            {candidate.university}
                          </p>

                        </div>

                        {/* TOTAL SCORE */}
                        <div className="text-right">

                          <div className="text-4xl font-bold text-blue-600 mb-2">
                            {match.totalScore}
                          </div>

                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getMatchBadgeColor(
                              match.classification
                            )}`}
                          >
                            {match.classification}
                          </span>

                          {/* ALLOCATION STATUS */}
                          {isAllocated(candidate.id) && (
                            <div className="mt-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                              Already Allocated
                            </div>
                          )}

                        </div>

                        {/* EXPAND BUTTON */}
                        <button
                          className="p-2 hover:bg-slate-100 rounded transition"
                          onClick={(e) => {
                            e.stopPropagation();

                            setExpandedCandidateId(
                              expandedCandidateId ===
                                candidate.id
                                ? ""
                                : candidate.id
                            );
                          }}
                        >
                          {expandedCandidateId ===
                          candidate.id ? (
                            <ChevronUp className="w-5 h-5 text-slate-600" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-slate-600" />
                          )}
                        </button>

                      </div>

                      {/* SCORE BREAKDOWN */}
                      <div className="grid md:grid-cols-5 gap-4 mt-4 pt-4 border-t border-slate-200">

                        {/* SKILLS */}
                        <div>
                          <p className="text-xs text-slate-600 font-semibold">
                            Skills Score
                          </p>

                          <p className="text-2xl font-bold text-slate-900 mt-1">
                            {match.skillScore}/50
                          </p>
                        </div>

                        {/* ACADEMICS */}
                        <div>
                          <p className="text-xs text-slate-600 font-semibold">
                            Academic Score
                          </p>

                          <p className="text-2xl font-bold text-slate-900 mt-1">
                            {match.academicScore}/15
                          </p>
                        </div>

                        {/* PROJECT RELEVANCE */}
                        <div>
                          <p className="text-xs text-slate-600 font-semibold">
                            Project Relevance
                          </p>

                          <p className="text-2xl font-bold text-slate-900 mt-1">
                            {match.projectRelevanceScore}/20
                          </p>
                        </div>

                        {/* EXPERIENCE */}
                        <div>
                          <p className="text-xs text-slate-600 font-semibold">
                            Experience Score
                          </p>

                          <p className="text-2xl font-bold text-slate-900 mt-1">
                            {match.experienceScore}/10
                          </p>
                        </div>

                        {/* OVERALL FIT */}
                        <div>
                          <p className="text-xs text-slate-600 font-semibold">
                            Overall Fit
                          </p>

                          <p className="text-2xl font-bold text-slate-900 mt-1">
                            {Math.max(
                              0,
                              match.totalScore -
                                match.skillScore -
                                match.academicScore -
                                match.projectRelevanceScore -
                                match.experienceScore
                            )}
                            /5
                          </p>
                        </div>

                      </div>

                      {/* EXPANDED DETAILS */}
                      {expandedCandidateId === candidate.id && (

                        <div className="mt-4 pt-4 border-t border-slate-200 space-y-4">

                          {/* ALLOCATE BUTTON */}
                          <div className="flex justify-end pb-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAllocate(candidate.id);
                              }}
                              disabled={isAllocated(candidate.id)}
                              className={`px-5 py-2 rounded-lg text-sm font-semibold transition ${
                                isAllocated(candidate.id)
                                  ? "bg-slate-300 text-slate-600 cursor-not-allowed"
                                  : "bg-green-600 text-white hover:bg-green-700"
                              }`}
                            >
                              {isAllocated(candidate.id)
                                ? "Already Allocated"
                                : "Allocate Candidate"}
                            </button>
                          </div>

                          {/* MATCHED REQUIRED SKILLS */}
                          {match.matchedRequiredSkills.length > 0 && (
                            <div>

                              <p className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-green-600" />

                                Matched Required Skills
                              </p>

                              <div className="flex flex-wrap gap-2">

                                {match.matchedRequiredSkills.map(
                                  (skill, idx) => (
                                    <span
                                      key={idx}
                                      className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs"
                                    >
                                      {skill}
                                    </span>
                                  )
                                )}

                              </div>

                            </div>
                          )}

                          {/* MATCHED PREFERRED SKILLS */}
                          {match.matchedPreferredSkills.length > 0 && (
                            <div>

                              <p className="text-sm font-semibold text-slate-700 mb-2">
                                Matched Preferred Skills
                              </p>

                              <div className="flex flex-wrap gap-2">

                                {match.matchedPreferredSkills.map(
                                  (skill, idx) => (
                                    <span
                                      key={idx}
                                      className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                                    >
                                      {skill}
                                    </span>
                                  )
                                )}

                              </div>

                            </div>
                          )}

                          {/* MISSING SKILLS */}
                          {match.missingSkills.length > 0 && (
                            <div>

                              <p className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-red-600" />

                                Missing Required Skills
                              </p>

                              <div className="flex flex-wrap gap-2">

                                {match.missingSkills.map(
                                  (skill, idx) => (
                                    <span
                                      key={idx}
                                      className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs"
                                    >
                                      {skill}
                                    </span>
                                  )
                                )}

                              </div>

                            </div>
                          )}

                          {/* STRENGTHS */}
                          {match.strengths.length > 0 && (
                            <div>

                              <p className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-green-600" />

                                Strengths
                              </p>

                              <ul className="space-y-1">

                                {match.strengths.map(
                                  (strength, idx) => (
                                    <li
                                      key={idx}
                                      className="text-sm text-slate-700 flex items-start gap-2"
                                    >
                                      <span className="text-green-600 mt-0.5">
                                        •
                                      </span>

                                      <span>
                                        {strength}
                                      </span>
                                    </li>
                                  )
                                )}

                              </ul>

                            </div>
                          )}

                          {/* WARNINGS */}
                          {match.warnings.length > 0 && (
                            <div>

                              <p className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-yellow-600" />

                                Warnings
                              </p>

                              <ul className="space-y-1">

                                {match.warnings.map(
                                  (warning, idx) => (
                                    <li
                                      key={idx}
                                      className="text-sm text-slate-700 flex items-start gap-2"
                                    >
                                      <span className="text-yellow-600 mt-0.5">
                                        •
                                      </span>

                                      <span>
                                        {warning}
                                      </span>
                                    </li>
                                  )
                                )}

                              </ul>

                            </div>
                          )}

                          {/* ACADEMIC INFORMATION */}
                          <div className="pt-4 border-t border-slate-200">

                            <p className="text-sm text-slate-600">
                              CGPA:{" "}
                              <span className="font-semibold text-slate-900">
                                {candidate.cgpa.toFixed(1)}/10
                              </span>
                            </p>

                            <p className="text-sm text-slate-600 mt-1">
                              Minimum Required:{" "}
                              <span className="font-semibold text-slate-900">
                                {selectedProject?.minimumCGPA?.toFixed(
                                  1
                                )}
                              </span>
                            </p>

                          </div>

                        </div>
                      )}

                    </CardContent>
                  </Card>
                )
              )
            )}

          </div>
        </>
      )}
    </div>
  );
}