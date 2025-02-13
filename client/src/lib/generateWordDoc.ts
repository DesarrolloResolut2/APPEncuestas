import { Document, Paragraph, TextRun, Packer } from "docx";
import { saveAs } from "file-saver";
import type { Survey, SurveyType, Respondent } from "@shared/schema";

function calculateBFIScores(respuestas: Record<string, any>, campos: SurveyType['campos']) {
  const responsesByTrait: Record<string, number[]> = {};

  campos.forEach((campo) => {
    if (campo.metadata?.trait) {
      const valor = Number(respuestas[campo.label]);
      const trait = campo.metadata.trait;
      const isInverted = campo.metadata.inverted;
      const valorFinal = isInverted ? 6 - valor : valor;

      if (!responsesByTrait[trait]) {
        responsesByTrait[trait] = [];
      }
      responsesByTrait[trait].push(valorFinal);
    }
  });

  return [
    {
      name: "Extraversión",
      score: responsesByTrait['E'] ? responsesByTrait['E'].reduce((a, b) => a + b, 0) / responsesByTrait['E'].length : 0,
      description: "Tendencia a buscar estimulación y compañía de otros"
    },
    {
      name: "Amabilidad",
      score: responsesByTrait['A'] ? responsesByTrait['A'].reduce((a, b) => a + b, 0) / responsesByTrait['A'].length : 0,
      description: "Tendencia a ser compasivo y cooperativo"
    },
    {
      name: "Responsabilidad",
      score: responsesByTrait['C'] ? responsesByTrait['C'].reduce((a, b) => a + b, 0) / responsesByTrait['C'].length : 0,
      description: "Tendencia a mostrar autodisciplina y orientación a objetivos"
    },
    {
      name: "Neuroticismo",
      score: responsesByTrait['N'] ? responsesByTrait['N'].reduce((a, b) => a + b, 0) / responsesByTrait['N'].length : 0,
      description: "Tendencia a experimentar emociones negativas fácilmente"
    },
    {
      name: "Apertura",
      score: responsesByTrait['O'] ? responsesByTrait['O'].reduce((a, b) => a + b, 0) / responsesByTrait['O'].length : 0,
      description: "Tendencia a apreciar nuevas experiencias y curiosidad"
    }
  ];
}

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
              text: "Información del Encuestado",
              bold: true,
              size: 32,
            }),
          ],
        }),
        new Paragraph({
          children: [new TextRun({ text: "\n" })],
        }),
        // Información personal
        new Paragraph({
          children: [
            new TextRun({
              text: "Datos Personales",
              bold: true,
              size: 28,
            }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Nombre completo: ${respondent.nombre} ${respondent.apellidos}`,
              size: 24,
            }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Cargo: ${respondent.cargo}`,
              size: 24,
            }),
          ],
        }),
        // Información de contacto
        new Paragraph({
          children: [
            new TextRun({
              text: "Información de Contacto",
              bold: true,
              size: 28,
            }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Email: ${respondent.email}`,
              size: 24,
            }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Teléfono: ${respondent.telefono}`,
              size: 24,
            }),
          ],
        }),
        // Información organizacional
        new Paragraph({
          children: [
            new TextRun({
              text: "Información Organizacional",
              bold: true,
              size: 28,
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
              text: `Provincia: ${respondent.provincia}`,
              size: 24,
            }),
          ],
        }),
        new Paragraph({
          children: [new TextRun({ text: "\n" })],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: "Encuestas Realizadas",
              bold: true,
              size: 32,
            }),
          ],
        }),
        new Paragraph({
          children: [new TextRun({ text: "\n" })],
        }),
        ...surveys.flatMap((survey) => {
          const surveyType = surveyTypes.find(t => t.id === survey.surveyTypeId);
          if (!surveyType) return [];

          const respuestas = survey.respuestas as Record<string, any>;
          const isBFISurvey = surveyType.nombre.includes("BFI-10");

          const baseInfo = [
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
            new Paragraph({
              children: [new TextRun({ text: "\n" })],
            }),
          ];

          if (isBFISurvey) {
            const scores = calculateBFIScores(respuestas, surveyType.campos);
            return [
              ...baseInfo,
              ...scores.flatMap(dimension => [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: dimension.name,
                      bold: true,
                      size: 28,
                    }),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: dimension.score.toFixed(1),
                      size: 32,
                    }),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: dimension.description,
                      size: 24,
                      italics: true,
                    }),
                  ],
                }),
                new Paragraph({
                  children: [new TextRun({ text: "\n" })],
                }),
              ]),
              new Paragraph({
                children: [
                  new TextRun({
                    text: "\n-------------------\n",
                    size: 24,
                  }),
                ],
              }),
            ];
          } else {
            return [
              ...baseInfo,
              ...surveyType.campos.map((campo) => [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `${campo.label}${['multiple', 'select', 'rating'].includes(campo.tipo) ? ' (múltiple)' : ''}`,
                      bold: true,
                      size: 24,
                    }),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: Array.isArray(respuestas[campo.label])
                        ? respuestas[campo.label].join(', ')
                        : respuestas[campo.label]?.toString() || "Sin respuesta",
                      size: 24,
                    }),
                  ],
                }),
                new Paragraph({
                  children: [new TextRun({ text: "\n" })],
                }),
              ]).flat(),
              new Paragraph({
                children: [
                  new TextRun({
                    text: "\n-------------------\n",
                    size: 24,
                  }),
                ],
              }),
            ];
          }
        }),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `encuestas_${respondent.nombre}_${respondent.apellidos}.docx`);
}