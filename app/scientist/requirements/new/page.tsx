"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useHRSystem } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProjectRequirement, SkillRequirement } from "@/types/index";
import { generateId } from "@/lib/utils";
import { X, Plus } from "lucide-react";

export default function NewRequirement() {
  const router = useRouter();
  const { addProject, currentScientist } = useHRSystem();
  
  const [formData, setFormData] = useState({
    projectTitle: "",
    description: "",
    domain: "",
    duration: "6 months",
    internsRequired: 1,
    minimumCGPA: 7.0,
    degree: "B.Tech",
    branch: "",
    requiredSkills: [{ name: "", importance: "Required" as const }],
    preferredSkills: [{ name: "", importance: "Preferred" as const }],
    keywords: [""],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.projectTitle.trim()) {
      newErrors.projectTitle = "Project title is required";
    }
    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }
    if (formData.requiredSkills.filter(s => s.name.trim()).length === 0) {
      newErrors.requiredSkills = "At least one required skill is needed";
    }
    if (formData.internsRequired < 1) {
      newErrors.internsRequired = "At least 1 intern is required";
    }
    if (formData.minimumCGPA < 0 || formData.minimumCGPA > 10) {
      newErrors.minimumCGPA = "CGPA must be between 0 and 10";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent, status: "Draft" | "Open") => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const project: ProjectRequirement = {
      id: generateId("proj"),
      projectTitle: formData.projectTitle,
      scientist: currentScientist?.name || "Unknown",
      description: formData.description,
      domain: formData.domain,
      requiredSkills: formData.requiredSkills.filter(s => s.name.trim()),
      preferredSkills: formData.preferredSkills.filter(s => s.name.trim()),
      minimumCGPA: formData.minimumCGPA,
      degree: formData.degree,
      branch: formData.branch,
      keywords: formData.keywords.filter(k => k.trim()),
      internsRequired: formData.internsRequired,
      duration: formData.duration,
      status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addProject(project);
    router.push("/scientist/requirements");
  };

  const addSkillInput = (type: "required" | "preferred") => {
    if (type === "required") {
      setFormData({
        ...formData,
        requiredSkills: [...formData.requiredSkills, { name: "", importance: "Required" }],
      });
    } else {
      setFormData({
        ...formData,
        preferredSkills: [...formData.preferredSkills, { name: "", importance: "Preferred" }],
      });
    }
  };

  const removeSkillInput = (type: "required" | "preferred", index: number) => {
    if (type === "required") {
      setFormData({
        ...formData,
        requiredSkills: formData.requiredSkills.filter((_, i) => i !== index),
      });
    } else {
      setFormData({
        ...formData,
        preferredSkills: formData.preferredSkills.filter((_, i) => i !== index),
      });
    }
  };

  const updateSkillInput = (
    type: "required" | "preferred",
    index: number,
    value: string
  ) => {
    if (type === "required") {
      const updated = [...formData.requiredSkills];
      updated[index].name = value;
      setFormData({ ...formData, requiredSkills: updated });
    } else {
      const updated = [...formData.preferredSkills];
      updated[index].name = value;
      setFormData({ ...formData, preferredSkills: updated });
    }
  };

  const addKeywordInput = () => {
    setFormData({
      ...formData,
      keywords: [...formData.keywords, ""],
    });
  };

  const removeKeywordInput = (index: number) => {
    setFormData({
      ...formData,
      keywords: formData.keywords.filter((_, i) => i !== index),
    });
  };

  const updateKeywordInput = (index: number, value: string) => {
    const updated = [...formData.keywords];
    updated[index] = value;
    setFormData({ ...formData, keywords: updated });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Create New Requirement</h1>
        <p className="text-slate-600 mt-2">Define your intern requirements</p>
      </div>

      <form onSubmit={(e) => handleSubmit(e, "Open")} className="space-y-6">
        {/* Project Information */}
        <Card>
          <CardHeader>
            <CardTitle>Project Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Project Title *</label>
              <input
                type="text"
                value={formData.projectTitle}
                onChange={(e) => setFormData({ ...formData, projectTitle: e.target.value })}
                placeholder="e.g., Drone Detection using Computer Vision"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {errors.projectTitle && (
                <p className="text-red-600 text-sm mt-1">{errors.projectTitle}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Description *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your project in detail..."
                rows={4}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {errors.description && (
                <p className="text-red-600 text-sm mt-1">{errors.description}</p>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Domain</label>
                <input
                  type="text"
                  value={formData.domain}
                  onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                  placeholder="e.g., Computer Vision"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Duration</label>
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  placeholder="e.g., 6 months"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Number of Interns Required *</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={formData.internsRequired}
                  onChange={(e) => setFormData({ ...formData, internsRequired: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.internsRequired && (
                  <p className="text-red-600 text-sm mt-1">{errors.internsRequired}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Minimum CGPA</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="0.1"
                  value={formData.minimumCGPA}
                  onChange={(e) => setFormData({ ...formData, minimumCGPA: parseFloat(e.target.value) })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.minimumCGPA && (
                  <p className="text-red-600 text-sm mt-1">{errors.minimumCGPA}</p>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Degree</label>
                <input
                  type="text"
                  value={formData.degree}
                  onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                  placeholder="e.g., B.Tech"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Branch</label>
                <input
                  type="text"
                  value={formData.branch}
                  onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                  placeholder="e.g., Computer Science"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Required Skills */}
        <Card>
          <CardHeader>
            <CardTitle>Required Skills *</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {formData.requiredSkills.map((skill, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={skill.name}
                  onChange={(e) => updateSkillInput("required", index, e.target.value)}
                  placeholder="e.g., Python"
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => removeSkillInput("required", index)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addSkillInput("required")}
              className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              Add Required Skill
            </button>
            {errors.requiredSkills && (
              <p className="text-red-600 text-sm">{errors.requiredSkills}</p>
            )}
          </CardContent>
        </Card>

        {/* Preferred Skills */}
        <Card>
          <CardHeader>
            <CardTitle>Preferred Skills</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {formData.preferredSkills.map((skill, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={skill.name}
                  onChange={(e) => updateSkillInput("preferred", index, e.target.value)}
                  placeholder="e.g., PyTorch"
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => removeSkillInput("preferred", index)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addSkillInput("preferred")}
              className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              Add Preferred Skill
            </button>
          </CardContent>
        </Card>

        {/* Keywords */}
        <Card>
          <CardHeader>
            <CardTitle>Project Keywords</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {formData.keywords.map((keyword, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => updateKeywordInput(index, e.target.value)}
                  placeholder="e.g., Drone Detection"
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => removeKeywordInput(index)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addKeywordInput}
              className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              Add Keyword
            </button>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex gap-4 justify-end">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Save & Publish
          </button>
        </div>
      </form>
    </div>
  );
}
