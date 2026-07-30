export const COMPANY_KEYWORDS = {
  Google: {
    weights: { relevance: 0.4, skills: 0.4, format: 0.2 },
    keywords: ["algorithm", "data structures", "distributed systems", "scale", "system design", "python", "go", "c++", "kubernetes", "gcp", "machine learning", "cloud", "optimization"],
  },
  Amazon: {
    weights: { relevance: 0.35, skills: 0.45, format: 0.2 },
    keywords: ["aws", "leadership", "scale", "microservices", "java", "customer obsession", "dynamodb", "s3", "ec2", "nosql", "distributed", "ownership", "agile"],
  },
  Microsoft: {
    weights: { relevance: 0.3, skills: 0.5, format: 0.2 },
    keywords: ["c#", ".net", "azure", "typescript", "react", "enterprise", "cloud", "collaboration", "sql server", "architecture", "windows", "devops", "ci/cd"],
  },
  TCS: {
    weights: { relevance: 0.4, skills: 0.3, format: 0.3 },
    keywords: ["java", "spring boot", "sql", "oracle", "testing", "agile", "sdlc", "html", "css", "javascript", "support", "maintenance", "j2ee"],
  },
  Infosys: {
    weights: { relevance: 0.4, skills: 0.3, format: 0.3 },
    keywords: ["java", "angular", "react", "sql", "consulting", "delivery", "automation", "python", "spring", "hibernate", "mainframe", "testing"],
  },
  Accenture: {
    weights: { relevance: 0.4, skills: 0.3, format: 0.3 },
    keywords: ["consulting", "cloud", "sap", "salesforce", "strategy", "transformation", "agile", "scrum", "java", "aws", "azure", "enterprise", "integration"],
  }
};

export type Company = keyof typeof COMPANY_KEYWORDS;

export function calculateATSScore(resumeText: string, company: Company, role: string) {
  const text = resumeText.toLowerCase();
  const config = COMPANY_KEYWORDS[company];
  const targetKeywords = [...config.keywords, ...role.toLowerCase().split(" ").filter(w => w.length > 3)];
  
  // Keyword Matching
  const matchedKeywords = targetKeywords.filter(kw => text.includes(kw));
  const missingKeywords = targetKeywords.filter(kw => !text.includes(kw));
  
  const keywordScore = Math.min(100, Math.round((matchedKeywords.length / targetKeywords.length) * 100 * 1.2));
  
  // Skill Alignment (mocking a bit based on keyword density)
  const skillScore = Math.min(100, Math.round((matchedKeywords.length * 5)));
  
  // Format / Readability (mocking based on text length and structure)
  // Real ATS checks for standard headers, bullet points, no weird characters
  let formatScore = 80;
  if (text.includes('education') && (text.includes('experience') || text.includes('employment'))) {
    formatScore += 10;
  }
  if (text.length < 500) {
    formatScore -= 20; // Too short
  }
  
  // Weighted Total
  const totalScore = Math.round(
    (keywordScore * config.weights.relevance) + 
    (skillScore * config.weights.skills) + 
    (formatScore * config.weights.format)
  );

  return {
    overall: Math.min(100, Math.max(0, totalScore)),
    breakdown: {
      keywordRelevance: keywordScore,
      skillsAlignment: skillScore,
      formatReadability: formatScore
    },
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 5) // Top 5 missing
  };
}
