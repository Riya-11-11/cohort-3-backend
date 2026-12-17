import { Router } from "express";
import { createNoteController, getNoteController } from "../controller/notes.controller.js";
import { asyncHandler } from "../utils/error.utils.js";

const router = Router();

/**
 * POST /api/notes
 * req.body:{title:string, content:string}
 */

router.post("/", asyncHandler(createNoteController));

/**
 * GET /api/notes/:id
 * Retrieves all notes from the database.
 */

router.get("/:id", asyncHandler<{ id: string }>(getNoteController));
export default router;
