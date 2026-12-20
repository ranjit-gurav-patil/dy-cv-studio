import { env } from '../config/env';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'your', 'are', 'you', 'our', 'their',
  'about', 'into', 'more', 'other', 'such', 'when', 'what', 'which', 'would', 'should', 'could', 'also',
  'must', 'ability', 'experience', 'years', 'year', 'work', 'working', 'team', 'role', 'strong', 'skills',
  'skill', 'knowledge', 'good', 'great', 'excellent', 'using', 'used', 'including', 'preferred', 'required',
  'plus', 'bonus', 'responsibilities', 'qualifications', 'looking', 'join', 'company', 'position', 'job',
]);

const KNOWN_TECH_TERMS = [
  'javascript', 'typescript', 'react', 'next.js', 'nextjs', 'vue', 'angular', 'node.js', 'nodejs', 'express',
  'python', 'django', 'flask', 'fastapi', 'java', 'spring boot', 'kotlin', 'swift', 'go', 'golang', 'rust',
  'c++', 'c#', '.net', 'php', 'laravel', 'ruby', 'rails', 'sql', 'postgresql', 'mysql', 'mongodb', 'redis',
  'graphql', 'rest api', 'grpc', 'docker', 'kubernetes', 'terraform', 'aws', 'azure', 'gcp', 'ci/cd',
  'jenkins', 'github actions', 'git', 'linux', 'tailwind', 'css', 'html', 'sass', 'figma', 'sketch',
  'adobe xd', 'photoshop', 'illustrator', 'ui/ux', 'wireframing', 'prototyping', 'design systems',
  'machine learning', 'deep learning', 'nlp', 'tensorflow', 'pytorch', 'pandas', 'numpy', 'spark',
  'airflow', 'tableau', 'power bi', 'excel', 'jira', 'confluence', 'agile', 'scrum', 'kanban',
  'product management', 'roadmapping', 'stakeholder management', 'seo', 'sem', 'google analytics',
  'salesforce', 'hubspot', 'cybersecurity', 'penetration testing', 'oauth', 'jwt', 'microservices',
  'serverless', 'testing', 'jest', 'cypress', 'playwright', 'selenium', 'data modeling', 'etl',
];

const ACTION_VERBS = [
  'Led', 'Engineered', 'Architected', 'Delivered', 'Accelerated', 'Optimized', 'Spearheaded',
  'Streamlined', 'Transformed', 'Built', 'Launched', 'Scaled', 'Reduced', 'Automated', 'Mentored',
];

const WEAK_STARTERS = ['worked on', 'responsible for', 'helped with', 'assisted in', 'did', 'made', 'handled'];

async function callOpenAI(systemPrompt: string, userPrompt: string): Promise<string | null> {
  if (!env.openaiApiKey) return null;
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.openaiApiKey}`,
      },
      body: JSON.stringify({
        model: env.openaiModel || 'gpt-4o-mini',
        temperature: 0.35,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) return null;
    const data: any = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

export async function improveSummary(input: { summary: string; targetRole?: string; yearsOfExperience?: string; topSkills?: string[] }) {
  const original = (input.summary || '').trim();
  const roleHint = input.targetRole ? ` targeting the ${input.targetRole} role` : '';

  const aiText = await callOpenAI(
    'You are an ethical career editor. Rewrite ONLY facts explicitly provided by the user into a crisp, ATS-friendly 2-3 sentence professional summary. NEVER invent metrics, employers, certifications, or degrees.',
    `Original summary: ${original}\nRole context: ${input.targetRole || 'Not specified'}\nTop skills provided: ${(input.topSkills || []).join(', ')}`
  );

  if (aiText) {
    return {
      provider: 'openai' as const,
      original,
      improved: aiText,
      tips: ['Review every statement to confirm factual accuracy before applying.'],
    };
  }

  // Honest deterministic polish — zero invented facts
  const cleaned = original
    .replace(/\bi am a\b/gi, '')
    .replace(/\bmyself\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  const skillsNote =
    input.topSkills && input.topSkills.length > 0
      ? ` Core strengths include ${input.topSkills.slice(0, 5).join(', ')}.`
      : '';

  const improved = cleaned
    ? `${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1).replace(/\.$/, '')}.${skillsNote}`
    : `${input.targetRole || 'Results-oriented professional'}${input.yearsOfExperience ? ` with ${input.yearsOfExperience} of experience` : ''}${roleHint}.${skillsNote}`;

  return {
    provider: 'local-engine' as const,
    original,
    improved: improved.trim(),
    tips: [
      'Add a concrete outcome you actually achieved (e.g., team size, timeline, or measurable improvement).',
      'Keep your summary concise: 2–4 high-signal sentences.',
      'Tailor the opening phrase directly to the target role title.',
    ],
  };
}

export async function improveExperienceBullet(input: { text: string; roleTitle?: string }) {
  const original = (input.text || '').trim();
  const aiText = await callOpenAI(
    'You are an ethical resume coach. Improve the wording of the provided bullet point using a strong action verb and concise syntax. NEVER invent numbers, tools, or outcomes not present in the input.',
    `Bullet: ${original}\nRole: ${input.roleTitle || 'Not specified'}`
  );

  if (aiText) {
    return {
      provider: 'openai' as const,
      original,
      improved: aiText.replace(/^[-•*]\s*/, ''),
      suggestedVerbs: ACTION_VERBS.slice(0, 8),
    };
  }

  let improved = original.replace(/^[-•*]\s*/, '');
  const lower = improved.toLowerCase();
  for (const weak of WEAK_STARTERS) {
    if (lower.startsWith(weak)) {
      improved = improved.slice(weak.length).trim();
      improved = `Delivered ${improved}`;
      break;
    }
  }
  if (improved && !/^[A-Z]/.test(improved)) {
    improved = improved.charAt(0).toUpperCase() + improved.slice(1);
  }
  if (improved && !/[.!?]$/.test(improved)) {
    improved += '.';
  }

  return {
    provider: 'local-engine' as const,
    original,
    improved,
    suggestedVerbs: ACTION_VERBS.slice(0, 8),
    note: 'No external facts or metrics were invented. Add verified impact numbers if you have them.',
  };
}

function containsTerm(text: string, term: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(text);
}

export function suggestSkillsFromProfile(profile: Record<string, any>) {
  const corpus = [
    ...(profile.experiences || []).flatMap((e: any) => [e.jobTitle, e.responsibilities, ...(e.technologiesUsed || []), ...(e.toolsUsed || [])]),
    ...(profile.projects || []).flatMap((p: any) => [p.name, p.description, ...(p.technologies || []), ...(p.tools || [])]),
    profile.summary?.detailedSummary || profile.summary?.shortSummary || '',
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const existing = new Set((profile.skills || []).map((s: any) => String(s.name || '').toLowerCase()));
  const suggestions: { name: string; reason: string }[] = [];

  for (const term of KNOWN_TECH_TERMS) {
    if (containsTerm(corpus, term) && !existing.has(term)) {
      suggestions.push({
        name: term
          .split(' ')
          .map((w) => (w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
          .join(' '),
        reason: 'Detected directly in your saved experience or projects',
      });
    }
  }

  return {
    provider: 'local-engine' as const,
    suggestions: suggestions.slice(0, 15),
    note: 'Suggestions are extracted strictly from text you already entered in your profile.',
  };
}

export function analyzeResume(content: Record<string, any>) {
  const issues: { severity: 'high' | 'medium' | 'low'; area: string; message: string }[] = [];
  let score = 100;

  const pi = content.personalInfo || {};
  if (!pi.email) { issues.push({ severity: 'high', area: 'Contact', message: 'Missing email address.' }); score -= 12; }
  if (!pi.mobile) { issues.push({ severity: 'medium', area: 'Contact', message: 'Consider adding a phone number for recruiter outreach.' }); score -= 6; }
  if (!pi.professionalTitle) { issues.push({ severity: 'medium', area: 'Header', message: 'Add a clear target job title beneath your name.' }); score -= 8; }

  const sumText = content.summary?.detailedSummary || content.summary?.shortSummary || '';
  if (!sumText || sumText.length < 40) {
    issues.push({ severity: 'medium', area: 'Summary', message: 'Add a 2–4 sentence professional summary highlighting your focus.' });
    score -= 10;
  }

  const exps = content.experiences || [];
  if (exps.length === 0) {
    issues.push({ severity: 'high', area: 'Experience', message: 'No work experience entries found.' });
    score -= 20;
  } else {
    const missingDates = exps.filter((e: any) => !e.startYear).length;
    if (missingDates > 0) {
      issues.push({ severity: 'medium', area: 'Experience', message: `${missingDates} experience item(s) are missing a start year.` });
      score -= 6;
    }
    const noBullets = exps.filter((e: any) => !(e.achievements?.length || e.customBullets?.length || e.responsibilities)).length;
    if (noBullets > 0) {
      issues.push({ severity: 'medium', area: 'Experience', message: `${noBullets} role(s) have no achievements or responsibilities listed.` });
      score -= 8;
    }
  }

  const skills = content.skills || [];
  if (skills.length < 5) {
    issues.push({ severity: 'medium', area: 'Skills', message: 'Include at least 5–12 relevant skills for stronger ATS parsing.' });
    score -= 8;
  }

  if (!(content.education || []).length) {
    issues.push({ severity: 'low', area: 'Education', message: 'Education section is empty.' });
    score -= 5;
  }

  if (!pi.linkedinUrl && !pi.portfolioUrl && !pi.githubUrl) {
    issues.push({ severity: 'low', area: 'Links', message: 'Adding a LinkedIn, GitHub, or portfolio link strengthens trust.' });
    score -= 4;
  }

  return {
    provider: 'local-engine' as const,
    atsScore: Math.max(0, Math.min(100, score)),
    issues,
    strengths: [
      exps.length > 0 ? `${exps.length} work experience entry(ies) documented.` : '',
      skills.length >= 6 ? `${skills.length} skills indexed for keyword matching.` : '',
      (content.projects || []).length > 0 ? `${content.projects.length} project(s) showcase practical impact.` : '',
      (content.certifications || []).length > 0 ? `${content.certifications.length} certification(s) verified.` : '',
    ].filter(Boolean),
  };
}

export function matchJobDescription(profile: Record<string, any>, jobText: string, jobTitle?: string) {
  const jdLower = jobText.toLowerCase();

  // Extract keywords from curated known terms + frequent non-stopword tokens
  const extractedSet = new Set<string>();
  for (const term of KNOWN_TECH_TERMS) {
    if (containsTerm(jdLower, term)) extractedSet.add(term);
  }

  const words = jdLower
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^[.,-]+|[.,-]+$/g, ''))
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  const freq: Record<string, number> = {};
  for (const w of words) freq[w] = (freq[w] || 0) + 1;
  const topWords = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([w]) => w);
  topWords.forEach((w) => extractedSet.add(w));

  const extractedKeywords = Array.from(extractedSet).slice(0, 24);

  // Build user verified text corpus
  const userSkills = (profile.skills || []).map((s: any) => String(s.name || '').toLowerCase());
  const fullProfileText = [
    ...userSkills,
    profile.summary?.detailedSummary || '',
    profile.summary?.shortSummary || '',
    ...(profile.experiences || []).flatMap((e: any) => [
      e.jobTitle, e.responsibilities, e.businessImpact,
      ...(e.achievements || []), ...(e.technologiesUsed || []), ...(e.toolsUsed || []),
    ]),
    ...(profile.projects || []).flatMap((p: any) => [
      p.name, p.description, ...(p.technologies || []), ...(p.achievements || []),
    ]),
    ...(profile.certifications || []).map((c: any) => c.name),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const kw of extractedKeywords) {
    if (containsTerm(fullProfileText, kw)) matchedSkills.push(kw);
    else missingSkills.push(kw);
  }

  const score = extractedKeywords.length
    ? Math.round((matchedSkills.length / extractedKeywords.length) * 100)
    : 50;

  const relevantExperienceIds = (profile.experiences || [])
    .filter((e: any) => {
      const eText = [e.jobTitle, e.responsibilities, ...(e.achievements || []), ...(e.technologiesUsed || [])]
        .filter(Boolean).join(' ').toLowerCase();
      return extractedKeywords.some((kw) => eText.includes(kw));
    })
    .map((e: any) => e.id);

  const relevantProjectIds = (profile.projects || [])
    .filter((p: any) => {
      const pText = [p.name, p.description, ...(p.technologies || [])].filter(Boolean).join(' ').toLowerCase();
      return extractedKeywords.some((kw) => pText.includes(kw));
    })
    .map((p: any) => p.id);

  const pi = profile.personalInfo || {};
  const verifiedSkillsTop = matchedSkills.slice(0, 6);
  const recommendedSummary = `${pi.professionalTitle || 'Professional'}${jobTitle ? ` targeting ${jobTitle}` : ''}${
    verifiedSkillsTop.length ? ` with verified experience in ${verifiedSkillsTop.join(', ')}` : ''
  }. Review and edit this draft to ensure it reflects your exact career goals.`;

  return {
    provider: 'local-engine' as const,
    score,
    extractedKeywords,
    matchedSkills,
    missingSkills,
    relevantExperienceIds,
    relevantProjectIds,
    recommendedSummary,
    explanations: [
      `Matched ${matchedSkills.length} of ${extractedKeywords.length} extracted job keywords against your verified profile.`,
      `Identified ${relevantExperienceIds.length} relevant experience role(s) and ${relevantProjectIds.length} aligned project(s).`,
      'Missing keywords are shown transparently so you only add skills you genuinely possess.',
    ],
    atsTips: [
      'Mirror exact phrasing from the job description where it accurately describes your real work.',
      'Feature the highlighted relevant experiences and projects near the top of your tailored CV.',
      'Never add missing skills unless you have genuine experience with them.',
    ],
  };
}
