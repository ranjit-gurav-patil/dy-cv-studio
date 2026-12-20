// ==============================================================================
// Dysonway CV Studio — Shared Domain Types
// ==============================================================================

export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'suspended';
export type PaperSize = 'A4' | 'LETTER';
export type SkillDisplayStyle = 'tags' | 'bars' | 'percentages' | 'dots' | 'grouped-list' | 'compact-inline';
export type PhotoShape = 'circle' | 'square' | 'rounded' | 'none';
export type PhotoAlignment = 'left' | 'center' | 'right';
export type SidebarPosition = 'left' | 'right' | 'none';
export type ColumnLayout = 'single' | 'two' | 'three';
export type DividerStyle = 'solid' | 'dashed' | 'dotted' | 'double' | 'none';
export type BulletStyle = 'disc' | 'circle' | 'square' | 'dash' | 'arrow' | 'check' | 'none';
export type IconStyle = 'minimal' | 'filled' | 'outlined' | 'none';
export type HeaderLayoutVariant =
  | 'centered'
  | 'left-clean'
  | 'split-contact'
  | 'full-banner'
  | 'sidebar-embedded'
  | 'monogram-box'
  | 'asymmetric-photo'
  | 'terminal-bar'
  | 'diagonal-accent'
  | 'editorial-masthead'
  | 'floating-card'
  | 'minimal-boxed'
  | 'arch-wave'
  | 'gradient-hero'
  | 'duotone-split'
  | 'ribbon-banner';

export type VisualGeometry =
  | 'standard'
  | 'floating-sheet'
  | 'floating-sidebar'
  | 'bento-cards'
  | 'swiss-rail'
  | 'timeline-spine'
  | 'magazine-quote'
  | 'top-kpi-strip'
  | 'framed-crest'
  | 'ribbon-numbered'
  | 'broadsheet-cols'
  | 'dark-sidebar-bleed'
  | 'inset-panel'
  | 'offset-accent-bar';

export type GraphicAccent =
  | 'none'
  | 'wave-bottom'
  | 'arch-curve'
  | 'diagonal-slash'
  | 'concentric-rings'
  | 'corner-geo'
  | 'gradient-orbs'
  | 'dot-cluster'
  | 'top-stripe-multi'
  | 'side-notch'
  | 'diamond-frame'
  | 'blueprint-grid';

export type EntryStyleVariant =
  | 'clean'
  | 'elevated-card'
  | 'left-accent-card'
  | 'outlined-card'
  | 'date-column'
  | 'timeline-node'
  | 'compact-ruled'
  | 'tinted-band';

export type HeadingStyleVariant =
  | 'underline'
  | 'double-rule'
  | 'left-bar'
  | 'pill-tag'
  | 'numbered'
  | 'boxed-filled'
  | 'small-caps-rule'
  | 'icon-badge'
  | 'dotted-tail'
  | 'clean-uppercase';

export type LayoutArchetype =
  | 'classic-centered'
  | 'classic-left-rule'
  | 'split-header-two-col'
  | 'sidebar-left-full'
  | 'sidebar-right-full'
  | 'executive-monogram'
  | 'modern-card-blocks'
  | 'timeline-vertical'
  | 'minimal-editorial'
  | 'creative-diagonal'
  | 'creative-magazine'
  | 'tech-terminal'
  | 'tech-grid-bento'
  | 'academic-cv'
  | 'fresher-highlight'
  | 'elegant-framed'
  | 'ats-ultra-clean'
  | 'compact-two-tone'
  | 'three-column-modern'
  | 'ribbon-accent'
  | 'photo-hero-banner'
  | 'newspaper-ruled'
  | 'nordic-airy'
  | 'geometric-corner'
  | 'bold-block-header';

export type TemplateCategorySlug =
  | 'classic-professional'
  | 'modern-corporate'
  | 'minimalist'
  | 'executive-leadership'
  | 'creative-designer'
  | 'technical-developer'
  | 'academic-research'
  | 'fresher-graduate'
  | 'elegant-premium'
  | 'international-ats'
  | 'us-ats-executive'
  | 'uk-commonwealth'
  | 'european-global'
  | 'data-charts'
  | 'horizontal-landscape';

export type PageOrientation = 'portrait' | 'landscape';
export type ChartVariant = 'none' | 'radar' | 'donut' | 'gauges' | 'hbar' | 'stacked';

export interface ChartDataPoint {
  label: string;
  value: number; // 0-100
  color?: string;
}

export interface ChartConfig {
  enabled: boolean;
  variant: ChartVariant;
  title?: string;
  placement?: 'sidebar' | 'main' | 'top';
  showLegend?: boolean;
  customData?: ChartDataPoint[]; // If empty, auto-derives from user's skills/languages!
}

export type ATSClassification = 'ATS-Optimized' | 'ATS-Friendly' | 'Creative / Visual';

export type CustomFieldType =
  | 'text'
  | 'long-text'
  | 'number'
  | 'date'
  | 'url'
  | 'email'
  | 'select'
  | 'multi-select'
  | 'checkbox'
  | 'repeatable-list'
  | 'rich-text';

export interface SocialLinkItem {
  id: string;
  platform: string;
  label?: string;
  url: string;
}

export interface PersonalInfo {
  firstName: string;
  middleName?: string;
  lastName: string;
  displayName?: string;
  profilePhoto?: string;
  professionalTitle?: string;
  currentDesignation?: string;
  currentCompany?: string;
  email: string;
  mobile?: string;
  alternatePhone?: string;
  whatsapp?: string;
  country?: string;
  state?: string;
  city?: string;
  fullAddress?: string;
  postalCode?: string;
  website?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  behanceUrl?: string;
  dribbbleUrl?: string;
  stackOverflowUrl?: string;
  twitterUrl?: string;
  blogUrl?: string;
  otherSocials: SocialLinkItem[];
  dateOfBirth?: string;
  nationality?: string;
  workAuthorization?: string;
  preferredWorkLocation?: string;
  preferredWorkArrangement?: 'Remote' | 'Hybrid' | 'On-site' | 'Any' | '';
  drivingLicense?: string;
  hiddenFields: string[];
}

export interface SummaryVersion {
  id: string;
  label: string;
  headline?: string;
  shortSummary?: string;
  detailedSummary?: string;
  careerObjective?: string;
  keyStrengths: string[];
  yearsOfExperience?: string;
  industry?: string;
  careerLevel?: string;
  isDefault?: boolean;
}

export interface WorkRoleProgression {
  id: string;
  title: string;
  startMonth?: string;
  startYear?: string;
  endMonth?: string;
  endYear?: string;
  current?: boolean;
  description?: string;
  achievements: string[];
}

export interface ExperienceItem {
  id: string;
  companyName: string;
  companyLogo?: string;
  jobTitle: string;
  employmentType?: string;
  industry?: string;
  location?: string;
  workArrangement?: 'Remote' | 'Hybrid' | 'On-site' | '';
  startMonth?: string;
  startYear?: string;
  endMonth?: string;
  endYear?: string;
  currentlyWorking?: boolean;
  companyWebsite?: string;
  reportingManager?: string;
  responsibilities?: string;
  achievements: string[];
  projectContributions: string[];
  technologiesUsed: string[];
  toolsUsed: string[];
  teamSize?: string;
  promotions: WorkRoleProgression[];
  businessImpact?: string;
  customBullets: string[];
  featured?: boolean;
  hidden?: boolean;
}

export interface EducationItem {
  id: string;
  institutionName: string;
  institutionLogo?: string;
  degree: string;
  course?: string;
  specialization?: string;
  educationLevel?: string;
  startDate?: string;
  endDate?: string;
  currentlyStudying?: boolean;
  grade?: string;
  cgpa?: string;
  percentage?: string;
  maxGrade?: string;
  university?: string;
  location?: string;
  relevantCoursework: string[];
  achievements: string[];
  description?: string;
  website?: string;
  featured?: boolean;
  hidden?: boolean;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  proficiencyLevel?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | 'Master' | '';
  proficiencyPercent?: number;
  yearsOfExperience?: string;
  lastUsed?: string;
  priority?: number;
  certification?: string;
  displayStyle?: SkillDisplayStyle;
  hidden?: boolean;
}

export interface ProjectItem {
  id: string;
  name: string;
  description?: string;
  role?: string;
  clientOrCompany?: string;
  projectUrl?: string;
  githubUrl?: string;
  startDate?: string;
  endDate?: string;
  technologies: string[];
  tools: string[];
  teamSize?: string;
  responsibilities: string[];
  achievements: string[];
  screenshots: string[];
  projectType?: string;
  industry?: string;
  keyResults: string[];
  featured?: boolean;
  hidden?: boolean;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuingOrganization: string;
  credentialId?: string;
  credentialUrl?: string;
  issueDate?: string;
  expirationDate?: string;
  neverExpires?: boolean;
  attachmentUrl?: string;
  description?: string;
  hidden?: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  issuingOrganization?: string;
  date?: string;
  description?: string;
  category?: string;
  supportingUrl?: string;
  attachmentUrl?: string;
  hidden?: boolean;
}

export interface LanguageItem {
  id: string;
  language: string;
  speaking?: string;
  reading?: string;
  writing?: string;
  overallProficiency?: string;
  native?: boolean;
  hidden?: boolean;
}

export interface GenericEntryItem {
  id: string;
  title: string;
  subtitle?: string;
  organization?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  current?: boolean;
  url?: string;
  identifier?: string;
  description?: string;
  bullets: string[];
  tags: string[];
  hidden?: boolean;
}

export type AdditionalSectionKey =
  | 'internships'
  | 'freelance'
  | 'volunteering'
  | 'publications'
  | 'researchPapers'
  | 'patents'
  | 'conferences'
  | 'workshops'
  | 'memberships'
  | 'licenses'
  | 'trainingPrograms'
  | 'courses'
  | 'leadership'
  | 'mentorship'
  | 'extracurricular'
  | 'hobbies'
  | 'references'
  | 'recommendations'
  | 'affiliations'
  | 'militaryService'
  | 'teachingExperience'
  | 'speakingEngagements'
  | 'openSource'
  | 'community';

export interface CustomFieldDefinition {
  id: string;
  label: string;
  type: CustomFieldType;
  value: unknown;
  options?: string[];
  placeholder?: string;
  required?: boolean;
}

export interface CustomSection {
  id: string;
  title: string;
  icon?: string;
  description?: string;
  placement?: 'main' | 'sidebar';
  hidden?: boolean;
  featured?: boolean;
  fields: CustomFieldDefinition[];
  entries: GenericEntryItem[];
}

export interface SectionConfigItem {
  key: string;
  title: string;
  visible: boolean;
  featured?: boolean;
  placement: 'main' | 'sidebar';
  icon?: string;
  order: number;
}

export interface UserProfileData {
  personalInfo: PersonalInfo;
  summary: SummaryVersion;
  summaryVersions: SummaryVersion[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  languages: LanguageItem[];
  additionalSections: Partial<Record<AdditionalSectionKey, GenericEntryItem[]>>;
  customSections: CustomSection[];
  sectionMeta?: Record<string, { customTitle?: string; hidden?: boolean; featured?: boolean }>;
  completionPercentage?: number;
}

export interface TextRoleStyle {
  fontFamily: string;
  fontSize: number; // pt
  fontWeight: number;
  italic?: boolean;
  letterSpacing?: number; // em * 100 or px
  lineHeight?: number;
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  textDecoration?: 'none' | 'underline' | 'line-through';
}

export interface TypographyConfig {
  name: TextRoleStyle;
  heading: TextRoleStyle;
  subheading: TextRoleStyle;
  sectionHeading: TextRoleStyle;
  jobTitle: TextRoleStyle;
  companyName: TextRoleStyle;
  body: TextRoleStyle;
  date: TextRoleStyle;
}

export interface ColorConfig {
  primary: string;
  secondary: string;
  accent: string;
  heading: string;
  body: string;
  muted: string;
  border: string;
  divider: string;
  link: string;
  icon: string;
  background: string;
  sidebarBackground: string;
  headerBackground: string;
}

export interface BackgroundConfig {
  type: 'solid' | 'gradient' | 'pattern';
  gradientEnd?: string;
  gradientAngle?: number;
  pattern?: 'none' | 'dots' | 'grid' | 'lines' | 'subtle-diagonal';
  imageUrl?: string;
  opacity?: number; // 0 to 1
  transparentSections?: boolean;
}

export interface LayoutConfig {
  archetype: LayoutArchetype;
  headerVariant: HeaderLayoutVariant;
  headingStyle: HeadingStyleVariant;
  columns: ColumnLayout;
  sidebarPosition: SidebarPosition;
  sidebarWidth: number; // percentage 22 - 42
  contentPadding: number; // px
  pageMarginTop: number; // mm
  pageMarginBottom: number; // mm
  pageMarginLeft: number; // mm
  pageMarginRight: number; // mm
  sectionSpacing: number; // px
  paragraphSpacing: number; // px
  lineSpacing: number; // multiplier
  headerHeight: number; // px padding vertical
  borderRadius: number; // px
  dividerStyle: DividerStyle;
  iconStyle: IconStyle;
  bulletStyle: BulletStyle;
  skillDisplayStyle: SkillDisplayStyle;
  headingAlignment: 'left' | 'center' | 'right';
  footerText?: string;
  showPageNumbers: boolean;
  decorativeElements: boolean;
  showSectionIcons: boolean;
  pageBreakBeforeSections: string[];
  paperSize: PaperSize;
  visualGeometry?: VisualGeometry;
  graphicAccent?: GraphicAccent;
  entryStyle?: EntryStyleVariant;
  cardElevation?: number; // 0-3 Material shadow level
  sidebarGradientEnd?: string;
  headerGradientEnd?: string;
  canvasColor?: string; // outer backing color for floating-sheet / framed styles
  isDarkTheme?: boolean;
  topAccentBarHeight?: number;
  headerTextColorOverride?: string;
  sidebarTextColorOverride?: string;
  sectionBadgeColor?: string;
  variantSeed?: number;
  orientation?: PageOrientation;
  chart?: ChartConfig;
}

export interface PhotoConfig {
  shape: PhotoShape;
  alignment: PhotoAlignment;
  size: number; // px
  borderWidth: number;
  borderColor: string;
}

export interface ResumeDesignConfig {
  typography: TypographyConfig;
  colors: ColorConfig;
  background: BackgroundConfig;
  layout: LayoutConfig;
  photo: PhotoConfig;
  sections: SectionConfigItem[];
}

export interface TemplateDefinition {
  id: string;
  slug: string;
  name: string;
  category: TemplateCategorySlug;
  categoryLabel: string;
  description: string;
  tags: string[];
  industries: string[];
  experienceLevels: ('Fresher' | 'Mid-Level' | 'Senior' | 'Executive' | 'Academic')[];
  atsClassification: ATSClassification;
  supportsPhoto: boolean;
  featured: boolean;
  popularity: number;
  isNew?: boolean;
  isActive?: boolean;
  supportedPaperSizes: PaperSize[];
  defaultDesign: ResumeDesignConfig;
}

export interface ResumeRecord {
  _id: string;
  userId: string;
  title: string;
  slug?: string;
  targetRole?: string;
  targetCompany?: string;
  templateId: string;
  content: UserProfileData;
  design: ResumeDesignConfig;
  lastSavedAt: string;
  versionNumber: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  mobile?: string;
  country?: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  authProviders: ('local' | 'google' | 'linkedin')[];
  lastLoginAt?: string;
  createdAt: string;
}

export interface JobMatchResult {
  score: number;
  extractedKeywords: string[];
  matchedSkills: string[];
  missingSkills: string[];
  relevantExperienceIds: string[];
  relevantProjectIds: string[];
  recommendedSummary: string;
  explanations: string[];
  atsTips: string[];
}
