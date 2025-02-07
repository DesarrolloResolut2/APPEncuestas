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

          const respuestas = survey.respuestas as Record<string, any>;

          return [
            // Título de la encuesta
            new Paragraph({
              children: [
                new TextRun({
                  text: surveyType.nombre,
                  bold: true,
                  size: 28,
                }),
              ],
            }),
            // Descripción de la encuesta
            new Paragraph({
              children: [
                new TextRun({
                  text: surveyType.descripcion,
                  size: 24,
                  italics: true,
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
            // Espacio después de la información de la encuesta
            new Paragraph({
              children: [new TextRun({ text: "\n" })],
            }),
            // Preguntas y respuestas
            ...surveyType.campos.map((campo, index) => {
              // Intentar obtener la respuesta por label o por índice
              const respuesta = respuestas[campo.label] || respuestas[index.toString()];

              return [
                // Título de la pregunta
                new Paragraph({
                  children: [
                    new TextRun({
                      text: campo.label,
                      bold: true,
                      size: 24,
                    }),
                  ],
                }),
                // Respuesta
                new Paragraph({
                  children: [
                    new TextRun({
                      text: respuesta?.toString() || "Sin respuesta",
                      size: 24,
                    }),
                  ],
                }),
                // Espacio entre preguntas
                new Paragraph({
                  children: [new TextRun({ text: "\n" })],
                }),
              ];
            }).flat(),
            // Separador entre encuestas
            new Paragraph({
              children: [
                new TextRun({
                  text: "\n-------------------\n",
                  size: 24,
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