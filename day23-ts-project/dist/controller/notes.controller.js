import NoteDao from "../dao/notes.dao.js";
import sendResponse from "../utils/response.utils.js";
export async function createNoteController(req, res) {
    const { title, content } = req.body;
    const newNote = await NoteDao.createNote({ title, content });
    sendResponse(res, 201, "Note created successfully", newNote);
    return;
}
