import type { UserProfileData } from '@shared/types';

/**
 * Preview-only sample persona used strictly for template gallery thumbnails
 * and the marketing landing page showcase. Never stored into user accounts.
 */
const SAMPLE_AVATAR_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#334155"/>
          <stop offset="100%" stop-color="#0F172A"/>
        </linearGradient>
      </defs>
      <rect width="160" height="160" fill="url(#bg)"/>
      <circle cx="132" cy="30" r="34" fill="rgba(255,255,255,0.09)"/>
      <circle cx="24" cy="140" r="42" fill="rgba(255,255,255,0.06)"/>
      <circle cx="80" cy="63" r="27" fill="#F1D3BA"/>
      <path d="M52 60c0-20 12-31 28-31s28 11 28 31c-6-9-15-14-28-14s-22 5-28 14z" fill="#1E293B"/>
      <path d="M30 156c4-32 23-47 50-47s46 15 50 47H30z" fill="#475569"/>
      <path d="M66 111l14 22 14-22" fill="#FFFFFF"/>
    </svg>`
  );

export const SAMPLE_PREVIEW_PROFILE: UserProfileData = {
  personalInfo: {
    firstName: 'Aarav',
    lastName: 'Mehta',
    displayName: 'Aarav Mehta',
    profilePhoto: SAMPLE_AVATAR_SVG,
    professionalTitle: 'Staff Product Engineer & Architecture Lead',
    currentDesignation: 'Staff Product Engineer',
    currentCompany: 'NovaGrid Systems',
    email: 'aarav.mehta@example.com',
    mobile: '+1 (415) 555-0194',
    city: 'San Francisco',
    state: 'CA',
    country: 'United States',
    linkedinUrl: 'linkedin.com/in/aaravmehta',
    githubUrl: 'github.com/aaravmehta',
    portfolioUrl: 'aaravmehta.dev',
    otherSocials: [],
    hiddenFields: [],
  },
  summary: {
    id: 'default',
    label: 'Primary Summary',
    headline: 'Building resilient distributed web platforms at scale',
    shortSummary:
      'Product-minded Staff Engineer with 9+ years designing high-throughput cloud platforms, real-time collaborative editors, and accessible design systems.',
    detailedSummary:
      'Product-minded Staff Engineer with 9+ years leading architecture across SaaS platforms serving 4M+ monthly active users. Proven track record shipping low-latency web systems, mentoring engineering teams, and aligning technical roadmaps with measurable revenue growth.',
    keyStrengths: ['Distributed Systems', 'React & TypeScript', 'Cloud Architecture', 'Technical Leadership'],
    yearsOfExperience: '9+ Years',
    industry: 'SaaS & Cloud Infrastructure',
    careerLevel: 'Staff / Lead',
    isDefault: true,
  },
  summaryVersions: [],
  experiences: [
    {
      id: 'exp-1',
      companyName: 'NovaGrid Systems',
      jobTitle: 'Staff Product Engineer',
      employmentType: 'Full-time',
      location: 'San Francisco, CA',
      workArrangement: 'Hybrid',
      startMonth: 'March',
      startYear: '2022',
      currentlyWorking: true,
      responsibilities: 'Architected the multi-region real-time canvas engine powering enterprise document workflows.',
      achievements: [
        'Reduced PDF export latency by 62% by introducing pooled headless rendering workers.',
        'Led a cross-functional squad of 11 engineers delivering a modular design system used across 6 products.',
        'Improved core web vitals LCP from 3.4s to 1.1s, lifting trial-to-paid conversion by 14%.',
      ],
      projectContributions: [],
      technologiesUsed: ['TypeScript', 'React', 'Node.js', 'MongoDB', 'Kubernetes'],
      toolsUsed: ['GitHub Actions', 'Datadog', 'Figma'],
      teamSize: '11',
      promotions: [],
      customBullets: [],
    },
    {
      id: 'exp-2',
      companyName: 'Helios Cloud',
      jobTitle: 'Senior Software Engineer',
      employmentType: 'Full-time',
      location: 'Seattle, WA',
      workArrangement: 'Remote',
      startMonth: 'June',
      startYear: '2019',
      endMonth: 'February',
      endYear: '2022',
      responsibilities: 'Owned authentication, RBAC billing APIs, and analytics dashboards for B2B customers.',
      achievements: [
        'Scaled REST API gateway to 45K req/min with 99.98% uptime across three availability zones.',
        'Implemented OAuth 2.0 / OpenID Connect SSO for 120+ enterprise accounts.',
      ],
      projectContributions: [],
      technologiesUsed: ['Node.js', 'PostgreSQL', 'Redis', 'Docker', 'AWS'],
      toolsUsed: ['Terraform', 'Jira'],
      promotions: [],
      customBullets: [],
    },
  ],
  education: [
    {
      id: 'edu-1',
      institutionName: 'Carnegie Mellon University',
      degree: 'M.S. in Computer Science',
      specialization: 'Distributed Systems',
      startDate: '2015',
      endDate: '2017',
      cgpa: '3.9 / 4.0',
      location: 'Pittsburgh, PA',
      relevantCoursework: ['Cloud Computing', 'Human-Computer Interaction'],
      achievements: ['Graduate Research Fellowship'],
    },
  ],
  skills: [
    { id: 's1', name: 'TypeScript', category: 'Programming Languages', proficiencyLevel: 'Expert', proficiencyPercent: 95 },
    { id: 's2', name: 'React & Vite', category: 'Frameworks & Libraries', proficiencyLevel: 'Expert', proficiencyPercent: 96 },
    { id: 's3', name: 'Node.js & Express', category: 'Frameworks & Libraries', proficiencyLevel: 'Expert', proficiencyPercent: 92 },
    { id: 's4', name: 'MongoDB & SQL', category: 'Databases', proficiencyLevel: 'Advanced', proficiencyPercent: 86 },
    { id: 's5', name: 'AWS & Docker', category: 'Cloud Platforms', proficiencyLevel: 'Advanced', proficiencyPercent: 84 },
    { id: 's6', name: 'System Design', category: 'Domain Expertise', proficiencyLevel: 'Expert', proficiencyPercent: 93 },
    { id: 's7', name: 'UI/UX Systems', category: 'Design Tools', proficiencyLevel: 'Advanced', proficiencyPercent: 82 },
    { id: 's8', name: 'Team Mentorship', category: 'Management Skills', proficiencyLevel: 'Expert', proficiencyPercent: 90 },
  ],
  projects: [
    {
      id: 'p1',
      name: 'PulseRender PDF Engine',
      role: 'Creator & Lead Maintainer',
      description: 'Open-source HTML-to-PDF microservice supporting live Google Fonts and print-safe CSS pagination.',
      technologies: ['TypeScript', 'Puppeteer', 'Docker'],
      tools: [],
      responsibilities: [],
      achievements: ['2,400+ GitHub stars and adopted by 18 SaaS teams.'],
      screenshots: [],
      keyResults: [],
    },
  ],
  certifications: [
    { id: 'c1', name: 'AWS Certified Solutions Architect', issuingOrganization: 'Amazon Web Services', issueDate: '2023' },
    { id: 'c2', name: 'Certified Kubernetes Administrator', issuingOrganization: 'CNCF', issueDate: '2022' },
  ],
  achievements: [
    { id: 'a1', title: 'Engineering Excellence Award', issuingOrganization: 'NovaGrid Systems', date: '2024', description: 'Recognized for halving platform infrastructure cost.' },
  ],
  languages: [
    { id: 'l1', language: 'English', overallProficiency: 'Native', native: true },
    { id: 'l2', language: 'Hindi', overallProficiency: 'Fluent', native: true },
    { id: 'l3', language: 'Spanish', overallProficiency: 'Conversational' },
  ],
  additionalSections: {
    publications: [
      {
        id: 'pub1',
        title: 'Deterministic Pagination for Browser-Based Document Editors',
        organization: 'ACM Queue',
        startDate: '2024',
        bullets: [],
        tags: ['Web', 'Typography'],
      },
    ],
  },
  customSections: [],
};

export function createEmptyProfile(seed?: { firstName?: string; lastName?: string; email?: string }): UserProfileData {
  return {
    personalInfo: {
      firstName: seed?.firstName || '',
      lastName: seed?.lastName || '',
      email: seed?.email || '',
      otherSocials: [],
      hiddenFields: [],
    },
    summary: {
      id: 'default',
      label: 'Primary Summary',
      keyStrengths: [],
      isDefault: true,
    },
    summaryVersions: [],
    experiences: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
    languages: [],
    additionalSections: {},
    customSections: [],
  };
}
