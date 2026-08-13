"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Eye, Edit, Trash2, ChevronDown } from "lucide-react";

export default function HRCandidates() {
  const { candidates, deleteCandidate } = useHRSystem();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBranch, setFilterBranch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [sortBy, setSortBy] = useState("name");

  const branches = [...new Set(candidates.map(c => c.branch))];
  const statuses = ["Available", "Shortlisted", "Interview", "Allocated", "Rejected", "On Hold"];

  const filtered = useMemo(() => {
    return candidates.filter(c => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesBranch = !filterBranch || c.branch === filterBranch;
      const matchesStatus = !filterStatus || c.status === filterStatus;
      return matchesSearch && matchesBranch && matchesStatus;
    });
  }, [searchTerm, filterBranch, filterStatus]);

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "cgpa":
        return b.cgpa - a.cgpa;
      case "name":
      default:
        return a.name.localeCompare(b.name);
    }
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Candidates</h1>
        <p className="text-slate-600 mt-2">Manage candidate database</p>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, email, or skill..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Branch</label>
              <select
                value={filterBranch}
                onChange={(e) => setFilterBranch(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">All Branches</option>
                {branches.map(branch => (
                  <option key={branch} value={branch}>{branch}</option>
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
                {statuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="name">Name</option>
                <option value="cgpa">CGPA (High to Low)</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Candidates Table */}
      {sorted.length > 0 ? (
        <Card>
          <CardContent className="pt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Degree</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Branch</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">CGPA</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map(candidate => (
                  <tr key={candidate.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{candidate.name}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{candidate.email}</td>
                    <td className="py-3 px-4 text-slate-900">{candidate.degree}</td>
                    <td className="py-3 px-4 text-slate-900">{candidate.branch}</td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-900">{candidate.cgpa.toFixed(1)}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold
                        ${candidate.status === "Available" ? "bg-blue-100 text-blue-800" : ""}
                        ${candidate.status === "Allocated" ? "bg-green-100 text-green-800" : ""}
                        ${candidate.status === "Rejected" ? "bg-red-100 text-red-800" : ""}
                        ${candidate.status === "On Hold" ? "bg-yellow-100 text-yellow-800" : ""}
                        ${candidate.status === "Shortlisted" ? "bg-purple-100 text-purple-800" : ""}
                        ${candidate.status === "Interview" ? "bg-indigo-100 text-indigo-800" : ""}
                      `}>
                        {candidate.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <Link
                          href={`/hr/candidates/${candidate.id}`}
                          className="p-1 hover:bg-slate-100 rounded transition"
                          title="View candidate"
                        >
                          <Eye className="w-4 h-4 text-slate-600" />
                        </Link>
                        <button
                          onClick={() => deleteCandidate(candidate.id)}
                          className="p-1 hover:bg-red-50 rounded transition"
                          title="Delete candidate"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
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
            <p className="text-slate-600">No candidates found</p>
          </CardContent>
        </Card>
      )}

      <p className="text-sm text-slate-600">Showing {sorted.length} of {candidates.length} candidates</p>
    </div>
  );
}
