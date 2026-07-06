const { Sequelize } = require('sequelize');

// Create mock sequelize outside jest.mock and prefix with mock to satisfy jest rules
const mockSequelize = new Sequelize({
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false
});

// Mock config before requiring greetings.js
jest.mock('../../config', () => {
    return {
        DATABASE: mockSequelize
    };
});

const greetings = require('./greetings');

describe('Greetings SQL Plugin', () => {
    beforeAll(async () => {
        await greetings.GreetingsDB.sync({ force: true });
    });

    afterEach(async () => {
        await greetings.GreetingsDB.destroy({ where: {}, truncate: true });
    });

    describe('getMessage', () => {
        it('should return false if no message exists', async () => {
            const msg = await greetings.getMessage('test@s.whatsapp.net', 'welcome');
            expect(msg).toBe(false);
        });

        it('should return message data if it exists', async () => {
            await greetings.GreetingsDB.create({
                chat: 'test@s.whatsapp.net',
                type: 'welcome',
                message: 'Hello there'
            });

            const msg = await greetings.getMessage('test@s.whatsapp.net', 'welcome');
            expect(msg).toHaveProperty('chat', 'test@s.whatsapp.net');
            expect(msg).toHaveProperty('type', 'welcome');
            expect(msg).toHaveProperty('message', 'Hello there');
        });
    });

    describe('setMessage', () => {
        it('should create a new message if one does not exist', async () => {
            await greetings.setMessage('test2@s.whatsapp.net', 'goodbye', 'Goodbye!');

            const msg = await greetings.GreetingsDB.findOne({
                where: { chat: 'test2@s.whatsapp.net', type: 'goodbye' }
            });

            expect(msg).not.toBeNull();
            expect(msg.message).toBe('Goodbye!');
        });

        it('should update an existing message', async () => {
            await greetings.GreetingsDB.create({
                chat: 'test3@s.whatsapp.net',
                type: 'welcome',
                message: 'Old message'
            });

            await greetings.setMessage('test3@s.whatsapp.net', 'welcome', 'New message');

            const msg = await greetings.GreetingsDB.findOne({
                where: { chat: 'test3@s.whatsapp.net', type: 'welcome' }
            });

            expect(msg.message).toBe('New message');
        });
    });

    describe('deleteMessage', () => {
        it('should delete an existing message', async () => {
            await greetings.GreetingsDB.create({
                chat: 'test4@s.whatsapp.net',
                type: 'welcome',
                message: 'To be deleted'
            });

            await greetings.deleteMessage('test4@s.whatsapp.net', 'welcome');

            const msg = await greetings.GreetingsDB.findOne({
                where: { chat: 'test4@s.whatsapp.net', type: 'welcome' }
            });

            expect(msg).toBeNull();
        });
    });
});
