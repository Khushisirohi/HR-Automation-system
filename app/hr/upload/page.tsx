"use client";

import React, { useState } from "react";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, FileText, AlertCircle, CheckCircle, Loader } from "lucide-react";

// Simple resume parser - extracts basic info
const parseResumeText = (text: string, fileName: string) => {
  // Extract email
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  const email = emailMatch ? emailMatch[0] : "";

  // Extract phone
  const phoneMatch = text.match(/\+?[\d\s\-\(\)]{10,}/);
  const phone = phoneMatch ? phoneMatch[0].trim() : "";

  // Extract name from the beginning (usually first line or paragraph)
  const lines = text.split("\n");
  const name = lines[0]?.trim() || "Unknown";

  // Extract skills (common skill keywords)
  const skillKeywords = [
    "Python", "JavaScript", "TypeScript", "Java", "C++", "C#", "Go", "Rust",
    "React", "Angular", "Vue", "Node.js", "Express", "Django", "Flask",
    "SQL", "MongoDB", "PostgreSQL", "MySQL", "Redis",
    "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes",
    "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch",
    "HTML", "CSS", "REST API", "GraphQL", "Git"
  ];

  const foundSkills: string[] = [];
  skillKeywords.forEach(skill => {
    if (new RegExp(`\\b${skill}\\b`, "i").test(text)) {
      foundSkills.push(skill);
    }
  });

  // Extract education
  const degreeMatch = text.match(/(B\.?Tech|B\.?E\.?|B\.?S\.?|M\.?Tech|M\.?E\.?|M\.?S\.?)/i);
  const degree = degreeMatch ? degreeMatch[0] : "Unknown";

  // Common branches
  const branchKeywords = [
    "Computer Science", "Information Technology", "Electronics",
    "Mechanical", "Electrical", "Civil", "Chemical", "Biomedical"
  ];

  let branch = "Other";
  branchKeywords.forEach(b => {
    if (new RegExp(`\\b${b}\\b`, "i").test(text)) {
      branch = b;
    }
  });

  return {
    name,
    email,
    phone,
    degree,
    branch,
    skills: [...new Set(foundSkills)],
  };
};

export default function ResumeUploadPage() {
  const { addCandidate, candidates } = useHRSystem();
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<
    Array<{
      name: string;
      status: "parsing" | "success" | "error";
      data?: any;
      error?: string;
    }>
  >([]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files) {
      handleFiles(files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files) {
      handleFiles(files);
    }
  };

  const handleFiles = async (files: FileList) => {
    setUploading(true);
    const newFiles: typeof uploadedFiles = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileEntry = {
        name: file.name,
        status: "parsing" as const,
        data: undefined,
        error: undefined,
      };

      try {
        let text = "";

        if (file.type === "text/plain" || file.name.endsWith(".txt")) {
          // Text file
          text = await file.text();
        } else if (
          file.type === "application/pdf" ||
          file.name.endsWith(".pdf")
        ) {
          // PDF file - only supported if using a server endpoint
          // For now, show a message to upload as TXT instead
          throw new Error(
            "PDF parsing requires additional setup. Please convert PDF to TXT and upload, or upload DOCX format."
          );
        } else if (
          file.type ===
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
          file.name.endsWith(".docx")
        ) {
          // DOCX file - use mammoth (client-side)
          const arrayBuffer = await file.arrayBuffer();
          try {
            // Dynamically import mammoth only on client
            const { extractRawText } = await import("mammoth");
            const result = await extractRawText({ arrayBuffer });
            text = result.value;
          } catch (e) {
            throw new Error("Failed to parse DOCX file. Make sure it's a valid Word document.");
          }
        } else {
          throw new Error(
            "Unsupported file format. Please upload DOCX or TXT files."
          );
        }

        // Parse resume text
        const parsedData = parseResumeText(text, file.name);

        // Check if candidate already exists
        const existingCandidate = candidates.find(
          c => c.email.toLowerCase() === parsedData.email.toLowerCase()
        );
        if (existingCandidate && parsedData.email) {
          throw new Error(`Candidate with email ${parsedData.email} already exists.`);
        }

        newFiles.push({
          ...fileEntry,
          status: "success",
          data: parsedData,
        });
      } catch (error) {
        newFiles.push({
          ...fileEntry,
          status: "error",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    setUploadedFiles(prev => [...prev, ...newFiles]);
    setUploading(false);
  };

  const handleAddCandidate = (fileData: any) => {
    const newCandidate = {
      id: `cand-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: fileData.name || "Unknown",
      email: fileData.email || `candidate-${Date.now()}@example.com`,
      phone: fileData.phone,
      degree: fileData.degree || "Unknown",
      branch: fileData.branch || "Unknown",
      university: "Not Specified",
      graduationYear: new Date().getFullYear() + 1,
      cgpa: 7.5,
      skills: fileData.skills || [],
      projects: [],
      experience: [],
      status: "Available" as const,
      createdAt: new Date().toISOString(),
    };

    addCandidate(newCandidate);
    setUploadedFiles(prev =>
      prev.filter(f => f.name !== fileData.name)
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Resume Upload</h1>
        <p className="text-slate-600 mt-2">
          Upload and parse resumes to add candidates
        </p>
      </div>

      {/* Upload Area */}
      <Card>
        <CardContent className="pt-6">
          <form
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <label
              htmlFor="file-upload"
              className={`block p-8 border-2 border-dashed rounded-lg text-center cursor-pointer transition ${
                dragActive
                  ? "border-purple-500 bg-purple-50"
                  : "border-slate-300 hover:border-slate-400"
              }`}
            >
              <Upload
                className={`w-12 h-12 mx-auto mb-3 ${
                  dragActive ? "text-purple-600" : "text-slate-400"
                }`}
              />
              <p className="text-lg font-medium text-slate-900">
                Drag and drop resumes here
              </p>
              <p className="text-sm text-slate-600 mt-1">
                or click to select files (DOCX or TXT)
              </p>
              <input
                id="file-upload"
                type="file"
                multiple
                onChange={handleChange}
                accept=".docx,.txt"
                className="hidden"
                disabled={uploading}
              />
            </label>
          </form>
        </CardContent>
      </Card>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Uploaded Resumes ({uploadedFiles.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {uploadedFiles.map((file, idx) => (
              <div
                key={idx}
                className={`p-4 border rounded-lg ${
                  file.status === "success"
                    ? "border-green-200 bg-green-50"
                    : file.status === "error"
                    ? "border-red-200 bg-red-50"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-start gap-3">
                    {file.status === "parsing" && (
                      <Loader className="w-5 h-5 text-slate-600 animate-spin mt-0.5" />
                    )}
                    {file.status === "success" && (
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                    )}
                    {file.status === "error" && (
                      <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                    )}
                    <div>
                      <p className="font-medium text-slate-900">{file.name}</p>
                      {file.status === "error" && (
                        <p className="text-sm text-red-600 mt-1">{file.error}</p>
                      )}
                    </div>
                  </div>
                </div>

                {file.status === "success" && file.data && (
                  <div className="space-y-3">
                    {/* Parsed Data Preview */}
                    <div className="grid md:grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-600 font-semibold">Name</p>
                        <p className="text-slate-900">{file.data.name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-600 font-semibold">Email</p>
                        <p className="text-slate-900">{file.data.email || "Not found"}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-600 font-semibold">Degree</p>
                        <p className="text-slate-900">{file.data.degree}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-600 font-semibold">Branch</p>
                        <p className="text-slate-900">{file.data.branch}</p>
                      </div>
                    </div>

                    {file.data.skills.length > 0 && (
                      <div>
                        <p className="text-xs text-slate-600 font-semibold mb-2">
                          Detected Skills
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {file.data.skills.map((skill: string, idx: number) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <button
                      onClick={() => handleAddCandidate(file.data)}
                      className="w-full py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium mt-3"
                    >
                      Add Candidate
                    </button>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Information Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-600">
          <p>
            ✓ Upload PDF, DOCX, or TXT resume files
          </p>
          <p>
            ✓ The system automatically extracts name, email, degree, branch, and skills
          </p>
          <p>
            ✓ Review the extracted information and add the candidate to the database
          </p>
          <p>
            ✓ You can edit candidate details after adding them
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
            <p className="text-blue-900 text-xs">
              <strong>Note:</strong> Basic information is automatically extracted. You can manually edit candidate profiles to add more details like projects, experience, and certifications.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
