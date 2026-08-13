import {
  Candidate,
  ProjectRequirement,
  Allocation,
  Scientist,
  HRSystemState,
} from "@/types/index";

const STORAGE_KEYS = {
  CANDIDATES: "hr_system_candidates",
  PROJECTS: "hr_system_projects",
  ALLOCATIONS: "hr_system_allocations",
  SCIENTISTS: "hr_system_scientists",
  CURRENT_ROLE: "hr_system_current_role",
  CURRENT_SCIENTIST: "hr_system_current_scientist",
  INITIALIZED: "hr_system_initialized",
};

class StorageService {
  // Candidates
  getCandidates(): Candidate[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CANDIDATES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error reading candidates from storage:", error);
      return [];
    }
  }

  saveCandidates(candidates: Candidate[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(candidates));
    } catch (error) {
      console.error("Error saving candidates to storage:", error);
    }
  }

  addCandidate(candidate: Candidate): void {
    const candidates = this.getCandidates();
    candidates.push(candidate);
    this.saveCandidates(candidates);
  }

  updateCandidate(candidate: Candidate): void {
    const candidates = this.getCandidates();
    const index = candidates.findIndex(c => c.id === candidate.id);
    if (index !== -1) {
      candidates[index] = candidate;
      this.saveCandidates(candidates);
    }
  }

  deleteCandidate(candidateId: string): void {
    const candidates = this.getCandidates();
    const filtered = candidates.filter(c => c.id !== candidateId);
    this.saveCandidates(filtered);
  }

  // Projects
  getProjects(): ProjectRequirement[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROJECTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error reading projects from storage:", error);
      return [];
    }
  }

  saveProjects(projects: ProjectRequirement[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
    } catch (error) {
      console.error("Error saving projects to storage:", error);
    }
  }

  addProject(project: ProjectRequirement): void {
    const projects = this.getProjects();
    projects.push(project);
    this.saveProjects(projects);
  }

  updateProject(project: ProjectRequirement): void {
    const projects = this.getProjects();
    const index = projects.findIndex(p => p.id === project.id);
    if (index !== -1) {
      projects[index] = project;
      this.saveProjects(projects);
    }
  }

  deleteProject(projectId: string): void {
    const projects = this.getProjects();
    const filtered = projects.filter(p => p.id !== projectId);
    this.saveProjects(filtered);
  }

  // Allocations
  getAllocations(): Allocation[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ALLOCATIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error reading allocations from storage:", error);
      return [];
    }
  }

  saveAllocations(allocations: Allocation[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ALLOCATIONS, JSON.stringify(allocations));
    } catch (error) {
      console.error("Error saving allocations to storage:", error);
    }
  }

  addAllocation(allocation: Allocation): void {
    const allocations = this.getAllocations();
    allocations.push(allocation);
    this.saveAllocations(allocations);
  }

  removeAllocation(allocationId: string): void {
    const allocations = this.getAllocations();
    const allocation = allocations.find(a => a.id === allocationId);
    if (allocation) {
      allocation.status = "Removed";
      this.saveAllocations(allocations);
    }
  }

  // Scientists
  getScientists(): Scientist[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SCIENTISTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error reading scientists from storage:", error);
      return [];
    }
  }

  saveScientists(scientists: Scientist[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SCIENTISTS, JSON.stringify(scientists));
    } catch (error) {
      console.error("Error saving scientists to storage:", error);
    }
  }

  // Role and Session
  getCurrentRole(): "Scientist" | "HR" {
    try {
      const role = localStorage.getItem(STORAGE_KEYS.CURRENT_ROLE);
      return (role as any) || "HR";
    } catch {
      return "HR";
    }
  }

  setCurrentRole(role: "Scientist" | "HR"): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_ROLE, role);
    } catch (error) {
      console.error("Error saving current role:", error);
    }
  }

  getCurrentScientist(): Scientist | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CURRENT_SCIENTIST);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  setCurrentScientist(scientist: Scientist): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_SCIENTIST, JSON.stringify(scientist));
    } catch (error) {
      console.error("Error saving current scientist:", error);
    }
  }

  // Initialization
  isInitialized(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEYS.INITIALIZED) === "true";
    } catch {
      return false;
    }
  }

  setInitialized(): void {
    try {
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, "true");
    } catch (error) {
      console.error("Error setting initialized flag:", error);
    }
  }

  // Full state operations
  getFullState(): HRSystemState {
    return {
      candidates: this.getCandidates(),
      projects: this.getProjects(),
      allocations: this.getAllocations(),
      scientists: this.getScientists(),
      role: this.getCurrentRole(),
      currentScientist: this.getCurrentScientist() || undefined,
    };
  }

  saveFullState(state: HRSystemState): void {
    this.saveCandidates(state.candidates);
    this.saveProjects(state.projects);
    this.saveAllocations(state.allocations);
    this.saveScientists(state.scientists);
    this.setCurrentRole(state.role);
    if (state.currentScientist) {
      this.setCurrentScientist(state.currentScientist);
    }
  }

  clearAll(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.CANDIDATES);
      localStorage.removeItem(STORAGE_KEYS.PROJECTS);
      localStorage.removeItem(STORAGE_KEYS.ALLOCATIONS);
      localStorage.removeItem(STORAGE_KEYS.SCIENTISTS);
      localStorage.removeItem(STORAGE_KEYS.INITIALIZED);
    } catch (error) {
      console.error("Error clearing storage:", error);
    }
  }
}

export const storageService = new StorageService();
