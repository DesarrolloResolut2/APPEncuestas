import { Respondent, InsertRespondent, Survey, InsertSurvey, SurveyType, InsertSurveyType } from "@shared/schema";

export interface IStorage {
  // Respondents
  getRespondent(id: number): Promise<Respondent | undefined>;
  createRespondent(respondent: InsertRespondent): Promise<Respondent>;
  
  // Surveys
  getSurvey(id: number): Promise<Survey | undefined>;
  createSurvey(survey: InsertSurvey): Promise<Survey>;
  updateSurvey(id: number, survey: Partial<Survey>): Promise<Survey>;
  getSurveysByRespondent(respondentId: number): Promise<Survey[]>;
  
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
    this.respondents = new Map();
    this.surveys = new Map();
    this.surveyTypes = new Map();
    this.currentId = { respondents: 1, surveys: 1, surveyTypes: 1 };
    
    // Add default survey types
    this.initializeSurveyTypes();
  }

  private initializeSurveyTypes() {
    const defaultTypes: InsertSurveyType[] = [
      {
        nombre: "Satisfacción General",
        descripcion: "Encuesta para evaluar la satisfacción general del servicio",
        campos: [
          { tipo: "rating", label: "Nivel de satisfacción", required: true },
          { tipo: "text", label: "Comentarios", required: false }
        ]
      },
      {
        nombre: "Evaluación de Producto",
        descripcion: "Encuesta para evaluar productos específicos",
        campos: [
          { tipo: "select", label: "Producto", options: ["A", "B", "C"], required: true },
          { tipo: "rating", label: "Calidad", required: true },
          { tipo: "text", label: "Sugerencias", required: false }
        ]
      }
    ];

    defaultTypes.forEach(type => this.createSurveyType(type));
  }

  async getRespondent(id: number): Promise<Respondent | undefined> {
    return this.respondents.get(id);
  }

  async createRespondent(respondent: InsertRespondent): Promise<Respondent> {
    const id = this.currentId.respondents++;
    const newRespondent = { ...respondent, id };
    this.respondents.set(id, newRespondent);
    return newRespondent;
  }

  async getSurvey(id: number): Promise<Survey | undefined> {
    return this.surveys.get(id);
  }

  async createSurvey(survey: InsertSurvey): Promise<Survey> {
    const id = this.currentId.surveys++;
    const newSurvey = { ...survey, id };
    this.surveys.set(id, newSurvey);
    return newSurvey;
  }

  async updateSurvey(id: number, update: Partial<Survey>): Promise<Survey> {
    const survey = this.surveys.get(id);
    if (!survey) throw new Error("Survey not found");
    
    const updatedSurvey = { ...survey, ...update };
    this.surveys.set(id, updatedSurvey);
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
    return newType;
  }
}

export const storage = new MemStorage();
