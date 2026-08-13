"use client";

import React, { useState } from "react";
import Papa from "papaparse";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Upload,
  Download,
  AlertCircle,
  CheckCircle,
  FileText,
} from "lucide-react";

interface CSVRow {
  [key: string]: string;
}

export default function CSVPage() {
  const { candidates, projects, allocations, addCandidate } = useHRSystem();
  const [importTab, setImportTab] = useState<"import" | "export">("import");
  const [csvData, setCSVData] = useState<CSVRow[]>([]);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [importSuccess, setImportSuccess] = useState(0);
  const [showPreview, setShowPreview] = useState(false);

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    Papa.parse(file, {
      complete: (results) => {
        const rows = results.data as CSVRow[];
        // Remove empty rows
        const validRows = rows.filter(row => Object.values(row).some(val => val?.trim()));
        setCSVData(validRows);
        setShowPreview(true);
        setImportErrors([]);
        setImportSuccess(0);
      },
      error: (error) => {
        setImportErrors([`Failed to parse CSV: ${error.message}`]);
        setCSVData([]);
      },
    });
  };

  const validateAndImportCSV = () => {
    const errors: string[] = [];
    let successCount = 0;

    // Expected columns
    const requiredColumns = ["name", "email", "degree", "branch", "university", "cgpa"];

    // Check headers
    if (csvData.length === 0) {
      setImportErrors(["CSV is empty"]);
      return;
    }

    const headers = Object.keys(csvData[0]).map(h => h.toLowerCase());

    for (const col of requiredColumns) {
      if (!headers.includes(col)) {
        errors.push(`Missing required column: ${col}`);
      }
    }

    if (errors.length > 0) {
      setImportErrors(errors);
      return;
    }

    // Process rows
    csvData.forEach((row, idx) => {
      try {
        const name = row.name?.trim();
        const email = row.email?.trim();
        const degree = row.degree?.trim();
        const branch = row.branch?.trim();
        const university = row.university?.trim();
        const cgpa = parseFloat(row.cgpa);

        if (!name || !email || !degree || !branch || !university) {
          throw new Error("Missing required fields");
        }

        if (isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
          throw new Error("Invalid CGPA value");
        }

        // Check if candidate already exists
        if (candidates.some(c => c.email.toLowerCase() === email.toLowerCase())) {
          throw new Error(`Candidate with email ${email} already exists`);
        }

        // Parse skills (comma-separated)
        const skills = (row.skills || "")
          .split(",")
          .map(s => s.trim())
          .filter(s => s);

        // Create candidate
        const newCandidate = {
          id: `cand-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name,
          email,
          degree,
          branch,
          university,
          graduationYear: parseInt(row.graduationYear || new Date().getFullYear().toString()),
          cgpa,
          skills,
          phone: row.phone,
          linkedin: row.linkedin,
          github: row.github,
          projects: [],
          experience: [],
          status: "Available" as const,
          createdAt: new Date().toISOString(),
        };

        addCandidate(newCandidate);
        successCount++;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        errors.push(`Row ${idx + 2}: ${message}`);
      }
    });

    setImportSuccess(successCount);
    setImportErrors(errors);
    setShowPreview(false);
    setCSVData([]);
  };

  const downloadSampleCSV = () => {
    const headers = [
      "name",
      "email",
      "phone",
      "degree",
      "branch",
      "university",
      "graduationYear",
      "cgpa",
      "skills",
      "linkedin",
      "github",
    ];

    const sampleData = [
      {
        name: "John Doe",
        email: "john@example.com",
        phone: "+91-1234567890",
        degree: "B.Tech",
        branch: "Computer Science",
        university: "IIT Delhi",
        graduationYear: 2024,
        cgpa: 8.5,
        skills: "Python, Machine Learning, TensorFlow",
        linkedin: "linkedin.com/in/johndoe",
        github: "github.com/johndoe",
      },
      {
        name: "Jane Smith",
        email: "jane@example.com",
        phone: "+91-0987654321",
        degree: "B.Tech",
        branch: "Electronics",
        university: "Delhi University",
        graduationYear: 2024,
        cgpa: 8.2,
        skills: "Java, Spring Boot, SQL",
        linkedin: "linkedin.com/in/janesmith",
        github: "github.com/janesmith",
      },
    ];

    const csv = [
      headers.join(","),
      ...sampleData.map(row => headers.map(h => JSON.stringify(row[h as keyof typeof row] || "")).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_candidates.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportCandidatesCSV = () => {
    const headers = [
      "id",
      "name",
      "email",
      "phone",
      "degree",
      "branch",
      "university",
      "graduationYear",
      "cgpa",
      "skills",
      "status",
      "createdAt",
    ];

    const csv = [
      headers.join(","),
      ...candidates.map(c =>
        headers
          .map(h => {
            const value = c[h as keyof typeof c];
            if (Array.isArray(value)) {
              return JSON.stringify(value.join("; "));
            }
            return JSON.stringify(value || "");
          })
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `candidates_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportProjectsCSV = () => {
    const headers = [
      "id",
      "projectTitle",
      "scientist",
      "description",
      "domain",
      "requiredSkills",
      "preferredSkills",
      "minimumCGPA",
      "internsRequired",
      "duration",
      "status",
    ];

    const csv = [
      headers.join(","),
      ...projects.map(p =>
        headers
          .map(h => {
            let value: any;
            if (h === "requiredSkills" || h === "preferredSkills") {
              const skills = p[h as keyof typeof p];
              value = Array.isArray(skills)
                ? skills.map((s: any) => s.name).join("; ")
                : "";
            } else {
              value = p[h as keyof typeof p];
            }
            if (Array.isArray(value)) {
              return JSON.stringify(value.join("; "));
            }
            return JSON.stringify(value || "");
          })
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `projects_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportAllocationsCSV = () => {
    const headers = [
      "id",
      "candidateName",
      "projectTitle",
      "scientist",
      "matchScore",
      "status",
      "allocationDate",
    ];

    const csv = [
      headers.join(","),
      ...allocations.map(a => {
        const candidate = candidates.find(c => c.id === a.candidateId);
        const project = projects.find(p => p.id === a.projectId);
        return [
          JSON.stringify(a.id),
          JSON.stringify(candidate?.name || ""),
          JSON.stringify(project?.projectTitle || ""),
          JSON.stringify(a.scientist),
          JSON.stringify(a.matchScore),
          JSON.stringify(a.status),
          JSON.stringify(a.allocationDate),
        ].join(",");
      }),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `allocations_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">CSV Import/Export</h1>
        <p className="text-slate-600 mt-2">
          Bulk import candidates or export system data
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setImportTab("import")}
          className={`px-4 py-3 font-medium border-b-2 transition ${
            importTab === "import"
              ? "border-purple-600 text-purple-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Import Candidates
        </button>
        <button
          onClick={() => setImportTab("export")}
          className={`px-4 py-3 font-medium border-b-2 transition ${
            importTab === "export"
              ? "border-purple-600 text-purple-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Export Data
        </button>
      </div>

      {/* Import Tab */}
      {importTab === "import" && (
        <div className="space-y-6">
          {/* Sample Download */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Getting Started
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-slate-600">
                Download a sample CSV file to see the required format:
              </p>
              <button
                onClick={downloadSampleCSV}
                className="px-4 py-2 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 transition font-medium"
              >
                Download Sample CSV
              </button>
            </CardContent>
          </Card>

          {/* Upload Area */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Upload CSV File</CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <label className="block">
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center cursor-pointer hover:border-slate-400 transition">
                    <Upload className="w-12 h-12 mx-auto mb-3 text-slate-400" />
                    <p className="text-lg font-medium text-slate-900">
                      Choose a CSV file
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      or drag and drop it here
                    </p>
                    <input
                      type="file"
                      onChange={handleCSVUpload}
                      accept=".csv"
                      className="hidden"
                    />
                  </div>
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          {showPreview && csvData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Preview ({csvData.length} rows)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200">
                        {Object.keys(csvData[0]).map(header => (
                          <th
                            key={header}
                            className="text-left py-3 px-4 font-semibold text-slate-700"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {csvData.slice(0, 5).map((row, idx) => (
                        <tr
                          key={idx}
                          className="border-b border-slate-100 hover:bg-slate-50"
                        >
                          {Object.values(row).map((val, vidx) => (
                            <td key={vidx} className="py-3 px-4 text-slate-600">
                              {val}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {csvData.length > 5 && (
                  <p className="text-sm text-slate-600">
                    ... and {csvData.length - 5} more rows
                  </p>
                )}
                <button
                  onClick={validateAndImportCSV}
                  className="w-full py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium"
                >
                  Import {csvData.length} Candidates
                </button>
              </CardContent>
            </Card>
          )}

          {/* Import Results */}
          {importSuccess > 0 && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-semibold text-green-900">
                      Successfully imported {importSuccess} candidate
                      {importSuccess !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Import Errors */}
          {importErrors.length > 0 && (
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="text-lg text-red-900 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Import Errors ({importErrors.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {importErrors.slice(0, 10).map((error, idx) => (
                    <li
                      key={idx}
                      className="text-sm text-red-800 flex items-start gap-2"
                    >
                      <span>•</span>
                      <span>{error}</span>
                    </li>
                  ))}
                </ul>
                {importErrors.length > 10 && (
                  <p className="text-sm text-red-600 mt-3">
                    ... and {importErrors.length - 10} more errors
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Export Tab */}
      {importTab === "export" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Export Candidates</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 mb-4">
                Export all candidates to CSV format ({candidates.length} candidates)
              </p>
              <button
                onClick={exportCandidatesCSV}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
              >
                <Download className="w-4 h-4" />
                Export Candidates
              </button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Export Projects</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 mb-4">
                Export all projects to CSV format ({projects.length} projects)
              </p>
              <button
                onClick={exportProjectsCSV}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
              >
                <Download className="w-4 h-4" />
                Export Projects
              </button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Export Allocations</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 mb-4">
                Export all allocations to CSV format ({allocations.length} allocations)
              </p>
              <button
                onClick={exportAllocationsCSV}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
              >
                <Download className="w-4 h-4" />
                Export Allocations
              </button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
