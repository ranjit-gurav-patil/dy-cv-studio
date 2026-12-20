import type { AdditionalSectionKey, TemplateCategorySlug, SectionConfigItem } from '../types';

export interface TemplateCategoryMeta {
  slug: TemplateCategorySlug;
  label: string;
  description: string;
  count: number;
  accent: string;
}

export const TEMPLATE_CATEGORIES: TemplateCategoryMeta[] = [
  { slug: 'classic-professional', label: 'Classic Professional', description: 'Timeless formal designs trusted by Fortune 500 recruiters', count: 15, accent: '#1E3A5F' },
  { slug: 'modern-corporate', label: 'Modern Corporate', description: 'Balanced executive clarity with crisp structural hierarchy', count: 15, accent: '#6558F5' },
  { slug: 'minimalist', label: 'Minimalist', description: 'Airy typography-driven layouts with generous whitespace', count: 10, accent: '#334155' },
  { slug: 'executive-leadership', label: 'Executive & Leadership', description: 'Commanding presence for directors, VPs, and C-suite leaders', count: 10, accent: '#0F172A' },
  { slug: 'creative-designer', label: 'Creative & Designer', description: 'Expressive grids, visual rhythm, and curated color stories', count: 10, accent: '#9875FF' },
  { slug: 'technical-developer', label: 'Technical & Developer', description: 'Structured stack matrices built for engineers and architects', count: 10, accent: '#0891B2' },
  { slug: 'academic-research', label: 'Academic & Research', description: 'Publication-ready formats for scholars, PhDs, and faculty', count: 10, accent: '#4C1D95' },
  { slug: 'fresher-graduate', label: 'Fresher & Graduate', description: 'Education, projects, and potential placed front and center', count: 10, accent: '#059669' },
  { slug: 'elegant-premium', label: 'Elegant & Premium', description: 'Refined editorial frames with signature serif craftsmanship', count: 5, accent: '#B45309' },
  { slug: 'international-ats', label: 'International & ATS-Friendly', description: '100% linear, parser-verified global hiring layouts', count: 5, accent: '#2563EB' },
  { slug: 'us-ats-executive', label: 'US ATS & Executive', description: 'Silicon Valley, Wall Street & Fortune 500 color-accented ATS layouts', count: 20, accent: '#1D4ED8' },
  { slug: 'uk-commonwealth', label: 'UK & Commonwealth', description: 'London City, Oxbridge, Big-4 UK, Toronto & Sydney CV standards', count: 15, accent: '#0F766E' },
  { slug: 'european-global', label: 'European & Global', description: 'Swiss, German, Nordic, French, Dutch, Dubai & APAC designs', count: 15, accent: '#7C3AED' },
  { slug: 'data-charts', label: 'Data & Visual Charts', description: 'Live Radar, Donut, Gauge, Horizontal Bar & Domain Allocation charts', count: 15, accent: '#0891B2' },
  { slug: 'horizontal-landscape', label: 'Horizontal / Landscape', description: 'Wide 16:9-style A4/Letter landscape portfolio & executive layouts', count: 15, accent: '#E11D48' },
];

export const SKILL_CATEGORIES = [
  'Technical Skills',
  'Programming Languages',
  'Frameworks & Libraries',
  'Databases',
  'Cloud Platforms',
  'DevOps Tools',
  'Development Tools',
  'Design Tools',
  'Business Skills',
  'Management Skills',
  'Soft Skills',
  'Communication Skills',
  'Domain Expertise',
  'Industry-Specific Skills',
  'Other',
];

export interface AdditionalSectionMeta {
  key: AdditionalSectionKey;
  label: string;
  description: string;
  titlePlaceholder: string;
  orgPlaceholder: string;
  defaultPlacement: 'main' | 'sidebar';
}

export const ADDITIONAL_SECTIONS_META: AdditionalSectionMeta[] = [
  { key: 'internships', label: 'Internships', description: 'Industrial training & internship roles', titlePlaceholder: 'Software Engineering Intern', orgPlaceholder: 'Company Name', defaultPlacement: 'main' },
  { key: 'freelance', label: 'Freelance Experience', description: 'Independent consulting & client engagements', titlePlaceholder: 'Freelance Product Designer', orgPlaceholder: 'Client / Self-Employed', defaultPlacement: 'main' },
  { key: 'volunteering', label: 'Volunteering', description: 'Non-profit & community service', titlePlaceholder: 'Volunteer Mentor', orgPlaceholder: 'Organization Name', defaultPlacement: 'sidebar' },
  { key: 'publications', label: 'Publications', description: 'Articles, books, journals, and essays', titlePlaceholder: 'Publication Title', orgPlaceholder: 'Journal / Publisher', defaultPlacement: 'main' },
  { key: 'researchPapers', label: 'Research Papers', description: 'Academic & peer-reviewed papers', titlePlaceholder: 'Paper Title', orgPlaceholder: 'Conference / Journal', defaultPlacement: 'main' },
  { key: 'patents', label: 'Patents', description: 'Filed or granted intellectual property', titlePlaceholder: 'Patent Title', orgPlaceholder: 'Patent Office / Number', defaultPlacement: 'main' },
  { key: 'conferences', label: 'Conferences', description: 'Industry & academic conferences attended', titlePlaceholder: 'Conference Name', orgPlaceholder: 'Host Organization', defaultPlacement: 'sidebar' },
  { key: 'workshops', label: 'Workshops', description: 'Hands-on workshops conducted or completed', titlePlaceholder: 'Workshop Title', orgPlaceholder: 'Organizer', defaultPlacement: 'sidebar' },
  { key: 'memberships', label: 'Professional Memberships', description: 'Associations & societies', titlePlaceholder: 'Senior Member', orgPlaceholder: 'IEEE / ACM / Body', defaultPlacement: 'sidebar' },
  { key: 'licenses', label: 'Licenses', description: 'Statutory & practice licenses', titlePlaceholder: 'License Name', orgPlaceholder: 'Issuing Authority', defaultPlacement: 'sidebar' },
  { key: 'trainingPrograms', label: 'Training Programs', description: 'Bootcamps & corporate training', titlePlaceholder: 'Program Name', orgPlaceholder: 'Institute / Vendor', defaultPlacement: 'main' },
  { key: 'courses', label: 'Courses', description: 'Online & continuing education courses', titlePlaceholder: 'Course Title', orgPlaceholder: 'Platform / University', defaultPlacement: 'sidebar' },
  { key: 'leadership', label: 'Leadership Experience', description: 'Boards, committees, and lead roles', titlePlaceholder: 'Chapter President', orgPlaceholder: 'Organization', defaultPlacement: 'main' },
  { key: 'mentorship', label: 'Mentorship', description: 'Coaching & mentoring initiatives', titlePlaceholder: 'Technical Mentor', orgPlaceholder: 'Program / Platform', defaultPlacement: 'sidebar' },
  { key: 'extracurricular', label: 'Extracurricular Activities', description: 'Clubs, sports, and student activities', titlePlaceholder: 'Team Captain', orgPlaceholder: 'Club / University', defaultPlacement: 'sidebar' },
  { key: 'hobbies', label: 'Hobbies & Interests', description: 'Personal pursuits that show personality', titlePlaceholder: 'Photography', orgPlaceholder: 'Personal Interest', defaultPlacement: 'sidebar' },
  { key: 'references', label: 'References', description: 'Professional referees upon request or listed', titlePlaceholder: 'Ref. Full Name', orgPlaceholder: 'Title, Company & Contact', defaultPlacement: 'main' },
  { key: 'recommendations', label: 'Recommendations', description: 'Endorsements & short quotes', titlePlaceholder: 'Recommender Name', orgPlaceholder: 'Relationship & Company', defaultPlacement: 'main' },
  { key: 'affiliations', label: 'Professional Affiliations', description: 'Boards, alliances & guilds', titlePlaceholder: 'Affiliate Role', orgPlaceholder: 'Organization', defaultPlacement: 'sidebar' },
  { key: 'militaryService', label: 'Military Service', description: 'Branch, rank, and honorable service', titlePlaceholder: 'Rank / Role', orgPlaceholder: 'Branch of Service', defaultPlacement: 'main' },
  { key: 'teachingExperience', label: 'Teaching Experience', description: 'Lectureships, TA roles, and tutoring', titlePlaceholder: 'Teaching Assistant', orgPlaceholder: 'University / Department', defaultPlacement: 'main' },
  { key: 'speakingEngagements', label: 'Speaking Engagements', description: 'Keynotes, panels, and talks', titlePlaceholder: 'Talk Title', orgPlaceholder: 'Event Name', defaultPlacement: 'main' },
  { key: 'openSource', label: 'Open-Source Contributions', description: 'Maintained repos, PRs, and packages', titlePlaceholder: 'Project / Repo Name', orgPlaceholder: 'GitHub / Foundation', defaultPlacement: 'main' },
  { key: 'community', label: 'Community Contributions', description: 'Meetups, forums, and civic impact', titlePlaceholder: 'Community Organizer', orgPlaceholder: 'Community Group', defaultPlacement: 'sidebar' },
];

export const DEFAULT_SECTION_ORDER: SectionConfigItem[] = [
  { key: 'summary', title: 'Professional Summary', visible: true, placement: 'main', icon: 'User', order: 0 },
  { key: 'experience', title: 'Work Experience', visible: true, placement: 'main', icon: 'Briefcase', order: 1 },
  { key: 'education', title: 'Education', visible: true, placement: 'main', icon: 'GraduationCap', order: 2 },
  { key: 'skills', title: 'Skills', visible: true, placement: 'sidebar', icon: 'Sparkles', order: 3 },
  { key: 'projects', title: 'Projects', visible: true, placement: 'main', icon: 'FolderGit2', order: 4 },
  { key: 'certifications', title: 'Certifications', visible: true, placement: 'sidebar', icon: 'Award', order: 5 },
  { key: 'achievements', title: 'Achievements & Awards', visible: true, placement: 'main', icon: 'Trophy', order: 6 },
  { key: 'languages', title: 'Languages', visible: true, placement: 'sidebar', icon: 'Globe', order: 7 },
];

export interface ColorPalettePreset {
  id: string;
  name: string;
  category: 'Corporate' | 'Modern' | 'Creative' | 'Elegant' | 'Minimal' | 'Tech';
  primary: string;
  secondary: string;
  accent: string;
  headerBackground: string;
  sidebarBackground: string;
  heading: string;
  body: string;
  muted: string;
  border: string;
}

export const COLOR_PALETTES: ColorPalettePreset[] = [
  { id: 'dyson-indigo', name: 'Dysonway Indigo', category: 'Modern', primary: '#6558F5', secondary: '#111827', accent: '#9875FF', headerBackground: '#111827', sidebarBackground: '#F0EDFF', heading: '#111827', body: '#334155', muted: '#64748B', border: '#E2E8F0' },
  { id: 'midnight-gold', name: 'Midnight & Gold', category: 'Elegant', primary: '#0F172A', secondary: '#B45309', accent: '#D97706', headerBackground: '#0F172A', sidebarBackground: '#FBF8F3', heading: '#0F172A', body: '#334155', muted: '#64748B', border: '#E7E0D3' },
  { id: 'oxford-navy', name: 'Oxford Navy', category: 'Corporate', primary: '#1E3A5F', secondary: '#334155', accent: '#3B82F6', headerBackground: '#1E3A5F', sidebarBackground: '#F1F5F9', heading: '#0F172A', body: '#334155', muted: '#64748B', border: '#CBD5E1' },
  { id: 'emerald-exec', name: 'Emerald Executive', category: 'Corporate', primary: '#065F46', secondary: '#0F172A', accent: '#10B981', headerBackground: '#064E3B', sidebarBackground: '#ECFDF5', heading: '#064E3B', body: '#334155', muted: '#64748B', border: '#D1FAE5' },
  { id: 'slate-minimal', name: 'Pure Slate', category: 'Minimal', primary: '#1E293B', secondary: '#475569', accent: '#64748B', headerBackground: '#FFFFFF', sidebarBackground: '#F8FAFC', heading: '#0F172A', body: '#334155', muted: '#64748B', border: '#E2E8F0' },
  { id: 'graphite-noir', name: 'Graphite Noir', category: 'Minimal', primary: '#111111', secondary: '#404040', accent: '#737373', headerBackground: '#111111', sidebarBackground: '#F5F5F5', heading: '#111111', body: '#262626', muted: '#737373', border: '#D4D4D4' },
  { id: 'burgundy-royal', name: 'Royal Burgundy', category: 'Elegant', primary: '#7F1D1D', secondary: '#1F2937', accent: '#B91C1C', headerBackground: '#450A0A', sidebarBackground: '#FEF2F2', heading: '#450A0A', body: '#374151', muted: '#6B7280', border: '#FECACA' },
  { id: 'cyan-architect', name: 'Cyan Architect', category: 'Tech', primary: '#0E7490', secondary: '#0F172A', accent: '#06B6D4', headerBackground: '#083344', sidebarBackground: '#ECFEFF', heading: '#0F172A', body: '#334155', muted: '#64748B', border: '#CFFAFE' },
  { id: 'cobalt-trust', name: 'Cobalt Trust', category: 'Corporate', primary: '#1D4ED8', secondary: '#1E293B', accent: '#60A5FA', headerBackground: '#1E3A8A', sidebarBackground: '#EFF6FF', heading: '#1E293B', body: '#334155', muted: '#64748B', border: '#BFDBFE' },
  { id: 'terracotta-studio', name: 'Terracotta Studio', category: 'Creative', primary: '#C2410C', secondary: '#292524', accent: '#EA580C', headerBackground: '#431407', sidebarBackground: '#FFF7ED', heading: '#292524', body: '#44403C', muted: '#78716C', border: '#FED7AA' },
  { id: 'plum-editorial', name: 'Plum Editorial', category: 'Elegant', primary: '#6B21A8', secondary: '#1E1B4B', accent: '#A855F7', headerBackground: '#3B0764', sidebarBackground: '#FAF5FF', heading: '#1E1B4B', body: '#334155', muted: '#64748B', border: '#E9D5FF' },
  { id: 'forest-pine', name: 'Forest Pine', category: 'Corporate', primary: '#14532D', secondary: '#1C1917', accent: '#22C55E', headerBackground: '#14532D', sidebarBackground: '#F0FDF4', heading: '#14532D', body: '#292524', muted: '#57534E', border: '#BBF7D0' },
  { id: 'teal-horizon', name: 'Teal Horizon', category: 'Modern', primary: '#0F766E', secondary: '#134E4A', accent: '#14B8A6', headerBackground: '#0F766E', sidebarBackground: '#F0FDFA', heading: '#134E4A', body: '#334155', muted: '#64748B', border: '#99F6E4' },
  { id: 'steel-blue', name: 'Steel Blue', category: 'Corporate', primary: '#335C67', secondary: '#1F2937', accent: '#5B8E9B', headerBackground: '#264653', sidebarBackground: '#F0F4F5', heading: '#1F2937', body: '#374151', muted: '#6B7280', border: '#CBD5E1' },
  { id: 'amber-orbital', name: 'Solar Amber', category: 'Creative', primary: '#D97706', secondary: '#111827', accent: '#F59E0B', headerBackground: '#111827', sidebarBackground: '#FFFBEB', heading: '#111827', body: '#374151', muted: '#6B7280', border: '#FDE68A' },
  { id: 'rose-velvet', name: 'Rose Velvet', category: 'Creative', primary: '#9D174D', secondary: '#1F2937', accent: '#EC4899', headerBackground: '#500724', sidebarBackground: '#FDF2F8', heading: '#500724', body: '#374151', muted: '#6B7280', border: '#FBCFE8' },
  { id: 'espresso-luxe', name: 'Espresso Luxe', category: 'Elegant', primary: '#451A03', secondary: '#78350F', accent: '#B45309', headerBackground: '#451A03', sidebarBackground: '#FAF6F0', heading: '#292524', body: '#44403C', muted: '#78716C', border: '#E7E5E4' },
  { id: 'nordic-ice', name: 'Nordic Ice', category: 'Minimal', primary: '#3B5998', secondary: '#1E293B', accent: '#93C5FD', headerBackground: '#F8FAFC', sidebarBackground: '#F1F5F9', heading: '#0F172A', body: '#334155', muted: '#64748B', border: '#E2E8F0' },
  { id: 'terminal-mint', name: 'Terminal Mint', category: 'Tech', primary: '#059669', secondary: '#09090B', accent: '#34D399', headerBackground: '#09090B', sidebarBackground: '#F4F4F5', heading: '#09090B', body: '#27272A', muted: '#71717A', border: '#E4E4E7' },
  { id: 'electric-violet', name: 'Electric Violet', category: 'Creative', primary: '#7C3AED', secondary: '#0F172A', accent: '#C084FC', headerBackground: '#2E1065', sidebarBackground: '#F5F3FF', heading: '#1E1B4B', body: '#334155', muted: '#64748B', border: '#DDD6FE' },
  { id: 'sage-botanical', name: 'Sage Botanical', category: 'Minimal', primary: '#4D7C0F', secondary: '#1F2937', accent: '#84CC16', headerBackground: '#365314', sidebarBackground: '#F7FEE7', heading: '#1F2937', body: '#374151', muted: '#6B7280', border: '#D9F99D' },
  { id: 'crimson-press', name: 'Crimson Press', category: 'Modern', primary: '#BE123C', secondary: '#111827', accent: '#FB7185', headerBackground: '#111827', sidebarBackground: '#FFF1F2', heading: '#111827', body: '#334155', muted: '#64748B', border: '#FECDD3' },
  { id: 'ocean-deep', name: 'Ocean Deep', category: 'Tech', primary: '#0369A1', secondary: '#0C4A6E', accent: '#38BDF8', headerBackground: '#0C4A6E', sidebarBackground: '#F0F9FF', heading: '#0C4A6E', body: '#334155', muted: '#64748B', border: '#BAE6FD' },
  { id: 'warm-taupe', name: 'Warm Taupe', category: 'Elegant', primary: '#57534E', secondary: '#292524', accent: '#A8A29E', headerBackground: '#292524', sidebarBackground: '#F5F5F4', heading: '#1C1917', body: '#44403C', muted: '#78716C', border: '#D6D3D1' },
  { id: 'sapphire-ink', name: 'Sapphire Ink', category: 'Corporate', primary: '#1E40AF', secondary: '#111827', accent: '#818CF8', headerBackground: '#1E3A8A', sidebarBackground: '#EEF2FF', heading: '#1E1B4B', body: '#334155', muted: '#64748B', border: '#C7D2FE' },
  { id: 'carbon-orange', name: 'Carbon & Signal', category: 'Tech', primary: '#EA580C', secondary: '#18181B', accent: '#FB923C', headerBackground: '#18181B', sidebarBackground: '#F4F4F5', heading: '#18181B', body: '#3F3F46', muted: '#71717A', border: '#E4E4E7' },
  { id: 'ivory-serif', name: 'Ivory Classic', category: 'Elegant', primary: '#3730A3', secondary: '#1F2937', accent: '#6366F1', headerBackground: '#FAF9F6', sidebarBackground: '#F3F4F6', heading: '#111827', body: '#374151', muted: '#6B7280', border: '#D1D5DB' },
  { id: 'peacock-teal', name: 'Peacock Teal', category: 'Creative', primary: '#0D9488', secondary: '#1E293B', accent: '#2DD4BF', headerBackground: '#134E4A', sidebarBackground: '#F0FDFA', heading: '#0F172A', body: '#334155', muted: '#64748B', border: '#99F6E4' },
  { id: 'monochrome-pro', name: 'Monochrome Pro', category: 'Minimal', primary: '#000000', secondary: '#333333', accent: '#555555', headerBackground: '#FFFFFF', sidebarBackground: '#FAFAFA', heading: '#000000', body: '#222222', muted: '#666666', border: '#E5E5E5' },
  { id: 'cyber-slate', name: 'Cyber Slate', category: 'Tech', primary: '#4F46E5', secondary: '#0F172A', accent: '#22D3EE', headerBackground: '#0F172A', sidebarBackground: '#F1F5F9', heading: '#0F172A', body: '#334155', muted: '#64748B', border: '#CBD5E1' },
  { id: 'copper-stone', name: 'Copper Stone', category: 'Elegant', primary: '#92400E', secondary: '#1C1917', accent: '#D97706', headerBackground: '#292524', sidebarBackground: '#FEF3C7', heading: '#1C1917', body: '#44403C', muted: '#78716C', border: '#FDE68A' },
  { id: 'arctic-blue', name: 'Arctic Blue', category: 'Modern', primary: '#0284C7', secondary: '#0F172A', accent: '#7DD3FC', headerBackground: '#FFFFFF', sidebarBackground: '#F0F9FF', heading: '#0C4A6E', body: '#334155', muted: '#64748B', border: '#BAE6FD' },
  { id: 'olive-academic', name: 'Olive Academic', category: 'Corporate', primary: '#3F6212', secondary: '#1F2937', accent: '#65A30D', headerBackground: '#FFFFFF', sidebarBackground: '#F7FEE7', heading: '#1F2937', body: '#374151', muted: '#6B7280', border: '#D9F99D' },
  { id: 'magenta-pulse', name: 'Magenta Pulse', category: 'Creative', primary: '#A21CAF', secondary: '#1E1B4B', accent: '#E879F9', headerBackground: '#4A044E', sidebarBackground: '#FDF4FF', heading: '#1E1B4B', body: '#334155', muted: '#64748B', border: '#F5D0FE' },
  { id: 'charcoal-berry', name: 'Charcoal Berry', category: 'Modern', primary: '#881337', secondary: '#18181B', accent: '#E11D48', headerBackground: '#18181B', sidebarBackground: '#FFF1F2', heading: '#18181B', body: '#3F3F46', muted: '#71717A', border: '#E4E4E7' },
  { id: 'deep-aurora', name: 'Deep Aurora', category: 'Modern', primary: '#4338CA', secondary: '#0F172A', accent: '#38BDF8', headerBackground: '#1E1B4B', sidebarBackground: '#EEF2FF', heading: '#0F172A', body: '#334155', muted: '#64748B', border: '#C7D2FE' },
];

export interface GoogleFontEntry {
  family: string;
  category: 'sans-serif' | 'serif' | 'display' | 'handwriting' | 'calligraphy' | 'script' | 'monospace';
  weights: number[];
  previewText?: string;
}

export const GOOGLE_FONTS_CATALOG: GoogleFontEntry[] = [
  // Sans-serif
  { family: 'Inter', category: 'sans-serif', weights: [300, 400, 500, 600, 700, 800] },
  { family: 'Plus Jakarta Sans', category: 'sans-serif', weights: [400, 500, 600, 700, 800] },
  { family: 'DM Sans', category: 'sans-serif', weights: [400, 500, 600, 700] },
  { family: 'Outfit', category: 'sans-serif', weights: [300, 400, 500, 600, 700, 800] },
  { family: 'Roboto', category: 'sans-serif', weights: [300, 400, 500, 700] },
  { family: 'Open Sans', category: 'sans-serif', weights: [300, 400, 500, 600, 700] },
  { family: 'Lato', category: 'sans-serif', weights: [300, 400, 700, 900] },
  { family: 'Montserrat', category: 'sans-serif', weights: [300, 400, 500, 600, 700, 800] },
  { family: 'Poppins', category: 'sans-serif', weights: [300, 400, 500, 600, 700] },
  { family: 'Source Sans 3', category: 'sans-serif', weights: [300, 400, 600, 700] },
  { family: 'Work Sans', category: 'sans-serif', weights: [300, 400, 500, 600, 700] },
  { family: 'Raleway', category: 'sans-serif', weights: [300, 400, 500, 600, 700] },
  { family: 'Nunito Sans', category: 'sans-serif', weights: [300, 400, 600, 700] },
  { family: 'Manrope', category: 'sans-serif', weights: [400, 500, 600, 700, 800] },
  { family: 'IBM Plex Sans', category: 'sans-serif', weights: [300, 400, 500, 600, 700] },
  { family: 'Mulish', category: 'sans-serif', weights: [300, 400, 600, 700] },
  { family: 'Rubik', category: 'sans-serif', weights: [300, 400, 500, 600, 700] },
  { family: 'Karla', category: 'sans-serif', weights: [400, 500, 600, 700] },
  { family: 'Sora', category: 'sans-serif', weights: [400, 500, 600, 700] },
  { family: 'Space Grotesk', category: 'sans-serif', weights: [400, 500, 600, 700] },
  // Serif
  { family: 'Playfair Display', category: 'serif', weights: [400, 500, 600, 700, 800] },
  { family: 'Merriweather', category: 'serif', weights: [300, 400, 700, 900] },
  { family: 'Lora', category: 'serif', weights: [400, 500, 600, 700] },
  { family: 'Libre Baskerville', category: 'serif', weights: [400, 700] },
  { family: 'EB Garamond', category: 'serif', weights: [400, 500, 600, 700] },
  { family: 'Cormorant Garamond', category: 'serif', weights: [400, 500, 600, 700] },
  { family: 'Crimson Pro', category: 'serif', weights: [400, 500, 600, 700] },
  { family: 'Source Serif 4', category: 'serif', weights: [400, 500, 600, 700] },
  { family: 'PT Serif', category: 'serif', weights: [400, 700] },
  { family: 'DM Serif Display', category: 'serif', weights: [400] },
  { family: 'Fraunces', category: 'serif', weights: [400, 500, 600, 700] },
  { family: 'Spectral', category: 'serif', weights: [400, 500, 600, 700] },
  { family: 'Bitter', category: 'serif', weights: [400, 500, 600, 700] },
  // Display
  { family: 'Oswald', category: 'display', weights: [400, 500, 600, 700] },
  { family: 'Bebas Neue', category: 'display', weights: [400] },
  { family: 'Syne', category: 'display', weights: [500, 600, 700, 800] },
  { family: 'Cinzel', category: 'display', weights: [400, 500, 600, 700] },
  { family: 'Anton', category: 'display', weights: [400] },
  { family: 'Archivo Black', category: 'display', weights: [400] },
  { family: 'Abril Fatface', category: 'display', weights: [400] },
  // Handwriting
  { family: 'Caveat', category: 'handwriting', weights: [400, 500, 600, 700] },
  { family: 'Dancing Script', category: 'handwriting', weights: [400, 500, 600, 700] },
  { family: 'Patrick Hand', category: 'handwriting', weights: [400] },
  { family: 'Kalam', category: 'handwriting', weights: [300, 400, 700] },
  // Calligraphy
  { family: 'Great Vibes', category: 'calligraphy', weights: [400] },
  { family: 'Pinyon Script', category: 'calligraphy', weights: [400] },
  { family: 'Tangerine', category: 'calligraphy', weights: [400, 700] },
  // Elegant Script
  { family: 'Allura', category: 'script', weights: [400] },
  { family: 'Sacramento', category: 'script', weights: [400] },
  { family: 'Pacifico', category: 'script', weights: [400] },
  { family: 'Alex Brush', category: 'script', weights: [400] },
  // Monospace
  { family: 'JetBrains Mono', category: 'monospace', weights: [400, 500, 600, 700] },
  { family: 'Fira Code', category: 'monospace', weights: [400, 500, 600, 700] },
  { family: 'IBM Plex Mono', category: 'monospace', weights: [400, 500, 600, 700] },
  { family: 'Source Code Pro', category: 'monospace', weights: [400, 500, 600, 700] },
  { family: 'Space Mono', category: 'monospace', weights: [400, 700] },
];

export const APP_COUNTRIES = [
  'United States', 'United Kingdom', 'India', 'Canada', 'Australia', 'Germany', 'France',
  'Singapore', 'Netherlands', 'Ireland', 'United Arab Emirates', 'Japan', 'Sweden', 'Switzerland',
  'Spain', 'Italy', 'Brazil', 'New Zealand', 'South Africa', 'Poland', 'Other',
];

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const EMPLOYMENT_TYPES = [
  'Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Apprenticeship', 'Self-employed',
];
