export interface CompletionBreakdown {
  percentage: number;
  strengthLabel: 'Getting Started' | 'Developing' | 'Strong' | 'All-Star';
  recommendations: { section: string; message: string; weight: number }[];
}

export function calculateProfileCompletion(profile: Record<string, any> | null | undefined): CompletionBreakdown {
  if (!profile) {
    return {
      percentage: 0,
      strengthLabel: 'Getting Started',
      recommendations: [{ section: 'personal', message: 'Add your personal details and contact info', weight: 20 }],
    };
  }

  let score = 0;
  const recommendations: { section: string; message: string; weight: number }[] = [];

  const pi = profile.personalInfo || {};
  const piFields = [pi.firstName, pi.lastName, pi.email, pi.professionalTitle, pi.mobile, pi.city || pi.country];
  const piFilled = piFields.filter((v) => typeof v === 'string' && v.trim().length > 0).length;
  const piScore = Math.round((piFilled / piFields.length) * 20);
  score += piScore;
  if (piFilled < 5) {
    recommendations.push({ section: 'personal', message: 'Complete your title, phone, and location in Personal Info', weight: 20 - piScore });
  }

  const socialFilled = [pi.linkedinUrl, pi.githubUrl, pi.portfolioUrl, pi.website].filter(Boolean).length;
  if (socialFilled > 0) score += 5;
  else recommendations.push({ section: 'personal', message: 'Add LinkedIn, GitHub, or portfolio link to boost credibility', weight: 5 });

  const sum = profile.summary || {};
  if ((sum.shortSummary && sum.shortSummary.length >= 40) || (sum.detailedSummary && sum.detailedSummary.length >= 60)) {
    score += 12;
  } else {
    recommendations.push({ section: 'summary', message: 'Write a compelling professional summary (40+ characters)', weight: 12 });
  }

  const exp = Array.isArray(profile.experiences) ? profile.experiences : [];
  if (exp.length >= 2) score += 22;
  else if (exp.length === 1) {
    score += 15;
    recommendations.push({ section: 'experience', message: 'Add another work experience or role progression if applicable', weight: 7 });
  } else {
    recommendations.push({ section: 'experience', message: 'Add your work experience or internships', weight: 22 });
  }

  const edu = Array.isArray(profile.education) ? profile.education : [];
  if (edu.length >= 1) score += 12;
  else recommendations.push({ section: 'education', message: 'Add your education credentials', weight: 12 });

  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  if (skills.length >= 6) score += 12;
  else if (skills.length >= 1) {
    score += 7;
    recommendations.push({ section: 'skills', message: `Add ${6 - skills.length} more skills for stronger ATS coverage`, weight: 5 });
  } else {
    recommendations.push({ section: 'skills', message: 'Add at least 6 relevant skills', weight: 12 });
  }

  const projects = Array.isArray(profile.projects) ? profile.projects : [];
  if (projects.length >= 1) score += 8;
  else recommendations.push({ section: 'projects', message: 'Showcase at least 1 impactful project', weight: 8 });

  const certs = Array.isArray(profile.certifications) ? profile.certifications : [];
  const ach = Array.isArray(profile.achievements) ? profile.achievements : [];
  if (certs.length >= 1 || ach.length >= 1) score += 5;
  else recommendations.push({ section: 'certifications', message: 'Add certifications or key awards to stand out', weight: 5 });

  const langs = Array.isArray(profile.languages) ? profile.languages : [];
  if (langs.length >= 1) score += 4;
  else recommendations.push({ section: 'languages', message: 'List the languages you speak', weight: 4 });

  const pct = Math.min(100, Math.max(0, score));
  let strengthLabel: CompletionBreakdown['strengthLabel'] = 'Getting Started';
  if (pct >= 85) strengthLabel = 'All-Star';
  else if (pct >= 65) strengthLabel = 'Strong';
  else if (pct >= 35) strengthLabel = 'Developing';

  return { percentage: pct, strengthLabel, recommendations: recommendations.slice(0, 5) };
}
