const config = require('../../config');
const { Sequelize } = require('sequelize');

// Override DATABASE to use in-memory sqlite before requiring the notes module
config.DATABASE = new Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false });

const { NotesDB, getNotes, saveNote, deleteAllNotes } = require('./notes');

describe('Notes DB plugin', () => {
    beforeAll(async () => {
        // Sync database and ensure it's empty
        await config.DATABASE.sync({ force: true });
    });

    beforeEach(async () => {
        // Clear notes before each test to ensure test isolation
        await deleteAllNotes();
    });

    afterAll(async () => {
        // Close DB connection after all tests
        await config.DATABASE.close();
    });

    it('should save a note to the database', async () => {
        const noteText = 'Test note 1';
        await saveNote(noteText);

        const notes = await getNotes();
        expect(notes).toHaveLength(1);
        expect(notes[0].note).toBe(noteText);
    });

    it('should retrieve all saved notes from the database', async () => {
        const noteText1 = 'Test note A';
        const noteText2 = 'Test note B';

        await saveNote(noteText1);
        await saveNote(noteText2);

        const notes = await getNotes();
        expect(notes).toHaveLength(2);

        const noteTexts = notes.map(n => n.note);
        expect(noteTexts).toContain(noteText1);
        expect(noteTexts).toContain(noteText2);
    });

    it('should successfully remove all notes from the database', async () => {
        await saveNote('Test note 1');
        await saveNote('Test note 2');

        let notes = await getNotes();
        expect(notes).toHaveLength(2);

        await deleteAllNotes();

        notes = await getNotes();
        expect(notes).toHaveLength(0);
    });
});
