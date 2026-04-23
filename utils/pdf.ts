import { CVData } from "../types/cv.types";

export type BuildCvPdfHtmlOptions = {
  cvData: CVData;
  userName: string;
  logoDataUri?: string;
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");

export function generateCvPdfHtml({
  cvData,
  userName,
  logoDataUri = "",
}: BuildCvPdfHtmlOptions): string {
  const safeUserName = escapeHtml(userName);

  const experiencesRows = cvData.experiences
    .map(
      (exp, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>${escapeHtml(exp.position)}</td>
            <td>${escapeHtml(exp.company)}</td>
            <td>${escapeHtml(`${exp.startDate} - ${exp.endDate || "Actual"}`)}</td>
          </tr>
        `
    )
    .join("");

  const educationRows = cvData.education
    .map(
      (edu, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>${escapeHtml(edu.degree)}</td>
            <td>${escapeHtml(edu.field || "-")}</td>
            <td>${escapeHtml(edu.institution)}</td>
            <td>${escapeHtml(edu.graduationYear || "-")}</td>
          </tr>
        `
    )
    .join("");

  const skillsRows = cvData.skills
    .map(
      (skill, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>${escapeHtml(skill.name)}</td>
            <td>${escapeHtml(skill.level)}</td>
          </tr>
        `
    )
    .join("");

  const summarySection = cvData.personalInfo.summary
    ? `
        <div class="card">
          <h2 class="section-title">Resumen Profesional</h2>
          <p class="paragraph">${escapeHtml(cvData.personalInfo.summary)}</p>
        </div>
      `
    : "";

  const experiencesSection = experiencesRows
    ? `
        <div class="card">
          <h2 class="section-title">Experiencia Laboral</h2>
          <table>
            <thead>
              <tr>
                <th style="width: 8%;">#</th>
                <th style="width: 28%;">Cargo</th>
                <th style="width: 28%;">Empresa</th>
                <th style="width: 36%;">Periodo</th>
              </tr>
            </thead>
            <tbody>
              ${experiencesRows}
            </tbody>
          </table>
        </div>
      `
    : "";

  const educationSection = educationRows
    ? `
        <div class="card">
          <h2 class="section-title">Educación</h2>
          <table>
            <thead>
              <tr>
                <th style="width: 8%;">#</th>
                <th style="width: 26%;">Título</th>
                <th style="width: 18%;">Área</th>
                <th style="width: 32%;">Institución</th>
                <th style="width: 16%;">Año</th>
              </tr>
            </thead>
            <tbody>
              ${educationRows}
            </tbody>
          </table>
        </div>
      `
    : "";

  const skillsSection = skillsRows
    ? `
        <div class="card">
          <h2 class="section-title">Habilidades Técnicas</h2>
          <table>
            <thead>
              <tr>
                <th style="width: 12%;">#</th>
                <th style="width: 58%;">Habilidad</th>
                <th style="width: 30%;">Nivel</th>
              </tr>
            </thead>
            <tbody>
              ${skillsRows}
            </tbody>
          </table>
        </div>
      `
    : "";

  return `
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            @page {
              margin: 0;
            }
            html, body {
              width: 100%;
              height: 100%;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
              margin: 0;
              padding: 0;
              background: #f8f8f8;
              color: #1f2937;
            }
            .page {
              min-height: 100vh;
              box-sizing: border-box;
              padding: 24px 24px 72px 24px;
              position: relative;
            }
            .header {
              background: #1a2744;
              color: #ffffff;
              border-radius: 0;
              padding: 16px 24px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              margin: -24px -24px 18px -24px;
              margin-bottom: 18px;
            }
            .header img {
              width: 54px;
              height: 54px;
              object-fit: contain;
              display: block;
            }
            .logo-fallback {
              width: 54px;
              height: 54px;
              border-radius: 8px;
              background: #0f1c35;
              border: 1px solid rgba(255, 255, 255, 0.35);
              color: #ffffff;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 14px;
              font-weight: 700;
              letter-spacing: 1px;
            }
            .header .title {
              text-align: right;
            }
            .header h1 {
              margin: 0;
              font-size: 18px;
            }
            .header p {
              margin: 4px 0 0;
              font-size: 13px;
              opacity: 0.95;
            }
            .card {
              background: #ffffff;
              border-radius: 12px;
              padding: 16px;
              border: 1px solid #e5e7eb;
              margin-bottom: 14px;
            }
            .section-title {
              margin: 0 0 12px;
              color: #1a2744;
              font-size: 16px;
              font-weight: 700;
              text-transform: uppercase;
            }
            .paragraph {
              margin: 0;
              font-size: 13px;
              line-height: 1.5;
            }
            .contact {
              margin: 0 0 14px;
              font-size: 13px;
              color: #374151;
              line-height: 1.45;
            }
            table {
              width: 100%;
              border-collapse: collapse;
            }
            thead th {
              background: #eef2f8;
              color: #1a2744;
              text-align: left;
              font-size: 12px;
              padding: 10px;
              border-bottom: 1px solid #d6deea;
            }
            tbody td {
              font-size: 13px;
              padding: 10px;
              border-bottom: 1px solid #eceff4;
            }
            .footer {
              position: fixed;
              left: 0;
              right: 0;
              bottom: 0;
              background: #1a2744;
              color: #fff;
              text-align: center;
              border-radius: 0;
              padding: 10px 12px;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
          <div class="page">
            <div class="header">
              ${logoDataUri ? `<img src="${logoDataUri}" />` : `<div class="logo-fallback">EPN</div>`}
              <div class="title">
                <h1>CV</h1>
                <p>${safeUserName}</p>
              </div>
            </div>

            <p class="contact">
              <strong>Email:</strong> ${escapeHtml(cvData.personalInfo.email || "-")}<br />
              <strong>Teléfono:</strong> ${escapeHtml(cvData.personalInfo.phone || "-")}<br />
              <strong>Ubicación:</strong> ${escapeHtml(cvData.personalInfo.location || "-")}
            </p>

            ${summarySection}
            ${experiencesSection}
            ${educationSection}
            ${skillsSection}

            <div class="footer">Escuela Politécnica Nacional</div>
          </div>
        </body>
      </html>
    `;
}