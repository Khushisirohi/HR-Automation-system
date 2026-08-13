"use client";

import React, { useState, useMemo } from "react";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Trash2, CheckCircle, AlertCircle } from "lucide-react";

export default function AllocationsPage() {
  const { allocations, candidates, projects, removeAllocation } = useHRSystem();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const statuses = ["Active", "Removed"];

  const filtered = useMemo(() => {
    return allocations.filter(a => {
      const candidate = candidates.find(c => c.id === a.candidateId);
      const project = projects.find(p => p.id === a.projectId);
      const searchText = `${candidate?.name || ""} ${project?.projectTitle || ""} ${a.scientist || ""}`.toLowerCase();
      
      const matchesSearch = searchText.includes(searchTerm.toLowerCase());
      const matchesStatus = !filterStatus || a.status === filterStatus;
      
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, filterStatus, allocations, candidates, projects]);

  const getCandidateName = (candidateId: string) => {
    return candidates.find(c => c.id === candidateId)?.name || "Unknown";
  };

  const getProjectTitle = (projectId: string) => {
    return projects.find(p => p.id === projectId)?.projectTitle || "Unknown";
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

  const handleDeleteAllocation = (allocationId: string) => {
    removeAllocation(allocationId);
    setShowDeleteConfirm(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Allocations</h1>
        <p className="text-slate-600 mt-2">Manage candidate allocations to projects</p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by candidate, project, or scientist..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">All Status</option>
                {statuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Total Allocations</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">{allocations.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Active Allocations</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {allocations.filter(a => a.status === "Active").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-slate-600">Removed Allocations</p>
            <p className="text-3xl font-bold text-red-600 mt-2">
              {allocations.filter(a => a.status === "Removed").length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-red-600">Remove Allocation?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-600">
                Are you sure you want to remove this allocation? The candidate will be marked as available.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteAllocation(showDeleteConfirm)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                  Remove
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Allocations Table */}
      {filtered.length > 0 ? (
        <Card>
          <CardContent className="pt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Candidate</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Project</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Scientist</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Match Score</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(allocation => (
                  <tr key={allocation.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{getCandidateName(allocation.candidateId)}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-700">{getProjectTitle(allocation.projectId)}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{allocation.scientist}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-6 bg-slate-200 rounded overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-purple-600"
                            style={{ width: `${allocation.matchScore}%` }}
                          />
                        </div>
                        <span className="font-semibold text-slate-900">{allocation.matchScore}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(allocation.status)}`}>
                        {allocation.status === "Active" ? (
                          <CheckCircle className="w-3 h-3" />
                        ) : (
                          <AlertCircle className="w-3 h-3" />
                        )}
                        {allocation.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {new Date(allocation.allocationDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => setShowDeleteConfirm(allocation.id)}
                        className="p-1 hover:bg-red-50 rounded transition"
                        title="Remove allocation"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600">No allocations found</p>
          </CardContent>
        </Card>
      )}

      <p className="text-sm text-slate-600">Showing {filtered.length} of {allocations.length} allocations</p>
    </div>
  );
}
