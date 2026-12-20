import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/db';
import { env } from '../config/env';
import { User } from '../models/User';
import { UserProfile } from '../models/UserProfile';
import { TemplateCategory } from '../models/TemplateCategory';
import { Template } from '../models/Template';
import { AdminSetting } from '../models/AdminSetting';
import { logger } from '../utils/logger';

const CATEGORIES = [
  { slug: 'classic-professional', label: 'Classic Professional', description: 'Timeless formal designs trusted by Fortune 500 recruiters', accent: '#1E3A5F', order: 1, count: 15 },
  { slug: 'modern-corporate', label: 'Modern Corporate', description: 'Balanced executive clarity with crisp structural hierarchy', accent: '#6558F5', order: 2, count: 15 },
  { slug: 'minimalist', label: 'Minimalist', description: 'Airy typography-driven layouts with generous whitespace', accent: '#334155', order: 3, count: 10 },
  { slug: 'executive-leadership', label: 'Executive & Leadership', description: 'Commanding presence for directors, VPs, and C-suite leaders', accent: '#0F172A', order: 4, count: 10 },
  { slug: 'creative-designer', label: 'Creative & Designer', description: 'Expressive grids, visual rhythm, and curated color stories', accent: '#9875FF', order: 5, count: 10 },
  { slug: 'technical-developer', label: 'Technical & Developer', description: 'Structured stack matrices built for engineers and architects', accent: '#0891B2', order: 6, count: 10 },
  { slug: 'academic-research', label: 'Academic & Research', description: 'Publication-ready formats for scholars, PhDs, and faculty', accent: '#4C1D95', order: 7, count: 10 },
  { slug: 'fresher-graduate', label: 'Fresher & Graduate', description: 'Education, projects, and potential placed front and center', accent: '#059669', order: 8, count: 10 },
  { slug: 'elegant-premium', label: 'Elegant & Premium', description: 'Refined editorial frames with signature serif craftsmanship', accent: '#B45309', order: 9, count: 5 },
  { slug: 'international-ats', label: 'International & ATS-Friendly', description: '100% linear, parser-verified global hiring layouts', accent: '#2563EB', order: 10, count: 5 },
];

const TEMPLATE_NAMES: Record<string, string[]> = {
  'classic-professional': ['Oxford Herald', 'Wall Street Ledger', 'Beacon Hill', 'Geneva Accord', 'Westminster Serif', 'Harvard Classic', 'Savile Row', 'Kensington Formal', 'Mayfair Rule', 'Chancery Line', 'Commonwealth Pro', 'Pall Mall Standard', 'Broadstreet Executive', 'Whitehall Print', 'Victoria Crest'],
  'modern-corporate': ['Horizon Grid', 'Apex Corporate', 'Meridian Split', 'Summit Pro', 'Stratos Band', 'Vanguard Two-Tone', 'Vertex Balance', 'Pinnacle Matrix', 'Momentum Slate', 'Catalyst Dual', 'Solstice Modern', 'Vector Clean', 'Equinox Office', 'Nexus Ribbon', 'Aurora Corporate'],
  'minimalist': ['Quiet Space', 'Zurich Air', 'Nordic Folio', 'Paper Pure', 'Monolith Line', 'Whitespace One', 'Calm Editorial', 'Less is More', 'Fine Margin', 'Alabaster Crisp'],
  'executive-leadership': ['Boardroom Sovereign', 'C-Suite Monogram', 'Director Crest', 'Managing Partner', 'Keynote Authority', 'Corner Office', 'Viceroy Slate', 'Founders Brief', 'Chairmans Folio', 'Prestige Command'],
  'creative-designer': ['Studio Diagonal', 'Atelier Magazine', 'Chroma Grid', 'Canvas Bold', 'Kinetic Poster', 'Muse Editorial', 'Palette Story', 'Gallery Frame', 'Flux Asymmetric', 'Prism Craft'],
  'technical-developer': ['Terminal Mono', 'Stack Bento', 'Kernel Clean', 'Commit Log', 'Compiler Grid', 'DevOps Blueprint', 'API Architect', 'Syntax Matrix', 'Binary Ribbon', 'Cloud Spec'],
  'academic-research': ['Curriculum Vitae', 'Faculty Scholar', 'Thesis Classic', 'Peer Review', 'Fellowship Dossier', 'Laboratory Record', 'Symposium Print', 'University Archive', 'Dissertation Formal', 'Grant Bio'],
  'fresher-graduate': ['Launchpad Fresh', 'Campus Star', 'NextGen Starter', 'Scholar Debut', 'FirstStep Clean', 'Internship Ready', 'Grad Portfolio', 'Rising Talent', 'Capstone Spotlight', 'BrightStart'],
  'elegant-premium': ['Atelier Gold', 'Velvet Frame', 'Silk Editorial', 'Signature Noir', 'Heritage Luxe'],
  'international-ats': ['Global ATS Linear', 'Universal Parser', 'Eurolink Standard', 'Workday Clean', 'Greenhouse Ready'],
};

async function runSeed() {
  const connected = await connectDatabase();
  if (!connected) {
    logger.error('Cannot seed without active MongoDB connection. Check MONGODB_URI.');
    process.exit(1);
  }

  // 1. Admin account
  let admin = await User.findOne({ email: env.adminEmail.toLowerCase() });
  if (!admin) {
    admin = await User.create({
      firstName: 'Dysonway',
      lastName: 'Admin',
      email: env.adminEmail.toLowerCase(),
      passwordHash: await bcrypt.hash(env.adminPassword, 12),
      role: 'admin',
      status: 'active',
      emailVerified: true,
      authProviders: ['local'],
      acceptedTermsAt: new Date(),
    });
    await UserProfile.create({
      userId: admin._id,
      personalInfo: { firstName: 'Dysonway', lastName: 'Admin', email: admin.email, otherSocials: [], hiddenFields: [] },
    });
    logger.info(`Created admin account: ${env.adminEmail}`);
  }

  // 2. Categories
  for (const cat of CATEGORIES) {
    await TemplateCategory.findOneAndUpdate(
      { slug: cat.slug },
      { $set: { label: cat.label, description: cat.description, accent: cat.accent, order: cat.order, isActive: true } },
      { upsert: true }
    );
  }

  // 3. 100 templates metadata
  let count = 0;
  for (const cat of CATEGORIES) {
    const names = TEMPLATE_NAMES[cat.slug] || [];
    for (let i = 0; i < names.length; i++) {
      count++;
      const shortPrefix = cat.slug.split('-')[0];
      const templateId = `${shortPrefix}-${String(i + 1).padStart(2, '0')}`;
      const name = names[i];
      await Template.findOneAndUpdate(
        { templateId },
        {
          $setOnInsert: {
            templateId,
            slug: `${shortPrefix}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
            name,
            category: cat.slug,
            categoryLabel: cat.label,
            description: `${cat.label} resume design with distinct structural hierarchy and live customization.`,
            tags: [cat.slug.split('-')[0], i % 2 === 0 ? 'modern' : 'structured'],
            industries: ['Technology', 'Finance', 'Consulting', 'Design', 'Education'],
            experienceLevels: cat.slug === 'fresher-graduate' ? ['Fresher'] : cat.slug === 'executive-leadership' ? ['Executive', 'Senior'] : ['Mid-Level', 'Senior'],
            atsClassification:
              cat.slug === 'international-ats' ? 'ATS-Optimized' : cat.slug === 'creative-designer' ? 'Creative / Visual' : 'ATS-Friendly',
            supportsPhoto: cat.slug !== 'international-ats',
            featured: i < 2,
            popularity: Math.max(40, 100 - i * 3 - (cat.order % 4) * 5),
            isNewTemplate: i === names.length - 1,
            isActive: true,
            supportedPaperSizes: ['A4', 'LETTER'],
          },
        },
        { upsert: true }
      );
    }
  }

  // 4. Default admin settings
  await AdminSetting.findOneAndUpdate(
    { key: 'features' },
    {
      $setOnInsert: {
        value: {
          aiAssistantEnabled: true,
          jobMatcherEnabled: true,
          docxExportEnabled: true,
          pdfExportEnabled: true,
          registrationEnabled: true,
          googleOAuthEnabled: true,
          linkedinOAuthEnabled: true,
        },
      },
    },
    { upsert: true }
  );

  logger.info(`Seed complete: ${CATEGORIES.length} categories, ${count} templates.`);
  process.exit(0);
}

runSeed().catch((err) => {
  logger.error('Seed failed:', err);
  process.exit(1);
});
