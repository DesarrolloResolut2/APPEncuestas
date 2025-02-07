import { Respondent, InsertRespondent, Survey, InsertSurvey, SurveyType, InsertSurveyType } from "@shared/schema";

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
}

export class MemStorage implements IStorage {
  private respondents: Map<number, Respondent>;
  private surveys: Map<number, Survey>;
  private surveyTypes: Map<number, SurveyType>;
  private currentId: { [key: string]: number };

  constructor() {
    // Intentar cargar datos del localStorage
    const savedData = this.loadFromStorage();

    this.respondents = new Map(savedData.respondents || []);
    this.surveys = new Map(savedData.surveys || []);
    this.surveyTypes = new Map();
    this.currentId = savedData.currentId || { respondents: 1, surveys: 1, surveyTypes: 1 };

    // Inicializar tipos de encuesta
    this.initializeSurveyTypes();
  }

  private saveToStorage() {
    const data = {
      respondents: Array.from(this.respondents.entries()),
      surveys: Array.from(this.surveys.entries()),
      currentId: this.currentId
    };
    try {
      localStorage.setItem('surveyAppData', JSON.stringify(data));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  private loadFromStorage() {
    try {
      const savedData = localStorage.getItem('surveyAppData');
      return savedData ? JSON.parse(savedData) : {};
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      return {};
    }
  }

  private initializeSurveyTypes() {
    const defaultTypes: InsertSurveyType[] = [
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
      }
    ];

    defaultTypes.forEach(type => {
      const id = this.currentId.surveyTypes++;
      const newType = { ...type, id };
      this.surveyTypes.set(id, newType);
    });
  }

  async getRespondents(): Promise<Respondent[]> {
    return Array.from(this.respondents.values());
  }

  async getRespondent(id: number): Promise<Respondent | undefined> {
    return this.respondents.get(id);
  }

  async createRespondent(respondent: InsertRespondent): Promise<Respondent> {
    const id = this.currentId.respondents++;
    const newRespondent = { ...respondent, id };
    this.respondents.set(id, newRespondent);
    this.saveToStorage();
    return newRespondent;
  }

  async getSurvey(id: number): Promise<Survey | undefined> {
    return this.surveys.get(id);
  }

  async createSurvey(survey: InsertSurvey): Promise<Survey> {
    const id = this.currentId.surveys++;
    const newSurvey = {
      ...survey,
      id,
      fechaCreacion: new Date(),
      fechaActualizacion: new Date()
    };
    this.surveys.set(id, newSurvey);
    this.saveToStorage();
    return newSurvey;
  }

  async updateSurvey(id: number, update: Partial<Survey>): Promise<Survey> {
    const survey = this.surveys.get(id);
    if (!survey) throw new Error("Survey not found");

    const updatedSurvey = {
      ...survey,
      ...update,
      fechaActualizacion: new Date()
    };
    this.surveys.set(id, updatedSurvey);
    this.saveToStorage();
    return updatedSurvey;
  }

  async getSurveysByRespondent(respondentId: number): Promise<Survey[]> {
    return Array.from(this.surveys.values())
      .filter(survey => survey.respondentId === respondentId);
  }

  async getSurveyTypes(): Promise<SurveyType[]> {
    return Array.from(this.surveyTypes.values());
  }

  async getSurveyType(id: number): Promise<SurveyType | undefined> {
    return this.surveyTypes.get(id);
  }

  async createSurveyType(type: InsertSurveyType): Promise<SurveyType> {
    const id = this.currentId.surveyTypes++;
    const newType = { ...type, id };
    this.surveyTypes.set(id, newType);
    this.saveToStorage();
    return newType;
  }

  async deleteRespondent(id: number): Promise<void> {
    const surveys = await this.getSurveysByRespondent(id);
    for (const survey of surveys) {
      await this.deleteSurvey(survey.id);
    }
    this.respondents.delete(id);
    this.saveToStorage();
  }

  async deleteSurvey(id: number): Promise<void> {
    this.surveys.delete(id);
    this.saveToStorage();
  }
}

// Create a single instance
let storage: IStorage;

// Check if we're in a browser environment
if (typeof window !== 'undefined') {
  storage = new MemStorage();
} else {
  // Server-side storage
  storage = new MemStorage();
}

export { storage };