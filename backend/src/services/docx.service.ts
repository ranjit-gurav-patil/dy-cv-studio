import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
} from 'docx';

function hexClean(hex?: string, fallback = '111827'): string {
  if (!hex) return fallback;
  return hex.replace('#', '').slice(0, 6) || fallback;
}

export async function generateDocxBuffer(resume: Record<string, any>): Promise<Buffer> {
  const content = resume.content || {};
  const design = resume.design || {};
  const pi = content.personalInfo || {};
  const primary = hexClean(design?.colors?.primary, '6558F5');
  const headingColor = hexClean(design?.colors?.heading, '111827');
  const bodyColor = hexClean(design?.colors?.body, '334155');
  const mutedColor = hexClean(design?.colors?.muted, '64748B');
  const bodyFont = design?.typography?.body?.fontFamily || 'Calibri';

  const fullName =
    pi.displayName || [pi.firstName, pi.middleName, pi.lastName].filter(Boolean).join(' ') || 'Your Name';

  const contactBits = [
    pi.email,
    pi.mobile,
    [pi.city, pi.state, pi.country].filter(Boolean).join(', '),
    pi.linkedinUrl,
    pi.githubUrl,
    pi.portfolioUrl || pi.website,
  ].filter((x) => typeof x === 'string' && x.trim().length > 0);

  const sectionHeader = (text: string) =>
    new Paragraph({
      spacing: { before: 240, after: 100 },
      border: {
        bottom: { color: primary, space: 4, style: BorderStyle.SINGLE, size: 12 },
      },
      children: [
        new TextRun({
          text: text.toUpperCase(),
          bold: true,
          size: 22,
          color: primary,
          font: bodyFont,
        }),
      ],
    });

  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 60 },
      children: [
        new TextRun({ text: fullName, bold: true, size: 42, color: headingColor, font: bodyFont }),
      ],
    }),
  ];

  if (pi.professionalTitle) {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({ text: pi.professionalTitle, size: 24, color: primary, bold: true, font: bodyFont }),
        ],
      })
    );
  }

  if (contactBits.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 140 },
        children: [new TextRun({ text: contactBits.join('  |  '), size: 18, color: mutedColor, font: bodyFont })],
      })
    );
  }

  // Summary
  const sum = content.summary || {};
  const sumText = sum.detailedSummary || sum.shortSummary || sum.careerObjective;
  if (sumText) {
    children.push(sectionHeader('Professional Summary'));
    children.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [new TextRun({ text: sumText, size: 20, color: bodyColor, font: bodyFont })],
      })
    );
  }

  // Experience
  const exps = (Array.isArray(content.experiences) ? content.experiences : []).filter((e: any) => !e.hidden);
  if (exps.length > 0) {
    children.push(sectionHeader('Work Experience'));
    for (const exp of exps) {
      const dates = [
        [exp.startMonth, exp.startYear].filter(Boolean).join(' '),
        exp.currentlyWorking ? 'Present' : [exp.endMonth, exp.endYear].filter(Boolean).join(' '),
      ]
        .filter(Boolean)
        .join(' – ');

      children.push(
        new Paragraph({
          spacing: { before: 120, after: 20 },
          heading: HeadingLevel.HEADING_3,
          children: [
            new TextRun({ text: exp.jobTitle || 'Role', bold: true, size: 22, color: headingColor, font: bodyFont }),
            new TextRun({ text: dates ? `   (${dates})` : '', size: 18, color: mutedColor, font: bodyFont }),
          ],
        })
      );
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({
              text: [exp.companyName, exp.location, exp.employmentType].filter(Boolean).join(' • '),
              italics: true,
              size: 19,
              color: mutedColor,
              font: bodyFont,
            }),
          ],
        })
      );
      if (exp.responsibilities) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [new TextRun({ text: exp.responsibilities, size: 19, color: bodyColor, font: bodyFont })],
          })
        );
      }
      const bullets = [...(exp.achievements || []), ...(exp.customBullets || []), ...(exp.projectContributions || [])];
      for (const b of bullets.filter(Boolean)) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 30 },
            children: [new TextRun({ text: String(b), size: 19, color: bodyColor, font: bodyFont })],
          })
        );
      }
    }
  }

  // Education
  const edus = (Array.isArray(content.education) ? content.education : []).filter((e: any) => !e.hidden);
  if (edus.length > 0) {
    children.push(sectionHeader('Education'));
    for (const edu of edus) {
      const degreeLine = [edu.degree, edu.specialization || edu.course].filter(Boolean).join(' — ');
      const dateLine = [edu.startDate, edu.currentlyStudying ? 'Present' : edu.endDate].filter(Boolean).join(' – ');
      children.push(
        new Paragraph({
          spacing: { before: 100, after: 20 },
          children: [
            new TextRun({ text: degreeLine || 'Degree', bold: true, size: 21, color: headingColor, font: bodyFont }),
            new TextRun({ text: dateLine ? `   (${dateLine})` : '', size: 18, color: mutedColor, font: bodyFont }),
          ],
        })
      );
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({
              text: [edu.institutionName, edu.location, edu.cgpa ? `CGPA: ${edu.cgpa}` : edu.grade || '']
                .filter(Boolean)
                .join(' • '),
              size: 19,
              color: mutedColor,
              font: bodyFont,
            }),
          ],
        })
      );
    }
  }

  // Skills
  const skills = (Array.isArray(content.skills) ? content.skills : []).filter((s: any) => !s.hidden && s.name);
  if (skills.length > 0) {
    children.push(sectionHeader('Skills'));
    const grouped: Record<string, string[]> = {};
    for (const s of skills) {
      const cat = s.category || 'General';
      grouped[cat] = grouped[cat] || [];
      grouped[cat].push(s.name);
    }
    for (const [cat, list] of Object.entries(grouped)) {
      children.push(
        new Paragraph({
          spacing: { after: 50 },
          children: [
            new TextRun({ text: `${cat}: `, bold: true, size: 19, color: headingColor, font: bodyFont }),
            new TextRun({ text: list.join(', '), size: 19, color: bodyColor, font: bodyFont }),
          ],
        })
      );
    }
  }

  // Projects
  const projects = (Array.isArray(content.projects) ? content.projects : []).filter((p: any) => !p.hidden);
  if (projects.length > 0) {
    children.push(sectionHeader('Projects'));
    for (const p of projects) {
      children.push(
        new Paragraph({
          spacing: { before: 100, after: 20 },
          children: [
            new TextRun({ text: p.name || 'Project', bold: true, size: 21, color: headingColor, font: bodyFont }),
            new TextRun({ text: p.role ? ` — ${p.role}` : '', size: 19, color: mutedColor, font: bodyFont }),
          ],
        })
      );
      if (p.description) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [new TextRun({ text: p.description, size: 19, color: bodyColor, font: bodyFont })],
          })
        );
      }
      if (Array.isArray(p.technologies) && p.technologies.length > 0) {
        children.push(
          new Paragraph({
            spacing: { after: 50 },
            children: [
              new TextRun({ text: 'Technologies: ', bold: true, size: 18, color: mutedColor, font: bodyFont }),
              new TextRun({ text: p.technologies.join(', '), size: 18, color: bodyColor, font: bodyFont }),
            ],
          })
        );
      }
    }
  }

  // Certifications
  const certs = (Array.isArray(content.certifications) ? content.certifications : []).filter((c: any) => !c.hidden);
  if (certs.length > 0) {
    children.push(sectionHeader('Certifications'));
    for (const c of certs) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({ text: c.name, bold: true, size: 19, color: headingColor, font: bodyFont }),
            new TextRun({
              text: [c.issuingOrganization, c.issueDate].filter(Boolean).map((x) => ` — ${x}`).join(''),
              size: 19,
              color: mutedColor,
              font: bodyFont,
            }),
          ],
        })
      );
    }
  }

  // Achievements
  const achs = (Array.isArray(content.achievements) ? content.achievements : []).filter((a: any) => !a.hidden);
  if (achs.length > 0) {
    children.push(sectionHeader('Achievements & Awards'));
    for (const a of achs) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 35 },
          children: [
            new TextRun({ text: `${a.title}${a.issuingOrganization ? ` (${a.issuingOrganization})` : ''}`, bold: true, size: 19, color: headingColor, font: bodyFont }),
            new TextRun({ text: a.description ? ` — ${a.description}` : '', size: 19, color: bodyColor, font: bodyFont }),
          ],
        })
      );
    }
  }

  // Languages
  const langs = (Array.isArray(content.languages) ? content.languages : []).filter((l: any) => !l.hidden);
  if (langs.length > 0) {
    children.push(sectionHeader('Languages'));
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: langs
              .map((l: any) => `${l.language}${l.native ? ' (Native)' : l.overallProficiency ? ` (${l.overallProficiency})` : ''}`)
              .join('  •  '),
            size: 19,
            color: bodyColor,
            font: bodyFont,
          }),
        ],
      })
    );
  }

  const doc = new Document({
    creator: 'Dysonway CV Studio',
    title: resume.title || fullName,
    sections: [{ properties: {}, children }],
  });

  return Buffer.from(await Packer.toBuffer(doc));
}
