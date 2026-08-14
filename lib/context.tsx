"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import {
  Candidate,
  ProjectRequirement,
  Allocation,
  Scientist,
  HRSystemState,
} from "@/types/index";
import { storageService } from "@/lib/storage";
import { demoCandidates } from "@/data/demoCandidates";
import { demoProjects } from "@/data/demoProjects";
import { demoScientists } from "@/data/demoScientists";

interface HRSystemContextType {
  // State
  candidates: Candidate[];
  projects: ProjectRequirement[];
  allocations: Allocation[];
  scientists: Scientist[];
  role: "Scientist" | "HR";
  currentScientist: Scientist | null;
  
  // Candidate operations
  addCandidate: (candidate: Candidate) => void;
  updateCandidate: (candidate: Candidate) => void;
  deleteCandidate: (candidateId: string) => void;
  getCandidateById: (id: string) => Candidate | undefined;
  
  // Project operations
  addProject: (project: ProjectRequirement) => void;
  updateProject: (project: ProjectRequirement) => void;
  deleteProject: (projectId: string) => void;
  getProjectById: (id: string) => ProjectRequirement | undefined;
  getProjectsByScientist: (scientist: string) => ProjectRequirement[];
  
  // Allocation operations
  addAllocation: (allocation: Allocation) => void;
  removeAllocation: (allocationId: string) => void;
  getAllocationsByProject: (projectId: string) => Allocation[];
  getAllocationsByCandidate: (candidateId: string) => Allocation[];
  isCandidateAllocated: (candidateId: string) => boolean;
  
  // Role and Session
  setRole: (role: "Scientist" | "HR") => void;
  setCurrentScientist: (scientist: Scientist) => void;
  
  // Utilities
  resetToDemo: () => void;
  loadState: () => void;
}

const HRSystemContext = createContext<HRSystemContextType | undefined>(undefined);

export function HRSystemProvider({ children }: { children: ReactNode }) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [projects, setProjects] = useState<ProjectRequirement[]>([]);
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [scientists, setScientists] = useState<Scientist[]>([]);
  const [role, setRoleState] = useState<"Scientist" | "HR">("HR");
  const [currentScientist, setCurrentScientistState] = useState<Scientist | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize on mount
  useEffect(() => {
    loadState();
    setIsInitialized(true);
  }, []);

  // Persist state changes
  useEffect(() => {
    if (isInitialized) {
      storageService.saveCandidates(candidates);
    }
  }, [candidates, isInitialized]);

  useEffect(() => {
    if (isInitialized) {
      storageService.saveProjects(projects);
    }
  }, [projects, isInitialized]);

  useEffect(() => {
    if (isInitialized) {
      storageService.saveAllocations(allocations);
    }
  }, [allocations, isInitialized]);

  useEffect(() => {
    if (isInitialized) {
      storageService.setCurrentRole(role);
    }
  }, [role, isInitialized]);

  useEffect(() => {
    if (isInitialized && currentScientist) {
      storageService.setCurrentScientist(currentScientist);
    }
  }, [currentScientist, isInitialized]);

  const loadState = () => {
    const isInit = storageService.isInitialized();
    
    if (!isInit) {
      // First time - load demo data
      const allCandidates = demoCandidates;
      const allProjects = demoProjects;
      const allScientists = demoScientists;

      setCandidates(allCandidates);
      setProjects(allProjects);
      setScientists(allScientists);
      setCurrentScientistState(allScientists[0]);

      storageService.saveCandidates(allCandidates);
      storageService.saveProjects(allProjects);
      storageService.saveScientists(allScientists);
      storageService.setCurrentScientist(allScientists[0]);
      storageService.setInitialized();
    } else {
      // Load from storage
      setCandidates(storageService.getCandidates());
      setProjects(storageService.getProjects());
      setAllocations(storageService.getAllocations());
      setScientists(storageService.getScientists());
      setRoleState(storageService.getCurrentRole());
      const scientist = storageService.getCurrentScientist();
      if (scientist) {
        setCurrentScientistState(scientist);
      }
    }
  };

  // Candidate operations
  const addCandidate = (candidate: Candidate) => {
    setCandidates([...candidates, candidate]);
  };

  const updateCandidate = (candidate: Candidate) => {
    setCandidates(candidates.map(c => c.id === candidate.id ? candidate : c));
  };

  const deleteCandidate = (candidateId: string) => {
    setCandidates(candidates.filter(c => c.id !== candidateId));
  };

  const getCandidateById = (id: string): Candidate | undefined => {
    return candidates.find(c => c.id === id);
  };

  // Project operations
  const addProject = (project: ProjectRequirement) => {
    setProjects([...projects, project]);
  };

  const updateProject = (project: ProjectRequirement) => {
    setProjects(projects.map(p => p.id === project.id ? project : p));
  };

  const deleteProject = (projectId: string) => {
    setProjects(projects.filter(p => p.id !== projectId));
  };

  const getProjectById = (id: string): ProjectRequirement | undefined => {
    return projects.find(p => p.id === id);
  };

  const getProjectsByScientist = (scientist: string): ProjectRequirement[] => {
    return projects.filter(p => p.scientist === scientist);
  };

  // Allocation operations
  const addAllocation = (allocation: Allocation) => {
  // Prevent duplicate active allocation
  const alreadyAllocated = allocations.some(
    (a) =>
      a.candidateId === allocation.candidateId &&
      a.status === "Active"
  );

  if (alreadyAllocated) {
    alert("This candidate is already allocated to an active project.");
    return;
  }

  // Find the project
  const project = projects.find(
    (p) => p.id === allocation.projectId
  );

  if (!project) {
    alert("Project not found.");
    return;
  }

  // Check project allocation capacity
  const activeProjectAllocations = allocations.filter(
    (a) =>
      a.projectId === allocation.projectId &&
      a.status === "Active"
  );

  if (
    activeProjectAllocations.length >= project.internsRequired
  ) {
    alert(
      `This project already has the maximum number of interns (${project.internsRequired}).`
    );
    return;
  }

  // Add allocation
  setAllocations((prev) => [...prev, allocation]);

  // Update candidate status
  setCandidates((prev) =>
    prev.map((candidate) =>
      candidate.id === allocation.candidateId
        ? { ...candidate, status: "Allocated" }
        : candidate
    )
  );
};

  const removeAllocation = (allocationId: string) => {
  const allocation = allocations.find(
    (a) => a.id === allocationId
  );

  if (!allocation) {
    return;
  }

  // Mark allocation as removed
  setAllocations((prev) =>
    prev.map((a) =>
      a.id === allocationId
        ? { ...a, status: "Removed" }
        : a
    )
  );

  // Check whether candidate has another active allocation
  const hasOtherActiveAllocation = allocations.some(
    (a) =>
      a.id !== allocationId &&
      a.candidateId === allocation.candidateId &&
      a.status === "Active"
  );

  // Make candidate available if no active allocation remains
  if (!hasOtherActiveAllocation) {
    setCandidates((prev) =>
      prev.map((candidate) =>
        candidate.id === allocation.candidateId
          ? { ...candidate, status: "Available" }
          : candidate
      )
    );
  }
};

  const getAllocationsByProject = (projectId: string): Allocation[] => {
    return allocations.filter(a => a.projectId === projectId && a.status === "Active");
  };

  const getAllocationsByCandidate = (candidateId: string): Allocation[] => {
    return allocations.filter(a => a.candidateId === candidateId && a.status === "Active");
  };

  const isCandidateAllocated = (candidateId: string): boolean => {
    return getAllocationsByCandidate(candidateId).length > 0;
  };

  // Role and Session
  const setRole = (newRole: "Scientist" | "HR") => {
    setRoleState(newRole);
  };

  const setCurrentScientist = (scientist: Scientist) => {
    setCurrentScientistState(scientist);
  };

  // Utilities
  const resetToDemo = () => {
    const allCandidates = demoCandidates;
    const allProjects = demoProjects;
    const allScientists = demoScientists;

    setCandidates(allCandidates);
    setProjects(allProjects);
    setAllocations([]);
    setScientists(allScientists);
    setCurrentScientistState(allScientists[0]);

    storageService.clearAll();
    storageService.saveCandidates(allCandidates);
    storageService.saveProjects(allProjects);
    storageService.saveScientists(allScientists);
    storageService.setCurrentScientist(allScientists[0]);
    storageService.setInitialized();
  };

  const value: HRSystemContextType = {
    candidates,
    projects,
    allocations,
    scientists,
    role,
    currentScientist,
    addCandidate,
    updateCandidate,
    deleteCandidate,
    getCandidateById,
    addProject,
    updateProject,
    deleteProject,
    getProjectById,
    getProjectsByScientist,
    addAllocation,
    removeAllocation,
    getAllocationsByProject,
    getAllocationsByCandidate,
    isCandidateAllocated,
    setRole,
    setCurrentScientist,
    resetToDemo,
    loadState,
  };

  return (
    <HRSystemContext.Provider value={value}>
      {children}
    </HRSystemContext.Provider>
  );
}

export function useHRSystem() {
  const context = useContext(HRSystemContext);
  if (!context) {
    throw new Error("useHRSystem must be used within HRSystemProvider");
  }
  return context;
}
