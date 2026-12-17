import { Router } from "express";
import { createNoteController } from "../controller/notes.controller.js";

const router = Router();

/**
 * POST /api/notes
 * req.body:{title:string, content:String}
 */

router.post("/", createNoteController);

export default router;
