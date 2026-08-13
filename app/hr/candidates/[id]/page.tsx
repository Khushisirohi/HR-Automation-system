"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Edit2, Trash2, Mail, Phone, MapPin, Globe, Github, Award, FileText, Code, Building2, Calendar } from "lucide-react";

export default function CandidateDetail() {
  const params = useParams();
  const router = useRouter();
  const { candidates, deleteCandidate } = useHRSystem();
  const candidateId = params.id as string;
  const candidate = candidates.find(c => c.id === candidateId);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!candidate) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600">Candidate not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleDelete = () => {
    deleteCandidate(candidate.id);
    router.push("/hr/candidates");
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "Available":
        return "bg-blue-100 text-blue-800";
      case "Allocated":
        return "bg-green-100 text-green-800";
      case "Rejected":
        return "bg-red-100 text-red-800";
      case "On Hold":
        return "bg-yellow-100 text-yellow-800";
      case "Shortlisted":
        return "bg-purple-100 text-purple-800";
      case "Interview":
        return "bg-indigo-100 text-indigo-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{candidate.name}</h1>
            <p className="text-slate-600 mt-1">{candidate.degree} in {candidate.branch}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 hover:bg-red-50 rounded-lg transition"
            title="Delete candidate"
          >
            <Trash2 className="w-5 h-5 text-red-600" />
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-red-600">Delete Candidate?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-600">
                Are you sure you want to delete {candidate.name}? This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                  Delete
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Status and Key Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <div>
              <p className="text-xs text-slate-600 font-semibold uppercase">Status</p>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mt-2 ${getStatusBadgeColor(candidate.status)}`}>
                {candidate.status}
              </span>
            </div>
            <div>
              <p className="text-xs text-slate-600 font-semibold uppercase">CGPA</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{candidate.cgpa.toFixed(1)}/10</p>
            </div>
            <div>
              <p className="text-xs text-slate-600 font-semibold uppercase">Graduation Year</p>
              <p className="text-lg font-bold text-slate-900 mt-1">{candidate.graduationYear}</p>
            </div>
            <div>
              <p className="text-xs text-slate-600 font-semibold uppercase">University</p>
              <p className="text-sm text-slate-700 mt-1">{candidate.university}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3 text-slate-700">
            <Mail className="w-5 h-5 text-slate-400" />
            <a href={`mailto:${candidate.email}`} className="hover:text-purple-600 transition">
              {candidate.email}
            </a>
          </div>
          {candidate.phone && (
            <div className="flex items-center gap-3 text-slate-700">
              <Phone className="w-5 h-5 text-slate-400" />
              <a href={`tel:${candidate.phone}`} className="hover:text-purple-600 transition">
                {candidate.phone}
              </a>
            </div>
          )}
          {candidate.linkedin && (
            <div className="flex items-center gap-3 text-slate-700">
              <Globe className="w-5 h-5 text-slate-400" />
              <a href={`https://${candidate.linkedin}`} target="_blank" rel="noopener noreferrer" className="hover:text-purple-600 transition">
                {candidate.linkedin}
              </a>
            </div>
          )}
          {candidate.github && (
            <div className="flex items-center gap-3 text-slate-700">
              <Github className="w-5 h-5 text-slate-400" />
              <a href={`https://${candidate.github}`} target="_blank" rel="noopener noreferrer" className="hover:text-purple-600 transition">
                {candidate.github}
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Skills */}
      {candidate.skills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Code className="w-5 h-5" />
              Skills
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {candidate.skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Projects */}
      {candidate.projects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Projects
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {candidate.projects.map((project, idx) => (
              <div key={idx} className="pb-4 border-b border-slate-200 last:border-b-0 last:pb-0">
                <h3 className="font-semibold text-slate-900">{project.title}</h3>
                <p className="text-sm text-slate-600 mt-1">{project.description}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {project.technologies.map((tech, techIdx) => (
                    <span
                      key={techIdx}
                      className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                {project.duration && (
                  <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {project.duration}
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Experience */}
      {candidate.experience.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="w-5 h-5" />
              Experience
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {candidate.experience.map((exp, idx) => (
              <div key={idx} className="pb-4 border-b border-slate-200 last:border-b-0 last:pb-0">
                <h3 className="font-semibold text-slate-900">{exp.title}</h3>
                {exp.company && (
                  <p className="text-sm text-slate-600">{exp.company}</p>
                )}
                {exp.duration && (
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {exp.duration}
                  </p>
                )}
                {exp.description && (
                  <p className="text-sm text-slate-600 mt-2">{exp.description}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Research */}
      {candidate.research && candidate.research.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Research & Publications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {candidate.research.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-purple-600 mt-1">•</span>
                  <span className="text-slate-700">{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Certifications */}
      {candidate.certifications && candidate.certifications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="w-5 h-5" />
              Certifications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {candidate.certifications.map((cert, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-purple-600 mt-1">•</span>
                  <span className="text-slate-700">{cert}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Coursework */}
      {candidate.coursework && candidate.coursework.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Relevant Coursework</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {candidate.coursework.map((course, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-slate-100 text-slate-800 rounded text-sm"
                >
                  {course}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Back Button */}
      <div className="flex gap-3">
        <Link
          href="/hr/candidates"
          className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition text-slate-700 font-medium"
        >
          Back to Candidates
        </Link>
      </div>
    </div>
  );
}
