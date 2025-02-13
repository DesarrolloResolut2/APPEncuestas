import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const respondents = pgTable("respondents", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull(),
  apellidos: text("apellidos").notNull(),
  cargo: text("cargo").notNull(),
  provincia: text("provincia").notNull(),
  organizacion: text("organizacion").notNull(),
  email: text("email").notNull(),
  telefono: text("telefono").notNull(),
});

export const surveyFieldSchema = z.object({
  tipo: z.enum(["text", "select", "rating", "multiple"]),
  label: z.string(),
  required: z.boolean(),
  options: z.array(z.union([z.string(), z.number()])).optional(),
  metadata: z.object({
    trait: z.enum(["E", "A", "C", "N", "O"]).optional(),
    inverted: z.boolean().optional()
  }).optional()
});

export const surveyTypes = pgTable("survey_types", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull(),
  descripcion: text("descripcion").notNull(),
  campos: jsonb("campos").$type<z.infer<typeof surveyFieldSchema>[]>().notNull(),
});

export const surveys = pgTable("surveys", {
  id: serial("id").primaryKey(),
  respondentId: integer("respondent_id").notNull(),
  surveyTypeId: integer("survey_type_id").notNull(),
  respuestas: jsonb("respuestas").notNull(),
  estado: text("estado").notNull(),
  fechaCreacion: timestamp("fecha_creacion").notNull().defaultNow(),
  fechaActualizacion: timestamp("fecha_actualizacion").notNull().defaultNow(),
});

export const insertRespondentSchema = createInsertSchema(respondents);
export const insertSurveySchema = createInsertSchema(surveys);
export const insertSurveyTypeSchema = createInsertSchema(surveyTypes);

export type Respondent = typeof respondents.$inferSelect;
export type InsertRespondent = typeof respondents.$inferInsert;
export type Survey = typeof surveys.$inferSelect;
export type InsertSurvey = typeof surveys.$inferInsert;
export type SurveyType = typeof surveyTypes.$inferSelect;
export type InsertSurveyType = typeof surveyTypes.$inferInsert;
export type SurveyField = z.infer<typeof surveyFieldSchema>;

export const surveyStatus = {
  PENDING: 'pending',
  COMPLETED: 'completed',
} as const;