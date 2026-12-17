import { noteSchema } from "../models/notes.model.js";
import type { InferSchemaType, HydratedDocument } from "mongoose";

// Define the Note type based on the noteSchema only objects
export type Note = InferSchemaType<typeof noteSchema>;
// Define the NoteDocument type for Mongoose documents
export type NoteDocument = HydratedDocument<Note>;




