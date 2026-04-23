import { render } from "@testing-library/react-native";
import React from "react";
import { Text } from "react-native";
import { CVData } from "../../types/cv.types";
import { generateCvPdfHtml } from "../../utils/pdf";

function HtmlProbe({ html }: { html: string }) {
  return <Text testID="pdf-html">{html}</Text>;
}

describe("generateCvPdfHtml", () => {
  it("incluye las secciones esperadas en el HTML del PDF", () => {
    const cvData: CVData = {
      personalInfo: {
        fullName: "Juan Perez",
        email: "juan@example.com",
        phone: "0999999999",
        location: "Quito",
        summary: "Desarrollador con experiencia.",
      },
      experiences: [
        {
          id: "1",
          company: "ACME",
          position: "Developer",
          startDate: "01/01/2020",
          endDate: "31/12/2022",
          description: "Trabajo en desarrollo.",
        },
      ],
      education: [
        {
          id: "1",
          institution: "EPN",
          degree: "Ingeniería",
          field: "Sistemas",
          graduationYear: "2020",
        },
      ],
      skills: [
        {
          id: "1",
          name: "React Native",
          category: "Frontend",
          level: "Avanzado",
        },
      ],
    };

    const html = generateCvPdfHtml({
      cvData,
      userName: "Juan Perez",
    });

    const { getByTestId } = render(<HtmlProbe html={html} />);
    const renderedHtml = getByTestId("pdf-html").props.children as string;

    expect(renderedHtml).toContain("Resumen Profesional");
    expect(renderedHtml).toContain("Experiencia Laboral");
    expect(renderedHtml).toContain("Educación");
    expect(renderedHtml).toContain("Habilidades Técnicas");
    expect(renderedHtml).toContain("Juan Perez");
    expect(renderedHtml).toContain("React Native");
  });
});
