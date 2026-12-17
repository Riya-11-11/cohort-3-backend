import noteModel from "../models/notes.model.js";
class NoteDao {
    noteModel;
    async createNote(note) {
        const newNote = await this.noteModel.create(note);
        return newNote;
    }
    async getNoteById(id) {
        const note = await this.noteModel.findById(id);
        return note;
    }
    async listNotes() {
        const notes = await this.noteModel.find();
        return notes;
    }
    constructor(noteModel) {
        this.noteModel = noteModel;
    }
}
const NoteDaoInstance = new NoteDao(noteModel);
export default NoteDaoInstance;
