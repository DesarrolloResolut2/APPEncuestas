import type { Express } from "express";
import { createServer } from "http";
import { storage } from "./storage";
import { insertRespondentSchema, insertSurveySchema, surveyStatus } from "@shared/schema";

export function registerRoutes(app: Express) {
  const httpServer = createServer(app);

  // Respondent routes
  app.post("/api/respondents", async (req, res) => {
    try {
      const data = insertRespondentSchema.parse(req.body);
      const respondent = await storage.createRespondent(data);
      res.json(respondent);
    } catch (error) {
      console.error("Error creating respondent:", error);
      res.status(400).json({ error: "Datos inválidos", details: error.message });
    }
  });

  app.get("/api/respondents/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const respondent = await storage.getRespondent(id);
    if (!respondent) {
      res.status(404).json({ error: "Encuestado no encontrado" });
      return;
    }

    // Obtener las encuestas del respondent
    const surveys = await storage.getSurveysByRespondent(id);
    res.json({ ...respondent, surveys });
  });

  app.get("/api/respondents", async (_req, res) => {
    const respondents = await storage.getRespondents();
    // Para cada respondent, obtener sus encuestas
    const respondentsWithSurveys = await Promise.all(
      respondents.map(async (respondent) => {
        const surveys = await storage.getSurveysByRespondent(respondent.id);
        return { ...respondent, surveys };
      })
    );
    res.json(respondentsWithSurveys);
  });

  // Agregar ruta DELETE para respondents
  app.delete("/api/respondents/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      // Primero eliminar todas las encuestas asociadas
      const surveys = await storage.getSurveysByRespondent(id);
      for (const survey of surveys) {
        await storage.deleteSurvey(survey.id);
      }
      // Luego eliminar el respondent
      await storage.deleteRespondent(id);
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ error: "Error al eliminar el encuestado" });
    }
  });

  // Survey routes
  app.post("/api/surveys", async (req, res) => {
    try {
      const data = insertSurveySchema.parse({
        ...req.body,
        estado: surveyStatus.PENDING
      });
      const survey = await storage.createSurvey(data);
      res.json(survey);
    } catch (error) {
      res.status(400).json({ error: "Datos inválidos" });
    }
  });

  app.get("/api/surveys/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const survey = await storage.getSurvey(id);
    if (!survey) {
      res.status(404).json({ error: "Encuesta no encontrada" });
      return;
    }
    res.json(survey);
  });

  app.get("/api/respondents/:id/surveys", async (req, res) => {
    const id = parseInt(req.params.id);
    const surveys = await storage.getSurveysByRespondent(id);
    res.json(surveys);
  });

  // Agregar ruta DELETE para surveys
  app.delete("/api/surveys/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteSurvey(id);
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ error: "Error al eliminar la encuesta" });
    }
  });

  app.put("/api/surveys/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const survey = await storage.updateSurvey(id, req.body);
      res.json(survey);
    } catch (error) {
      res.status(400).json({ error: "Error al actualizar la encuesta" });
    }
  });

  // Survey Types routes
  app.get("/api/survey-types", async (_req, res) => {
    const types = await storage.getSurveyTypes();
    res.json(types);
  });

  app.get("/api/survey-types/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const type = await storage.getSurveyType(id);
    if (!type) {
      res.status(404).json({ error: "Tipo de encuesta no encontrado" });
      return;
    }
    res.json(type);
  });

  // Añadir el endpoint PUT para actualizar tipos de encuesta
  app.put("/api/survey-types/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = req.body;

      // Validar que los campos sean correctos
      const surveyType = await storage.getSurveyType(id);
      if (!surveyType) {
        res.status(404).json({ error: "Tipo de encuesta no encontrado" });
        return;
      }

      // Actualizar el tipo de encuesta
      const updatedType = await storage.updateSurveyType(id, updateData);
      res.json(updatedType);
    } catch (error) {
      console.error("Error updating survey type:", error);
      res.status(400).json({ error: "Error al actualizar el tipo de encuesta" });
    }
  });

  return httpServer;
}