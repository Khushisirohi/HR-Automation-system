"use client";

import React, { useMemo, useState } from "react";
import { useHRSystem } from "@/lib/context";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Search,
  Trash2,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Users,
  UserCheck,
  UserX,
} from "lucide-react";

export default function AllocationsPage() {
  const {
    allocations,
    candidates,
    projects,
    removeAllocation,
  } = useHRSystem();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] =
    useState<string | null>(null);

  const statuses = ["Active", "Removed"];

  // --------------------------------------------------
  // FILTER ALLOCATIONS
  // --------------------------------------------------

  const filtered = useMemo(() => {
    return allocations.filter((allocation) => {
      const candidate = candidates.find(
        (candidate) => candidate.id === allocation.candidateId
      );

      const project = projects.find(
        (project) => project.id === allocation.projectId
      );

      const searchText = `
        ${candidate?.name || ""}
        ${project?.projectTitle || ""}
        ${allocation.scientist || ""}
      `.toLowerCase();

      const matchesSearch = searchText.includes(
        searchTerm.toLowerCase()
      );

      const matchesStatus =
        !filterStatus || allocation.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [
    searchTerm,
    filterStatus,
    allocations,
    candidates,
    projects,
  ]);

  // --------------------------------------------------
  // HELPER FUNCTIONS
  // --------------------------------------------------

  const getCandidateName = (candidateId: string) => {
    return (
      candidates.find(
        (candidate) => candidate.id === candidateId
      )?.name || "Unknown Candidate"
    );
  };

  const getProjectTitle = (projectId: string) => {
    return (
      projects.find(
        (project) => project.id === projectId
      )?.projectTitle || "Unknown Project"
    );
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-800";

      case "Removed":
        return "bg-red-100 text-red-800";

      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  // --------------------------------------------------
  // MATCH QUALITY
  // --------------------------------------------------

  const getMatchQuality = (score: number) => {
    if (score >= 90) {
      return {
        label: "Excellent",
        color: "text-green-700 bg-green-50",
      };
    }

    if (score >= 80) {
      return {
        label: "Strong",
        color: "text-blue-700 bg-blue-50",
      };
    }

    if (score >= 70) {
      return {
        label: "Good",
        color: "text-purple-700 bg-purple-50",
      };
    }

    if (score >= 60) {
      return {
        label: "Moderate",
        color: "text-yellow-700 bg-yellow-50",
      };
    }

    return {
      label: "Low",
      color: "text-red-700 bg-red-50",
    };
  };

  // --------------------------------------------------
  // SUMMARY STATISTICS
  // --------------------------------------------------

  const activeAllocations = allocations.filter(
    (allocation) => allocation.status === "Active"
  );

  const removedAllocations = allocations.filter(
    (allocation) => allocation.status === "Removed"
  );

  const averageMatchScore =
    activeAllocations.length > 0
      ? Math.round(
          activeAllocations.reduce(
            (sum, allocation) =>
              sum + allocation.matchScore,
            0
          ) / activeAllocations.length
        )
      : 0;

  // --------------------------------------------------
  // DELETE
  // --------------------------------------------------

  const handleDeleteAllocation = (allocationId: string) => {
    removeAllocation(allocationId);
    setShowDeleteConfirm(null);
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Allocations
        </h1>

        <p className="text-slate-600 mt-2">
          Manage and monitor candidate allocations to projects
        </p>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grid md:grid-cols-4 gap-4">

        {/* TOTAL */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-600">
                  Total Allocations
                </p>

                <p className="text-3xl font-bold text-slate-900 mt-2">
                  {allocations.length}
                </p>
              </div>

              <Users className="w-8 h-8 text-purple-600" />

            </div>
          </CardContent>
        </Card>

        {/* ACTIVE */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-600">
                  Active
                </p>

                <p className="text-3xl font-bold text-green-600 mt-2">
                  {activeAllocations.length}
                </p>
              </div>

              <UserCheck className="w-8 h-8 text-green-600" />

            </div>
          </CardContent>
        </Card>

        {/* REMOVED */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-600">
                  Removed
                </p>

                <p className="text-3xl font-bold text-red-600 mt-2">
                  {removedAllocations.length}
                </p>
              </div>

              <UserX className="w-8 h-8 text-red-600" />

            </div>
          </CardContent>
        </Card>

        {/* AVERAGE SCORE */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-slate-600">
                  Avg. Match Score
                </p>

                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {averageMatchScore}
                  <span className="text-lg text-slate-500">
                    /100
                  </span>
                </p>
              </div>

              <TrendingUp className="w-8 h-8 text-blue-600" />

            </div>
          </CardContent>
        </Card>

      </div>

      {/* SEARCH AND FILTERS */}

      <Card>
        <CardContent className="pt-6">

          <div className="grid md:grid-cols-2 gap-4">

            {/* SEARCH */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Search
              </label>

              <div className="relative">

                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />

                <input
                  type="text"
                  placeholder="Search candidate, project, or scientist..."
                  value={searchTerm}
                  onChange={(e) =>
                    setSearchTerm(e.target.value)
                  }
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />

              </div>
            </div>

            {/* STATUS */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Status
              </label>

              <select
                value={filterStatus}
                onChange={(e) =>
                  setFilterStatus(e.target.value)
                }
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >

                <option value="">
                  All Status
                </option>

                {statuses.map((status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status}
                  </option>
                ))}

              </select>
            </div>

          </div>

        </CardContent>
      </Card>

      {/* DELETE CONFIRMATION */}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

          <Card className="w-full max-w-md">

            <CardHeader>
              <CardTitle className="text-red-600">
                Remove Allocation?
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">

              <p className="text-slate-600">
                Are you sure you want to remove this
                allocation? The candidate will become
                available again.
              </p>

              <div className="flex gap-3 justify-end">

                <button
                  onClick={() =>
                    setShowDeleteConfirm(null)
                  }
                  className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
                >
                  Cancel
                </button>

                <button
                  onClick={() =>
                    handleDeleteAllocation(
                      showDeleteConfirm
                    )
                  }
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                  Remove Allocation
                </button>

              </div>

            </CardContent>

          </Card>

        </div>
      )}

      {/* ALLOCATION TABLE */}

      {filtered.length > 0 ? (

        <Card>

          <CardHeader>
            <CardTitle>
              Allocation Records
            </CardTitle>
          </CardHeader>

          <CardContent className="overflow-x-auto">

            <table className="w-full text-sm">

              <thead>

                <tr className="border-b border-slate-200">

                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Candidate
                  </th>

                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Project
                  </th>

                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Scientist
                  </th>

                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Match Score
                  </th>

                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Quality
                  </th>

                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Status
                  </th>

                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Date
                  </th>

                  <th className="text-left py-3 px-4 font-semibold text-slate-700">
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody>

                {filtered.map((allocation) => {

                  const quality = getMatchQuality(
                    allocation.matchScore
                  );

                  return (
                    <tr
                      key={allocation.id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >

                      {/* CANDIDATE */}

                      <td className="py-4 px-4">

                        <div className="font-medium text-slate-900">
                          {getCandidateName(
                            allocation.candidateId
                          )}
                        </div>

                      </td>

                      {/* PROJECT */}

                      <td className="py-4 px-4">

                        <div className="text-slate-700">
                          {getProjectTitle(
                            allocation.projectId
                          )}
                        </div>

                      </td>

                      {/* SCIENTIST */}

                      <td className="py-4 px-4 text-slate-600">
                        {allocation.scientist}
                      </td>

                      {/* SCORE */}

                      <td className="py-4 px-4">

                        <div className="flex items-center gap-2">

                          <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">

                            <div
                              className="h-full bg-purple-600 rounded-full"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(
                                    0,
                                    allocation.matchScore
                                  )
                                )}%`,
                              }}
                            />

                          </div>

                          <span className="font-bold text-slate-900">
                            {allocation.matchScore}
                          </span>

                        </div>

                      </td>

                      {/* QUALITY */}

                      <td className="py-4 px-4">

                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${quality.color}`}
                        >
                          {quality.label}
                        </span>

                      </td>

                      {/* STATUS */}

                      <td className="py-4 px-4">

                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(
                            allocation.status
                          )}`}
                        >

                          {allocation.status ===
                          "Active" ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <AlertCircle className="w-3 h-3" />
                          )}

                          {allocation.status}

                        </span>

                      </td>

                      {/* DATE */}

                      <td className="py-4 px-4 text-slate-600">

                        {new Date(
                          allocation.allocationDate
                        ).toLocaleDateString()}

                      </td>

                      {/* ACTION */}

                      <td className="py-4 px-4">

                        {allocation.status ===
                        "Active" ? (

                          <button
                            onClick={() =>
                              setShowDeleteConfirm(
                                allocation.id
                              )
                            }
                            className="p-2 hover:bg-red-50 rounded-lg transition"
                            title="Remove allocation"
                          >

                            <Trash2 className="w-4 h-4 text-red-600" />

                          </button>

                        ) : (

                          <span className="text-xs text-slate-400">
                            No actions
                          </span>

                        )}

                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </CardContent>

        </Card>

      ) : (

        <Card>

          <CardContent className="py-12 text-center">

            <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />

            <p className="text-slate-600">
              No allocations found
            </p>

            {(searchTerm || filterStatus) && (
              <p className="text-sm text-slate-400 mt-1">
                Try changing your search or filter.
              </p>
            )}

          </CardContent>

        </Card>

      )}

      {/* FOOTER */}

      <p className="text-sm text-slate-600">
        Showing {filtered.length} of{" "}
        {allocations.length} allocations
      </p>

    </div>
  );
}