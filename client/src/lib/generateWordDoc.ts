import { Document, Paragraph, TextRun, Packer } from "docx";
import { saveAs } from "file-saver";
import type { Survey, SurveyType, Respondent } from "@shared/schema";

export async function generateSurveyDoc(
  respondent: Respondent,
  surveys: Survey[],
  surveyTypes: SurveyType[]
): Promise<void> {
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          children: [
            new TextRun({
              text: `Encuestas de ${respondent.nombre} ${respondent.apellidos}`,
              bold: true,
              size: 32,
            }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Organización: ${respondent.organizacion}`,
              size: 24,
            }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Trabajo: ${respondent.trabajo}`,
              size: 24,
            }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: "\n",
            }),
          ],
        }),
        ...surveys.flatMap((survey) => {
          const surveyType = surveyTypes.find(t => t.id === survey.surveyTypeId);
          if (!surveyType) return [];

          return [
            new Paragraph({
              children: [
                new TextRun({
                  text: surveyType.nombre,
                  bold: true,
                  size: 28,
                }),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Fecha: ${new Date(survey.fechaCreacion).toLocaleDateString()}`,
                  size: 24,
                }),
              ],
            }),
            ...Object.entries(survey.respuestas as Record<string, string | number>).flatMap(([pregunta, respuesta]) => {
              const campo = surveyType.campos.find(c => c.label === pregunta);
              if (!campo) return [];

              return [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `\n${campo.label}`,
                      bold: true,
                      size: 24,
                    }),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: respuesta.toString(),
                      size: 24,
                    }),
                  ],
                }),
              ];
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: "\n",
                }),
              ],
            }),
          ];
        }),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `encuestas_${respondent.nombre}_${respondent.apellidos}.docx`);
}