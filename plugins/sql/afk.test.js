const { Sequelize, DataTypes } = require('sequelize');

const mockSequelize = new Sequelize({
  dialect: 'sqlite',
  storage: ':memory:',
  logging: false,
});

jest.mock('../../config', () => ({
  DATABASE: mockSequelize
}));

const { AFKDB, getStatus, setStatus } = require('./afk');

describe('AFK SQL Plugin', () => {
    beforeAll(async () => {
        await mockSequelize.sync({ force: true });
    });

    afterAll(async () => {
        await mockSequelize.close();
    });

    beforeEach(async () => {
        await AFKDB.destroy({ truncate: true });
    });

    test('getStatus should return false when empty', async () => {
        const status = await getStatus('afk');
        expect(status).toBe(false);
    });

    test('setStatus should insert a new message and getStatus should return true if message is afk', async () => {
        await setStatus('afk');
        const status = await getStatus('afk');
        expect(status).toBe(true);
    });

    test('getStatus should return false if message is not afk', async () => {
        await setStatus('not afk');
        const status = await getStatus('not afk');
        expect(status).toBe(false);
    });

    test('setStatus should update an existing message', async () => {
        await setStatus('afk');
        const count = await AFKDB.count();
        expect(count).toBe(1);

        await setStatus('afk');
        const newCount = await AFKDB.count();
        expect(newCount).toBe(1);

        const status = await getStatus('afk');
        expect(status).toBe(true);
    });
});
