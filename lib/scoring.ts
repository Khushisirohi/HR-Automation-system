import { Candidate, ProjectRequirement, MatchResult, SkillRequirement } from "@/types/index";
import { normalizeSkill, normalizeSkills, findMatchingSkills } from "./skillNormalization";

export function calculateSkillScore(
  candidate: Candidate,
  project: ProjectRequirement
): { score: number; matchedRequired: string[]; matchedPreferred: string[]; missingRequired: string[] } {
  const candidateSkillsNormalized = normalizeSkills(candidate.skills).map(s => s.toLowerCase());
  
  // Calculate required skills match (35 points)
  const requiredSkillsNames = project.requiredSkills.map(s => s.name);
  const requiredSkillsNormalized = normalizeSkills(requiredSkillsNames).map(s => s.toLowerCase());
  
  const matchedRequired = requiredSkillsNormalized.filter(skill => candidateSkillsNormalized.includes(skill));
  const requiredMatchPercentage = requiredSkillsNames.length > 0 
    ? matchedRequired.length / requiredSkillsNames.length 
    : 1;
  const requiredScore = requiredMatchPercentage * 35;
  
  // Calculate preferred skills match (15 points)
  const preferredSkillsNames = project.preferredSkills.map(s => s.name);
  const preferredSkillsNormalized = normalizeSkills(preferredSkillsNames).map(s => s.toLowerCase());
  
  const matchedPreferred = preferredSkillsNormalized.filter(skill => candidateSkillsNormalized.includes(skill));
  const preferredMatchPercentage = preferredSkillsNames.length > 0 
    ? matchedPreferred.length / preferredSkillsNames.length 
    : 0;
  const preferredScore = preferredMatchPercentage * 15;
  
  // Get actual skill names back (not normalized)
  const matchedRequiredNames = requiredSkillsNames.filter((_, idx) => 
    candidateSkillsNormalized.includes(requiredSkillsNormalized[idx])
  );
  const matchedPreferredNames = preferredSkillsNames.filter((_, idx) => 
    candidateSkillsNormalized.includes(preferredSkillsNormalized[idx])
  );
  const missingRequired = requiredSkillsNames.filter((_, idx) => 
    !candidateSkillsNormalized.includes(requiredSkillsNormalized[idx])
  );
  
  return {
    score: Math.min(50, requiredScore + preferredScore),
    matchedRequired: matchedRequiredNames,
    matchedPreferred: matchedPreferredNames,
    missingRequired,
  };
}

export function calculateAcademicScore(
  candidate: Candidate,
  project: ProjectRequirement
): { score: number; warnings: string[] } {
  let score = 0;
  const warnings: string[] = [];
  
  // CGPA Scoring
  if (candidate.cgpa >= 9.0) {
    score += 15;
  } else if (candidate.cgpa >= 8.5) {
    score += 13;
  } else if (candidate.cgpa >= 8.0) {
    score += 11;
  } else if (candidate.cgpa >= 7.5) {
    score += 8;
  } else if (candidate.cgpa >= 7.0) {
    score += 5;
  } else {
    score += 2;
  }
  
  // Check minimum CGPA requirement
  if (project.minimumCGPA && candidate.cgpa < project.minimumCGPA) {
    warnings.push(`Does Not Meet Minimum CGPA (Required: ${project.minimumCGPA}, Candidate: ${candidate.cgpa})`);
  }
  
  // Degree match
  if (project.degree && candidate.degree === project.degree) {
    // Already counted in CGPA
  }
  
  // Branch match
  if (project.branch && candidate.branch !== project.branch) {
    // Slight penalty but not disqualifying
  }
  
  return {
    score: Math.min(15, score),
    warnings,
  };
}

export function calculateProjectRelevanceScore(
  candidate: Candidate,
  project: ProjectRequirement
): number {
  let relevanceScore = 0;
  
  // Normalize project keywords
  const projectKeywordsNormalized = project.keywords.map(k => k.toLowerCase());
  
  // Check candidate projects for keyword overlap
  const candidateProjectText = candidate.projects
    .map(p => `${p.title} ${p.description} ${p.technologies.join(' ')}`.toLowerCase())
    .join(' ');
  
  const candidateExperienceText = candidate.experience
    .map(e => `${e.title} ${e.description || ''}`.toLowerCase())
    .join(' ');
  
  const allCandidateText = `${candidateProjectText} ${candidateExperienceText} ${candidate.skills.join(' ').toLowerCase()}`;
  
  // Count keyword matches
  const matchedKeywords = projectKeywordsNormalized.filter(keyword => 
    allCandidateText.includes(keyword.toLowerCase())
  );
  
  const keywordMatchPercentage = projectKeywordsNormalized.length > 0 
    ? matchedKeywords.length / projectKeywordsNormalized.length 
    : 0.5;
  
  // Check for relevant projects/experience
  let hasRelevantProject = false;
  candidate.projects.forEach(p => {
    const projectText = `${p.title} ${p.description} ${p.technologies.join(' ')}`.toLowerCase();
    const projectKeywordMatch = projectKeywordsNormalized.filter(k => projectText.includes(k)).length;
    if (projectKeywordMatch >= 2) {
      hasRelevantProject = true;
    }
  });
  
  // Scoring
  relevanceScore = keywordMatchPercentage * 15;
  if (hasRelevantProject) {
    relevanceScore += 5;
  }
  
  return Math.min(20, relevanceScore);
}

export function calculateExperienceScore(candidate: Candidate): number {
  let score = 0;
  
  // Internship experience
  if (candidate.experience.length >= 1) {
    score += 5;
  } else if (candidate.experience.length > 0) {
    score += 3;
  }
  
  // Research experience
  if (candidate.research && candidate.research.length > 0) {
    score += 3;
  }
  
  // Publications
  if (candidate.research && candidate.research.some(r => r.toLowerCase().includes('publish') || r.toLowerCase().includes('paper'))) {
    score += 2;
  }
  
  // Certifications
  if (candidate.certifications && candidate.certifications.length > 0) {
    score += Math.min(2, candidate.certifications.length);
  }
  
  return Math.min(10, score);
}

export function calculateATSScore(
  candidate: Candidate,
  project: ProjectRequirement
): MatchResult {
  const skillResult = calculateSkillScore(candidate, project);
  const academicResult = calculateAcademicScore(candidate, project);
  const projectRelevanceScore = calculateProjectRelevanceScore(candidate, project);
  const experienceScore = calculateExperienceScore(candidate);
  
  const totalScore = skillResult.score + academicResult.score + projectRelevanceScore + experienceScore;
  
  // Determine classification
  let classification: MatchResult['classification'];
  if (totalScore >= 90) {
    classification = "Excellent Match";
  } else if (totalScore >= 80) {
    classification = "Strong Match";
  } else if (totalScore >= 70) {
    classification = "Good Match";
  } else if (totalScore >= 60) {
    classification = "Moderate Match";
  } else {
    classification = "Low Match";
  }
  
  // Generate strengths
  const strengths: string[] = [];
  if (skillResult.matchedRequired.length === project.requiredSkills.length) {
    strengths.push("All required skills matched");
  }
  if (candidate.cgpa >= project.minimumCGPA + 0.5) {
    strengths.push("Excellent academic profile");
  }
  if (projectRelevanceScore >= 15) {
    strengths.push("Highly relevant project experience");
  }
  if (candidate.research && candidate.research.length > 0) {
    strengths.push("Research experience");
  }
  
  // Generate warnings
  const warnings = [...academicResult.warnings];
  if (skillResult.missingRequired.length > 0) {
    warnings.push(`Missing required skills: ${skillResult.missingRequired.join(', ')}`);
  }
  
  return {
    candidateId: candidate.id,
    projectId: project.id,
    totalScore: Math.round(totalScore),
    skillScore: Math.round(skillResult.score),
    academicScore: Math.round(academicResult.score),
    projectRelevanceScore: Math.round(projectRelevanceScore),
    experienceScore: Math.round(experienceScore),
    matchedRequiredSkills: skillResult.matchedRequired,
    matchedPreferredSkills: skillResult.matchedPreferred,
    missingSkills: skillResult.missingRequired,
    strengths,
    warnings,
    classification,
  };
}

export function rankCandidatesForProject(
  candidates: Candidate[],
  project: ProjectRequirement
): MatchResult[] {
  return candidates
    .map(candidate => calculateATSScore(candidate, project))
    .sort((a, b) => b.totalScore - a.totalScore);
}
