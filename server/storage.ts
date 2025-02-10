import { respondents, surveys, surveyTypes } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import type { Respondent, InsertRespondent, Survey, InsertSurvey, SurveyType, InsertSurveyType } from "@shared/schema";

export interface IStorage {
  // Respondents
  getRespondent(id: number): Promise<Respondent | undefined>;
  getRespondents(): Promise<Respondent[]>;
  createRespondent(respondent: InsertRespondent): Promise<Respondent>;
  deleteRespondent(id: number): Promise<void>;

  // Surveys
  getSurvey(id: number): Promise<Survey | undefined>;
  createSurvey(survey: InsertSurvey): Promise<Survey>;
  updateSurvey(id: number, survey: Partial<Survey>): Promise<Survey>;
  getSurveysByRespondent(respondentId: number): Promise<Survey[]>;
  deleteSurvey(id: number): Promise<void>;

  // Survey Types
  getSurveyTypes(): Promise<SurveyType[]>;
  getSurveyType(id: number): Promise<SurveyType | undefined>;
  createSurveyType(type: InsertSurveyType): Promise<SurveyType>;
  updateSurveyType(id: number, type: Partial<SurveyType>): Promise<SurveyType>;
}

export class DatabaseStorage implements IStorage {
  async getRespondents(): Promise<Respondent[]> {
    return await db.select().from(respondents);
  }

  async getRespondent(id: number): Promise<Respondent | undefined> {
    const [respondent] = await db.select().from(respondents).where(eq(respondents.id, id));
    return respondent;
  }

  async createRespondent(respondent: InsertRespondent): Promise<Respondent> {
    const [newRespondent] = await db.insert(respondents).values(respondent).returning();
    return newRespondent;
  }

  async getSurvey(id: number): Promise<Survey | undefined> {
    const [survey] = await db.select().from(surveys).where(eq(surveys.id, id));
    return survey;
  }

  async createSurvey(survey: InsertSurvey): Promise<Survey> {
    const [newSurvey] = await db.insert(surveys).values(survey).returning();
    return newSurvey;
  }

  async updateSurvey(id: number, update: Partial<Survey>): Promise<Survey> {
    const [updatedSurvey] = await db
      .update(surveys)
      .set(update)
      .where(eq(surveys.id, id))
      .returning();

    if (!updatedSurvey) {
      throw new Error("Survey not found");
    }

    return updatedSurvey;
  }

  async getSurveysByRespondent(respondentId: number): Promise<Survey[]> {
    return await db.select().from(surveys).where(eq(surveys.respondentId, respondentId));
  }

  async getSurveyTypes(): Promise<SurveyType[]> {
    return await db.select().from(surveyTypes);
  }

  async getSurveyType(id: number): Promise<SurveyType | undefined> {
    const [type] = await db.select().from(surveyTypes).where(eq(surveyTypes.id, id));
    return type;
  }

  async createSurveyType(type: InsertSurveyType): Promise<SurveyType> {
    const [newType] = await db.insert(surveyTypes).values(type).returning();
    return newType;
  }

  async deleteRespondent(id: number): Promise<void> {
    // Primero eliminamos todas las encuestas asociadas
    await db.delete(surveys).where(eq(surveys.respondentId, id));
    // Luego eliminamos el respondent
    await db.delete(respondents).where(eq(respondents.id, id));
  }

  async deleteSurvey(id: number): Promise<void> {
    await db.delete(surveys).where(eq(surveys.id, id));
  }

  async initializeSurveyTypes(): Promise<void> {
    const existingTypes = await this.getSurveyTypes();
    if (existingTypes.length === 0) {
      const defaultTypes: InsertSurveyType[] = [
        {
          nombre: "BFI-10 Cuestionario de Personalidad",
          descripcion: "Evaluación rápida de los cinco grandes rasgos de personalidad mediante 10 preguntas.",
          campos: [
            {
              tipo: "rating",
              label: "Soy alguien que es extrovertido/a, sociable",
              required: true,
              options: [1, 2, 3, 4, 5],
              metadata: { trait: "E", inverted: false }
            },
            {
              tipo: "rating",
              label: "Soy alguien que es reservado/a",
              required: true,
              options: [1, 2, 3, 4, 5],
              metadata: { trait: "E", inverted: true }
            },
            {
              tipo: "rating",
              label: "Soy alguien que tiende a ser compasivo/a, tiende a conmoverse fácilmente",
              required: true,
              options: [1, 2, 3, 4, 5],
              metadata: { trait: "A", inverted: false }
            },
            {
              tipo: "rating",
              label: "Soy alguien que puede ser frío/a e insensible",
              required: true,
              options: [1, 2, 3, 4, 5],
              metadata: { trait: "A", inverted: true }
            },
            {
              tipo: "rating",
              label: "Soy alguien que hace las cosas de manera eficiente y ordenada",
              required: true,
              options: [1, 2, 3, 4, 5],
              metadata: { trait: "C", inverted: false }
            },
            {
              tipo: "rating",
              label: "Soy alguien que tiende a ser perezoso/a",
              required: true,
              options: [1, 2, 3, 4, 5],
              metadata: { trait: "C", inverted: true }
            },
            {
              tipo: "rating",
              label: "Soy alguien que se preocupa con facilidad",
              required: true,
              options: [1, 2, 3, 4, 5],
              metadata: { trait: "N", inverted: false }
            },
            {
              tipo: "rating",
              label: "Soy alguien que se mantiene relajado/a, maneja bien el estrés",
              required: true,
              options: [1, 2, 3, 4, 5],
              metadata: { trait: "N", inverted: true }
            },
            {
              tipo: "rating",
              label: "Soy alguien que tiene una imaginación activa",
              required: true,
              options: [1, 2, 3, 4, 5],
              metadata: { trait: "O", inverted: false }
            },
            {
              tipo: "rating",
              label: "Soy alguien que prefiere no adentrarse en ideas abstractas",
              required: true,
              options: [1, 2, 3, 4, 5],
              metadata: { trait: "O", inverted: true }
            }
          ]
        },
        {
          nombre: "Autoridades Locales y Regionales",
          descripcion: "Evaluar el rol de las administraciones públicas en la dinamización del ecosistema CIT, su nivel de compromiso con la innovación y la sostenibilidad territorial.",
          campos: [
            {
              tipo: "text",
              label: "¿Cuáles son los principales retos que afronta su localidad o región en materia de desarrollo territorial?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Cómo se coordinan los distintos niveles de gobierno en la gestión del territorio?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Existen barreras o carencias que dificulten esta articulación?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Qué papel considera que deben desempeñar los Centros de Innovación Territorial en la transformación de su territorio?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Qué acciones o programas se han implementado para promover la sostenibilidad y la adaptación climática?",
              required: true
            }
          ]
        },
        {
          nombre: "Sector Privado y Empresarial",
          descripcion: "Identificar oportunidades de innovación, evaluar los obstáculos para la sostenibilidad en el ámbito empresarial y potenciar la colaboración público-privada.",
          campos: [
            {
              tipo: "text",
              label: "¿Cuáles son los sectores productivos más relevantes en su área?",
              required: true
            },
            {
              tipo: "text",
              label: "¿En qué nivel se encuentra la adopción de soluciones digitales o tecnológicas en su sector?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Qué prácticas relacionadas con la eficiencia de recursos, energías renovables o economía circular están integrando?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Cómo se promueve la participación de mujeres y jóvenes en puestos de liderazgo?",
              required: true
            }
          ]
        },
        {
          nombre: "Organizaciones de Conocimiento",
          descripcion: "Analizar cómo la academia y la investigación aportan al desarrollo territorial mediante la generación y transferencia de conocimiento.",
          campos: [
            {
              tipo: "text",
              label: "¿Qué líneas de investigación en su institución tienen un impacto directo o potencial en el desarrollo local o regional?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Cómo se coordinan con empresas y gobiernos para transferir los resultados de la investigación al territorio?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Qué iniciativas en transición ecológica, innovación social o desarrollo tecnológico han sido más relevantes?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Cuál es la representación de mujeres y jóvenes investigadores en proyectos de I+D+i?",
              required: true
            },
            {
              tipo: "text",
              label: "¿En qué áreas el CIT podría catalizar la transferencia de conocimiento?",
              required: true
            }
          ]
        },
        {
          nombre: "Sociedad Civil y Tercer Sector",
          descripcion: "Determinar el nivel de participación ciudadana en la planificación y ejecución del desarrollo territorial.",
          campos: [
            {
              tipo: "text",
              label: "¿Qué nivel de involucramiento tiene la población en iniciativas de desarrollo local o regional?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Existen foros, asambleas o comisiones ciudadanas que funcionen de manera regular?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Cuáles son los proyectos o movimientos ciudadanos que han generado mayores cambios positivos?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Qué efectos del cambio climático percibe la comunidad en su territorio?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Cómo se promueve la participación de mujeres, jóvenes y otros colectivos en situación de vulnerabilidad?",
              required: true
            }
          ]
        },
        {
          nombre: "Entidades Financieras y Apoyo al Emprendimiento",
          descripcion: "Explorar el papel de la banca, fondos de inversión y organismos de apoyo en la promoción de proyectos y emprendimientos.",
          campos: [
            {
              tipo: "text",
              label: "¿Qué líneas de crédito o instrumentos de financiación están disponibles para iniciativas de innovación y desarrollo local?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Cuáles son las dificultades más habituales para acceder a fondos?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Existen mecanismos o políticas que incentiven el acceso de mujeres emprendedoras a recursos financieros?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Qué incentivos o fondos específicos hay para proyectos que impulsen la economía circular?",
              required: true
            },
            {
              tipo: "text",
              label: "¿Qué tipo de alianzas podrían establecerse con el CIT para agilizar la canalización de recursos?",
              required: true
            }
          ]
        },
        {
          nombre: "Encuesta para Comunidades Locales",
          descripcion: "Identificar las principales necesidades, recursos y expectativas de la comunidad respecto a los CIT.",
          campos: [
            // Sección 1: Información General
            {
              tipo: "select",
              label: "1. Ubicación geográfica:\no ☐ Zona rural\no ☐ Zona periurbana\no ☐ Zona urbana",
              required: true,
              options: [
                "Zona rural",
                "Zona periurbana",
                "Zona urbana"
              ]
            },
            {
              tipo: "select",
              label: "2. Edad:\no ☐ Menos de 18 años\no ☐ 18-29 años\no ☐ 30-45 años\no ☐ 46-60 años\no ☐ Más de 60 años",
              required: true,
              options: [
                "Menos de 18 años",
                "18-29 años",
                "30-45 años",
                "46-60 años",
                "Más de 60 años"
              ]
            },
            {
              tipo: "select",
              label: "3. Nivel educativo:\no ☐ Sin estudios\no ☐ Educación primaria\no ☐ Educación secundaria\no ☐ Formación técnica o profesional\no ☐ Educación universitaria",
              required: true,
              options: [
                "Sin estudios",
                "Educación primaria",
                "Educación secundaria",
                "Formación técnica o profesional",
                "Educación universitaria"
              ]
            },
            {
              tipo: "select",
              label: "4. Situación laboral:\no ☐ Desempleado/a\no ☐ Empleado/a\no ☐ Emprendedor/a\no ☐ Trabajador/a informal\no ☐ Estudiante\no ☐ Jubilado/a",
              required: true,
              options: [
                "Desempleado/a",
                "Empleado/a",
                "Emprendedor/a",
                "Trabajador/a informal",
                "Estudiante",
                "Jubilado/a"
              ]
            },
            // Sección 2: Diagnóstico Territorial
            {
              tipo: "multiple",
              label: "5. ¿Cuáles considera que son los tres principales problemas de su comunidad? (Seleccione hasta 3 opciones)\no ☐ Falta de empleo\no ☐ Acceso limitado a educación/formación\no ☐ Falta de conectividad digital\no ☐ Falta de infraestructuras (caminos, electricidad, agua potable)\no ☐ Problemas medioambientales\no ☐ Escasa oferta cultural y recreativa\no ☐ Baja participación ciudadana\no ☐ Otro (especifique): _____________",
              required: true,
              options: [
                "Falta de empleo",
                "Acceso limitado a educación/formación",
                "Falta de conectividad digital",
                "Falta de infraestructuras (caminos, electricidad, agua potable)",
                "Problemas medioambientales",
                "Escasa oferta cultural y recreativa",
                "Baja participación ciudadana",
                "Otro (especifique)"
              ]
            },
            {
              tipo: "rating",
              label: "6. ¿Cómo evalúa la calidad de los servicios públicos en su territorio? (1 = Muy deficiente, 5 = Excelente)\no Transporte público 1 2 3 4 5",
              required: true,
              options: [1, 2, 3, 4, 5]
            },
            {
              tipo: "rating",
              label: "o Salud 1 2 3 4 5",
              required: true,
              options: [1, 2, 3, 4, 5]
            },
            {
              tipo: "rating",
              label: "o Educación 1 2 3 4 5",
              required: true,
              options: [1, 2, 3, 4, 5]
            },
            {
              tipo: "rating",
              label: "o Internet y conectividad 1 2 3 4 5",
              required: true,
              options: [1, 2, 3, 4, 5]
            },
            {
              tipo: "rating",
              label: "o Seguridad ciudadana 1 2 3 4 5",
              required: true,
              options: [1, 2, 3, 4, 5]
            },
            {
              tipo: "select",
              label: "7. ¿Cómo calificaría el nivel de emprendimiento en su comunidad?\no ☐ Muy bajo\no ☐ Bajo\no ☐ Medio\no ☐ Alto\no ☐ Muy alto",
              required: true,
              options: [
                "Muy bajo",
                "Bajo",
                "Medio",
                "Alto",
                "Muy alto"
              ]
            },
            // Sección 3: Participación Ciudadana y Vinculación con el CIT
            {
              tipo: "select",
              label: "8. ¿Ha participado en iniciativas comunitarias o de desarrollo territorial?\no ☐ Sí\no ☐ No",
              required: true,
              options: ["Sí", "No"]
            },
            {
              tipo: "multiple",
              label: "9. Si respondió \"Sí\", indique en cuáles ha participado:\no ☐ Cooperativas\no ☐ Asociaciones vecinales\no ☐ Proyectos de economía circular\no ☐ Voluntariado ambiental\no ☐ Otro: _____________",
              required: false,
              options: [
                "Cooperativas",
                "Asociaciones vecinales",
                "Proyectos de economía circular",
                "Voluntariado ambiental",
                "Otro"
              ]
            },
            {
              tipo: "multiple",
              label: "10. ¿Le gustaría participar en actividades del CIT? (Seleccione todas las opciones aplicables)\n• ☐ Talleres de formación\n• ☐ Programas de emprendimiento\n• ☐ Espacios de coworking\n• ☐ Proyectos de sostenibilidad\n• ☐ Innovación tecnológica\n• ☐ Desarrollo cultural",
              required: true,
              options: [
                "Talleres de formación",
                "Programas de emprendimiento",
                "Espacios de coworking",
                "Proyectos de sostenibilidad",
                "Innovación tecnológica",
                "Desarrollo cultural"
              ]
            }
          ]
        },
        {
          nombre: "Encuesta para Empresas y Cooperativas",
          descripcion: "Evaluar el ecosistema productivo, las necesidades de innovación y la disposición a colaborar con los CIT.",
          campos: [
            {
              tipo: "select",
              label: "Ubicación de la empresa/cooperativa",
              required: true,
              options: ["Zona rural", "Zona periurbana", "Zona urbana"]
            },
            {
              tipo: "select",
              label: "Tipo de actividad",
              required: true,
              options: ["Agricultura", "Industria", "Comercio", "Turismo", "Tecnología e innovación", "Servicios profesionales"]
            },
            {
              tipo: "select",
              label: "Tamaño de la empresa",
              required: true,
              options: ["Microempresa (1-5 empleados)", "Pequeña empresa (6-50 empleados)", "Mediana empresa (51-250 empleados)", "Gran empresa (+250 empleados)"]
            },
            {
              tipo: "multiple",
              label: "¿Cuáles son los principales retos que enfrenta su sector?",
              required: true,
              options: [
                "Acceso a financiamiento",
                "Falta de mano de obra calificada",
                "Baja digitalización",
                "Competencia con grandes empresas",
                "Falta de infraestructura logística",
                "Acceso limitado a mercados"
              ]
            },
            {
              tipo: "select",
              label: "¿Qué grado de digitalización tiene su empresa?",
              required: true,
              options: [
                "Bajo (poca o ninguna tecnología en los procesos)",
                "Medio (uso de algunas herramientas digitales)",
                "Alto (totalmente digitalizada)"
              ]
            },
            {
              tipo: "select",
              label: "¿Cuál considera que es el mayor potencial de crecimiento en su sector en la región?",
              required: true,
              options: [
                "Producción sustentable",
                "Exportación",
                "Innovación en procesos productivos",
                "Digitalización"
              ]
            }
          ]
        },
        {
          nombre: "Encuesta sobre Dinámicas Territoriales",
          descripcion: "Recopilar información clave sobre las dinámicas territoriales que permita fortalecer las acciones de los Centros de Innovación Territorial (CIT).",
          campos: [
            {
              tipo: "select",
              label: "¿Cuál es su rol o cargo principal?",
              required: true,
              options: [
                "Autoridad local",
                "Emprendedor/Empresario",
                "Representante de sociedad civil",
                "Investigador/Académico",
                "Representante de administración pública (regional/nacional)"
              ]
            },
            {
              tipo: "select",
              label: "¿En qué ámbito de acción desarrolla principalmente su actividad?",
              required: true,
              options: ["Local", "Comarcal", "Regional", "Nacional"]
            },
            {
              tipo: "select",
              label: "¿En qué tipo de área reside?",
              required: true,
              options: ["Urbana", "Rural", "Mixta"]
            },
            {
              tipo: "text",
              label: "Región y municipio",
              required: true
            },
            {
              tipo: "multiple",
              label: "¿Cuáles son los principales retos que enfrenta su territorio?",
              required: true,
              options: [
                "Despoblación",
                "Pérdida de biodiversidad",
                "Escasez de empleo local",
                "Baja conectividad tecnológica",
                "Débil participación ciudadana"
              ]
            },
            {
              tipo: "multiple",
              label: "¿Cuáles son las principales oportunidades de su territorio?",
              required: true,
              options: [
                "Potencial de energías renovables",
                "Turismo sostenible",
                "Emprendimientos locales innovadores",
                "Tradiciones culturales y patrimonio",
                "Alianzas intersectoriales"
              ]
            }
          ]
        },
        {
          nombre: "Encuesta para Instituciones Académicas",
          descripcion: "Analizar oportunidades de colaboración en transferencia de conocimiento, I+D y formación.",
          campos: [
            {
              tipo: "text",
              label: "Institución académica/centro de investigación",
              required: true
            },
            {
              tipo: "select",
              label: "Ubicación",
              required: true,
              options: ["Zona rural", "Zona periurbana", "Zona urbana"]
            },
            {
              tipo: "multiple",
              label: "Área de especialización",
              required: true,
              options: [
                "Ciencias sociales",
                "Tecnología e innovación",
                "Medio ambiente",
                "Emprendimiento"
              ]
            },
            {
              tipo: "select",
              label: "¿Cómo evalúa la conexión entre su institución y el desarrollo territorial?",
              required: true,
              options: ["Muy débil", "Débil", "Media", "Fuerte", "Muy fuerte"]
            },
            {
              tipo: "select",
              label: "¿Ha participado en proyectos de innovación territorial?",
              required: true,
              options: ["Sí", "No"]
            },
            {
              tipo: "multiple",
              label: "Si respondió 'Sí', indique en qué áreas",
              required: false,
              options: [
                "Proyectos ambientales",
                "Desarrollo rural",
                "Digitalización",
                "Economía circular"
              ]
            },
            {
              tipo: "multiple",
              label: "¿Qué tipo de colaboración le gustaría establecer con los CIT?",
              required: true,
              options: [
                "Programas de formación",
                "Transferencia tecnológica",
                "Investigación aplicada",
                "Redes de conocimiento"
              ]
            }
          ]
        },
        {
          nombre: "Evaluación de Capacidades y Recursos",
          descripcion: "Identificar las capacidades y recursos disponibles en el territorio para el desarrollo de iniciativas de innovación.",
          campos: [
            {
              tipo: "select",
              label: "Nivel de desarrollo digital del territorio",
              required: true,
              options: [
                "Muy bajo",
                "Bajo",
                "Medio",
                "Alto",
                "Muy alto"
              ]
            },
            {
              tipo: "multiple",
              label: "Recursos territoriales disponibles",
              required: true,
              options: [
                "Espacios de coworking",
                "Centros de formación",
                "Laboratorios de innovación",
                "Infraestructura digital",
                "Centros de investigación"
              ]
            },
            {
              tipo: "text",
              label: "¿Qué iniciativas de innovación territorial se han desarrollado en los últimos años?",
              required: true
            },
            {
              tipo: "multiple",
              label: "Principales fortalezas del territorio",
              required: true,
              options: [
                "Capital humano cualificado",
                "Recursos naturales",
                "Tejido empresarial innovador",
                "Instituciones de conocimiento",
                "Redes de colaboración"
              ]
            }
          ]
        },
        {
          nombre: "Evaluación de Sostenibilidad y Adaptación al Cambio Climático",
          descripcion: "Analizar las iniciativas y capacidades territoriales en materia de sostenibilidad y adaptación al cambio climático.",
          campos: [
            {
              tipo: "multiple",
              label: "Iniciativas de sostenibilidad implementadas",
              required: true,
              options: [
                "Energías renovables",
                "Gestión de residuos",
                "Movilidad sostenible",
                "Economía circular",
                "Conservación biodiversidad"
              ]
            },
            {
              tipo: "select",
              label: "Nivel de vulnerabilidad al cambio climático",
              required: true,
              options: [
                "Muy bajo",
                "Bajo",
                "Medio",
                "Alto",
                "Muy alto"
              ]
            },
            {
              tipo: "text",
              label: "¿Qué medidas de adaptación al cambio climático se han implementado?",
              required: true
            },
            {
              tipo: "multiple",
              label: "Áreas prioritarias para la sostenibilidad",
              required: true,
              options: [
                "Eficiencia energética",
                "Gestión del agua",
                "Biodiversidad",
                "Residuos",
                "Educación ambiental"
              ]
            }
          ]
        }
      ];

      for (const type of defaultTypes) {
        await this.createSurveyType(type);
      }
    }
  }
  async updateSurveyType(id: number, update: Partial<SurveyType>): Promise<SurveyType> {
    const [updatedType] = await db
      .update(surveyTypes)
      .set(update)
      .where(eq(surveyTypes.id, id))
      .returning();

    if (!updatedType) {
      throw new Error("Survey type not found");
    }

    return updatedType;
  }
}

// Create a single instance
export const storage = new DatabaseStorage();

// Initialize survey types
storage.initializeSurveyTypes().catch(console.error);