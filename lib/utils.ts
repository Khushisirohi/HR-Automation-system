import { Candidate, ProjectRequirement, Allocation } from "@/types/index";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function truncate(text: string, length: number): string {
  return text.length > length ? text.substring(0, length) + "..." : text;
}

export function highlightMatch(text: string, matchText: string): string {
  if (!matchText) return text;
  const regex = new RegExp(`(${matchText})`, "gi");
  return text.replace(regex, "**$1**");
}

export function getMatchClassification(score: number): {
  label: string;
  color: string;
  bgColor: string;
  textColor: string;
} {
  if (score >= 90) {
    return {
      label: "Excellent Match",
      color: "#059669",
      bgColor: "bg-green-100",
      textColor: "text-green-800",
    };
  } else if (score >= 80) {
    return {
      label: "Strong Match",
      color: "#2563eb",
      bgColor: "bg-blue-100",
      textColor: "text-blue-800",
    };
  } else if (score >= 70) {
    return {
      label: "Good Match",
      color: "#7c3aed",
      bgColor: "bg-purple-100",
      textColor: "text-purple-800",
    };
  } else if (score >= 60) {
    return {
      label: "Moderate Match",
      color: "#f59e0b",
      bgColor: "bg-yellow-100",
      textColor: "text-yellow-800",
    };
  } else {
    return {
      label: "Low Match",
      color: "#ef4444",
      bgColor: "bg-red-100",
      textColor: "text-red-800",
    };
  }
}

export function getProjectStatus(
  project: ProjectRequirement,
  allocations: Allocation[]
): "Draft" | "Open" | "Partially Allocated" | "Fully Allocated" | "Closed" {
  if (project.status === "Draft" || project.status === "Closed") {
    return project.status;
  }

  const activeAllocations = allocations.filter(
    a => a.projectId === project.id && a.status === "Active"
  ).length;

  if (activeAllocations === 0) {
    return "Open";
  } else if (activeAllocations >= project.internsRequired) {
    return "Fully Allocated";
  } else {
    return "Partially Allocated";
  }
}

export function calculateProjectStats(
  projects: ProjectRequirement[],
  allocations: Allocation[]
): {
  activeProjects: number;
  totalIntsRequested: number;
  totalAllocated: number;
  averageMatchScore: number;
} {
  const activeProjects = projects.filter(p => p.status !== "Closed").length;
  const totalIntsRequested = projects.reduce((sum, p) => sum + p.internsRequired, 0);
  const totalAllocated = allocations.filter(a => a.status === "Active").length;
  const averageMatchScore =
    allocations.length > 0
      ? Math.round(
          allocations.reduce((sum, a) => sum + a.matchScore, 0) / allocations.length
        )
      : 0;

  return {
    activeProjects,
    totalIntsRequested,
    totalAllocated,
    averageMatchScore,
  };
}

export function getCandidateStats(candidates: Candidate[]): {
  total: number;
  available: number;
  allocated: number;
  rejected: number;
} {
  return {
    total: candidates.length,
    available: candidates.filter(c => c.status === "Available").length,
    allocated: candidates.filter(c => c.status === "Allocated").length,
    rejected: candidates.filter(c => c.status === "Rejected").length,
  };
}

export function getMostRequestedSkills(projects: ProjectRequirement[], limit: number = 10) {
  const skillCount: Record<string, number> = {};

  projects.forEach(project => {
    project.requiredSkills.forEach(skill => {
      skillCount[skill.name] = (skillCount[skill.name] || 0) + 2; // Weight required skills more
    });
    project.preferredSkills.forEach(skill => {
      skillCount[skill.name] = (skillCount[skill.name] || 0) + 1;
    });
  });

  return Object.entries(skillCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([skill, count]) => ({ skill, count }));
}

export function getMostCommonSkills(candidates: Candidate[], limit: number = 10) {
  const skillCount: Record<string, number> = {};

  candidates.forEach(candidate => {
    candidate.skills.forEach(skill => {
      skillCount[skill] = (skillCount[skill] || 0) + 1;
    });
  });

  return Object.entries(skillCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([skill, count]) => ({ skill, count }));
}
