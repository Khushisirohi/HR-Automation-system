export type CandidateStatus = "Available" | "Shortlisted" | "Interview" | "Allocated" | "Rejected" | "On Hold";

export type ProjectStatus = "Draft" | "Open" | "Partially Allocated" | "Fully Allocated" | "Closed";

export interface SkillRequirement {
  name: string;
  importance: "Required" | "Preferred";
}

export interface ProjectExperience {
  title: string;
  description: string;
  technologies: string[];
  duration?: string;
}

export interface Experience {
  title: string;
  company?: string;
  duration?: string;
  description?: string;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  degree: string;
  branch: string;
  university: string;
  graduationYear: number;
  cgpa: number;
  skills: string[];
  projects: ProjectExperience[];
  experience: Experience[];
  research?: string[];
  certifications?: string[];
  coursework?: string[];
  resumeFileName?: string;
  status: CandidateStatus;
  createdAt: string;
}

export interface ProjectRequirement {
  id: string;
  projectTitle: string;
  scientist: string;
  description: string;
  domain: string;
  requiredSkills: SkillRequirement[];
  preferredSkills: SkillRequirement[];
  minimumCGPA: number;
  degree?: string;
  branch?: string;
  graduationYear?: number;
  keywords: string[];
  internsRequired: number;
  duration: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MatchResult {
  candidateId: string;
  projectId: string;
  totalScore: number;
  skillScore: number;
  academicScore: number;
  projectRelevanceScore: number;
  experienceScore: number;
  matchedRequiredSkills: string[];
  matchedPreferredSkills: string[];
  missingSkills: string[];
  strengths: string[];
  warnings: string[];
  classification: "Excellent Match" | "Strong Match" | "Good Match" | "Moderate Match" | "Low Match";
}

export interface Allocation {
  id: string;
  candidateId: string;
  candidate?: Candidate;
  projectId: string;
  project?: ProjectRequirement;
  scientist: string;
  matchScore: number;
  allocationDate: string;
  status: "Active" | "Removed";
}

export interface Scientist {
  id: string;
  name: string;
  email: string;
  department?: string;
  phone?: string;
}

export interface HRSystemState {
  candidates: Candidate[];
  projects: ProjectRequirement[];
  allocations: Allocation[];
  scientists: Scientist[];
  role: "Scientist" | "HR";
  currentScientist?: Scientist;
}
