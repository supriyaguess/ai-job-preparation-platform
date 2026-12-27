require("../../.puppeteerrc.cjs"); // sets the Chrome cache path, must stay above puppeteer

const puppeteer = require("puppeteer");

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function renderItems(items, className = "") {
  if (!items.length) return "";
  return `<ul class="${className}">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function renderResumeHtml(resume) {
  const contactInfo = resume.contactInfo.map(escapeHtml).join(" <span>·</span> ");
  const experience = resume.experience.map((item) => `
    <article class="entry">
      <div class="entry__heading">
        <h3>${escapeHtml(item.role)}</h3>
        <span>${escapeHtml(item.dates)}</span>
      </div>
      <p class="entry__subheading">${escapeHtml(item.company)}</p>
      ${renderItems(item.bullets)}
    </article>
  `).join("");
  const education = resume.education.map((item) => `
    <article class="entry">
      <div class="entry__heading">
        <h3>${escapeHtml(item.degree)}</h3>
        <span>${escapeHtml(item.dates)}</span>
      </div>
      <p class="entry__subheading">${escapeHtml(item.institution)}</p>
      ${renderItems(item.details)}
    </article>
  `).join("");
  const projects = resume.projects.map((item) => `
    <article class="entry">
      <div class="entry__heading">
        <h3>${escapeHtml(item.name)}</h3>
        <span>${escapeHtml(item.technologies.join(" · "))}</span>
      </div>
      ${renderItems(item.bullets)}
    </article>
  `).join("");

  return `<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <style>
          @page { size: A4; margin: 16mm 17mm; }
          * { box-sizing: border-box; }
          body { color: #202633; font-family: Arial, Helvetica, sans-serif; font-size: 10pt; line-height: 1.45; }
          h1 { margin: 0; color: #172033; font-size: 25pt; line-height: 1.1; }
          .headline { margin: 5px 0 7px; color: #42506a; font-size: 12pt; font-weight: 600; }
          .contact { margin: 0 0 16px; color: #526078; font-size: 9pt; overflow-wrap: anywhere; }
          .contact span { padding: 0 5px; color: #a0a9b8; }
          section { margin-top: 15px; break-inside: avoid; }
          h2 { margin: 0 0 7px; padding-bottom: 4px; border-bottom: 1px solid #b9c3d2; color: #293a5a; font-size: 10pt; letter-spacing: 1px; text-transform: uppercase; }
          h3 { margin: 0; color: #202633; font-size: 10pt; }
          p { margin: 0; }
          .entry { margin: 0 0 10px; break-inside: avoid; }
          .entry__heading { display: flex; justify-content: space-between; gap: 12px; }
          .entry__heading span { color: #536078; font-size: 9pt; text-align: right; }
          .entry__subheading { margin-top: 2px; color: #536078; font-size: 9pt; }
          ul { margin: 4px 0 0; padding-left: 18px; }
          li { margin: 2px 0; }
          .skills { color: #303b4e; }
          .skills li { display: inline; }
          .skills li:not(:last-child)::after { content: " · "; color: #8791a1; }
        </style>
      </head>
      <body>
        <header>
          <h1>${escapeHtml(resume.fullName || "Candidate Resume")}</h1>
          ${resume.headline ? `<p class="headline">${escapeHtml(resume.headline)}</p>` : ""}
          ${contactInfo ? `<p class="contact">${contactInfo}</p>` : ""}
        </header>
        ${resume.summary ? `<section><h2>Professional Summary</h2><p>${escapeHtml(resume.summary)}</p></section>` : ""}
        ${resume.skills.length ? `<section><h2>Skills</h2>${renderItems(resume.skills, "skills")}</section>` : ""}
        ${experience ? `<section><h2>Experience</h2>${experience}</section>` : ""}
        ${projects ? `<section><h2>Projects</h2>${projects}</section>` : ""}
        ${education ? `<section><h2>Education</h2>${education}</section>` : ""}
        ${resume.certifications.length ? `<section><h2>Certifications</h2>${renderItems(resume.certifications)}</section>` : ""}
      </body>
    </html>`;
}

async function generateAtsResumePdf(resume) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(renderResumeHtml(resume), { waitUntil: "load" });
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });

    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

module.exports = generateAtsResumePdf;
