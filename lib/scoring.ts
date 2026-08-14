import {
  Candidate,
  ProjectRequirement,
  MatchResult,
} from "@/types/index";

import {
  normalizeSkill,
  normalizeSkills,
} from "./skillNormalization";


/**
 * ---------------------------------------------------------
 * SKILL SCORE - 50 POINTS
 * ---------------------------------------------------------
 *
 * Required skills  -> 35 points
 * Preferred skills -> 15 points
 */
export function calculateSkillScore(
  candidate: Candidate,
  project: ProjectRequirement
): {
  score: number;
  matchedRequired: string[];
  matchedPreferred: string[];
  missingRequired: string[];
} {

  const candidateSkills = new Set(
    normalizeSkills(candidate.skills)
      .map(skill => skill.toLowerCase())
  );

  const requiredSkills = project.requiredSkills.map(
    skill => skill.name
  );

  const preferredSkills = project.preferredSkills.map(
    skill => skill.name
  );


  // Required skills
  const matchedRequired = requiredSkills.filter(skill =>
    candidateSkills.has(
      normalizeSkill(skill).toLowerCase()
    )
  );

  const missingRequired = requiredSkills.filter(skill =>
    !candidateSkills.has(
      normalizeSkill(skill).toLowerCase()
    )
  );


  // Preferred skills
  const matchedPreferred = preferredSkills.filter(skill =>
    candidateSkills.has(
      normalizeSkill(skill).toLowerCase()
    )
  );


  const requiredPercentage =
    requiredSkills.length > 0
      ? matchedRequired.length / requiredSkills.length
      : 1;

  const preferredPercentage =
    preferredSkills.length > 0
      ? matchedPreferred.length / preferredSkills.length
      : 0;


  const requiredScore = requiredPercentage * 35;
  const preferredScore = preferredPercentage * 15;


  return {
    score: Math.min(
      50,
      requiredScore + preferredScore
    ),

    matchedRequired,
    matchedPreferred,
    missingRequired,
  };
}


/**
 * ---------------------------------------------------------
 * ACADEMIC SCORE - 15 POINTS
 * ---------------------------------------------------------
 */
export function calculateAcademicScore(
  candidate: Candidate,
  project: ProjectRequirement
): {
  score: number;
  warnings: string[];
} {

  let score = 0;
  const warnings: string[] = [];


  // CGPA based scoring
  if (candidate.cgpa >= 9.0) {
    score = 15;
  } else if (candidate.cgpa >= 8.5) {
    score = 13;
  } else if (candidate.cgpa >= 8.0) {
    score = 11;
  } else if (candidate.cgpa >= 7.5) {
    score = 8;
  } else if (candidate.cgpa >= 7.0) {
    score = 5;
  } else {
    score = 2;
  }


  // Minimum CGPA requirement
  if (
    project.minimumCGPA &&
    candidate.cgpa < project.minimumCGPA
  ) {
    warnings.push(
      `Does Not Meet Minimum CGPA (Required: ${project.minimumCGPA}, Candidate: ${candidate.cgpa})`
    );
  }


  // Degree mismatch
  if (
    project.degree &&
    candidate.degree &&
    candidate.degree.toLowerCase() !==
      project.degree.toLowerCase()
  ) {
    warnings.push(
      `Degree mismatch (Required: ${project.degree})`
    );
  }


  // Branch mismatch
  if (
    project.branch &&
    candidate.branch &&
    candidate.branch.toLowerCase() !==
      project.branch.toLowerCase()
  ) {
    warnings.push(
      `Branch mismatch (Preferred: ${project.branch})`
    );
  }


  return {
    score: Math.min(15, score),
    warnings,
  };
}


/**
 * ---------------------------------------------------------
 * PROJECT RELEVANCE SCORE - 20 POINTS
 * ---------------------------------------------------------
 *
 * Looks at:
 * - Project title
 * - Project description
 * - Technologies
 * - Candidate experience
 * - Candidate skills
 */
export function calculateProjectRelevanceScore(
  candidate: Candidate,
  project: ProjectRequirement
): number {

  const keywords = project.keywords || [];


  if (keywords.length === 0) {
    return 10;
  }


  // Candidate project information
  const candidateProjectText = candidate.projects
    .map(project =>
      `${project.title} ${project.description} ${project.technologies.join(" ")}`
    )
    .join(" ")
    .toLowerCase();


  // Candidate experience information
  const candidateExperienceText = candidate.experience
    .map(experience =>
      `${experience.title} ${experience.description || ""}`
    )
    .join(" ")
    .toLowerCase();


  // Candidate skills
  const candidateSkillsText = candidate.skills
    .join(" ")
    .toLowerCase();


  const allCandidateText =
    `${candidateProjectText} ${candidateExperienceText} ${candidateSkillsText}`;


  // Find matching keywords
  const matchedKeywords = keywords.filter(keyword =>
    allCandidateText.includes(
      keyword.toLowerCase()
    )
  );


  const keywordPercentage =
    matchedKeywords.length / keywords.length;


  let score = keywordPercentage * 15;


  // Strong project relevance
  const hasHighlyRelevantProject =
    candidate.projects.some(candidateProject => {

      const projectText =
        `${candidateProject.title} ${candidateProject.description} ${candidateProject.technologies.join(" ")}`
          .toLowerCase();


      const matches = keywords.filter(keyword =>
        projectText.includes(
          keyword.toLowerCase()
        )
      ).length;


      return matches >= 2;
    });


  if (hasHighlyRelevantProject) {
    score += 5;
  }


  return Math.min(20, score);
}


/**
 * ---------------------------------------------------------
 * EXPERIENCE SCORE - 10 POINTS
 * ---------------------------------------------------------
 */
export function calculateExperienceScore(
  candidate: Candidate
): number {

  let score = 0;


  // Internship / work experience
  if (candidate.experience.length >= 2) {
    score += 5;
  } else if (candidate.experience.length === 1) {
    score += 4;
  }


  // Research experience
  if (
    candidate.research &&
    candidate.research.length > 0
  ) {
    score += 2;
  }


  // Publications
  if (
    candidate.research &&
    candidate.research.some(research =>
      research.toLowerCase().includes("publish") ||
      research.toLowerCase().includes("paper") ||
      research.toLowerCase().includes("publication")
    )
  ) {
    score += 1;
  }


  // Certifications
  if (
    candidate.certifications &&
    candidate.certifications.length > 0
  ) {
    score += Math.min(
      2,
      candidate.certifications.length
    );
  }


  return Math.min(10, score);
}


/**
 * ---------------------------------------------------------
 * FINAL ATS SCORE - 100 POINTS
 * ---------------------------------------------------------
 *
 * Skills             -> 50
 * Academics          -> 15
 * Project relevance  -> 20
 * Experience         -> 10
 * Overall fit        -> 5
 *
 * TOTAL = 100
 */
export function calculateATSScore(
  candidate: Candidate,
  project: ProjectRequirement
): MatchResult {

  const skillResult =
    calculateSkillScore(
      candidate,
      project
    );


  const academicResult =
    calculateAcademicScore(
      candidate,
      project
    );


  const projectRelevanceScore =
    calculateProjectRelevanceScore(
      candidate,
      project
    );


  const experienceScore =
    calculateExperienceScore(
      candidate
    );


  /**
   * Overall fit bonus
   *
   * Gives up to 5 additional points when
   * the candidate satisfies the important
   * project requirements.
   */
  let overallFitScore = 0;


  // All required skills matched
  if (
    skillResult.missingRequired.length === 0 &&
    project.requiredSkills.length > 0
  ) {
    overallFitScore += 3;
  }


  // Meets minimum CGPA
  if (
    !project.minimumCGPA ||
    candidate.cgpa >= project.minimumCGPA
  ) {
    overallFitScore += 2;
  }


  const totalScore =
    skillResult.score +
    academicResult.score +
    projectRelevanceScore +
    experienceScore +
    overallFitScore;


  /**
   * Classification
   */
  let classification:
    MatchResult["classification"];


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


  /**
   * Strengths
   */
  const strengths: string[] = [];


  if (
    skillResult.missingRequired.length === 0 &&
    project.requiredSkills.length > 0
  ) {
    strengths.push(
      "All required skills matched"
    );
  }


  if (
    skillResult.matchedPreferred.length > 0
  ) {
    strengths.push(
      `${skillResult.matchedPreferred.length} preferred skill(s) matched`
    );
  }


  if (candidate.cgpa >= 9.0) {
    strengths.push(
      "Excellent academic performance"
    );
  } else if (candidate.cgpa >= 8.5) {
    strengths.push(
      "Strong academic performance"
    );
  }


  if (projectRelevanceScore >= 15) {
    strengths.push(
      "Highly relevant project experience"
    );
  }


  if (
    candidate.research &&
    candidate.research.length > 0
  ) {
    strengths.push(
      "Research experience"
    );
  }


  if (
    candidate.experience.length > 0
  ) {
    strengths.push(
      "Relevant professional experience"
    );
  }


  /**
   * Warnings
   */
  const warnings = [
    ...academicResult.warnings,
  ];


  if (
    skillResult.missingRequired.length > 0
  ) {
    warnings.push(
      `Missing required skills: ${skillResult.missingRequired.join(", ")}`
    );
  }


  /**
   * Final result
   */
  return {
    candidateId: candidate.id,
    projectId: project.id,

    totalScore: Math.round(totalScore),

    skillScore: Math.round(
      skillResult.score
    ),

    academicScore: Math.round(
      academicResult.score
    ),

    projectRelevanceScore: Math.round(
      projectRelevanceScore
    ),

    experienceScore: Math.round(
      experienceScore
    ),

    matchedRequiredSkills:
      skillResult.matchedRequired,

    matchedPreferredSkills:
      skillResult.matchedPreferred,

    missingSkills:
      skillResult.missingRequired,

    strengths,

    warnings,

    classification,
  };
}


/**
 * ---------------------------------------------------------
 * RANK CANDIDATES
 * ---------------------------------------------------------
 *
 * Highest score appears first.
 *
 * If two candidates have the same score,
 * required skill match is used as a tie-breaker.
 */
export function rankCandidatesForProject(
  candidates: Candidate[],
  project: ProjectRequirement
): MatchResult[] {

  return candidates
    .map(candidate =>
      calculateATSScore(
        candidate,
        project
      )
    )
    .sort((a, b) => {

      // Primary: total score
      if (b.totalScore !== a.totalScore) {
        return b.totalScore - a.totalScore;
      }


      // Secondary: required skills matched
      if (
        b.matchedRequiredSkills.length !==
        a.matchedRequiredSkills.length
      ) {
        return (
          b.matchedRequiredSkills.length -
          a.matchedRequiredSkills.length
        );
      }


      // Tertiary: academic score
      return (
        b.academicScore -
        a.academicScore
      );
    });
}