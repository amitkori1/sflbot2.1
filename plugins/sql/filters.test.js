const { Sequelize } = require('sequelize');

// Create a new memory-based Sequelize instance for tests
const testDb = new Sequelize('sqlite::memory:', { logging: false });
const config = require('../../config');
// Override config DATABASE to avoid mutating the real database
config.DATABASE = testDb;

const { FiltersDB, getFilter, setFilter, deleteFilter } = require('./filters');

describe('filters database', () => {
    beforeAll(async () => {
        await config.DATABASE.sync({ force: true });
    });

    afterAll(async () => {
        await config.DATABASE.close();
    });

    beforeEach(async () => {
        await FiltersDB.destroy({ truncate: true });
    });

    it('should set a new filter', async () => {
        const result = await setFilter('123@s.whatsapp.net', 'hello', 'world', false);
        expect(result.chat).toBe('123@s.whatsapp.net');
        expect(result.pattern).toBe('hello');
        expect(result.text).toBe('world');
        expect(result.regex).toBe(false);
    });

    it('should update an existing filter', async () => {
        await setFilter('123@s.whatsapp.net', 'hello', 'world', false);
        const result = await setFilter('123@s.whatsapp.net', 'hello', 'updated_world', true);

        expect(result.chat).toBe('123@s.whatsapp.net');
        expect(result.pattern).toBe('hello');
        expect(result.text).toBe('updated_world');
        expect(result.regex).toBe(true);
    });

    it('should get all filters for a chat', async () => {
        await setFilter('123@s.whatsapp.net', 'hello', 'world', false);
        await setFilter('123@s.whatsapp.net', 'hi', 'universe', true);

        const result = await getFilter('123@s.whatsapp.net');
        expect(result).not.toBe(false);
        expect(result.length).toBe(2);
        const patterns = result.map(r => r.pattern);
        expect(patterns).toContain('hello');
        expect(patterns).toContain('hi');
    });

    it('should get a specific filter', async () => {
        await setFilter('123@s.whatsapp.net', 'hello', 'world', false);
        await setFilter('123@s.whatsapp.net', 'hi', 'universe', true);

        const result = await getFilter('123@s.whatsapp.net', 'hello');
        expect(result).not.toBe(false);
        expect(result.length).toBe(1);
        expect(result[0].pattern).toBe('hello');
        expect(result[0].text).toBe('world');
    });

    it('should return false when getting a non-existent filter', async () => {
        const result = await getFilter('123@s.whatsapp.net', 'hello');
        expect(result).toBe(false);
    });

    it('should delete a filter', async () => {
        await setFilter('123@s.whatsapp.net', 'hello', 'world', false);

        const deleteResult = await deleteFilter('123@s.whatsapp.net', 'hello');
        expect(deleteResult).not.toBe(false);

        const getResult = await getFilter('123@s.whatsapp.net', 'hello');
        expect(getResult).toBe(false);
    });

    it('should return false when deleting a non-existent filter', async () => {
        const result = await deleteFilter('123@s.whatsapp.net', 'hello');
        expect(result).toBe(false);
    });
});
