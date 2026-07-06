const fs = require('fs');

describe('config.js', () => {
    let originalEnv;

    beforeEach(() => {
        originalEnv = process.env;
        process.env = { ...originalEnv };
        jest.resetModules();
    });

    afterEach(() => {
        process.env = originalEnv;
    });

    test('should use default values when environment variables are undefined', () => {
        // Clear all relevant environment variables
        delete process.env.DATABASE_URL;
        delete process.env.DEBUG;
        delete process.env.ASENA_SESSION;
        delete process.env.ANTI_LINK;
        delete process.env.LANGUAGE;
        delete process.env.WORK_TYPE;
        delete process.env.HANDLERS;
        delete process.env.HEROKU;
        delete process.env.SEND_READ;
        delete process.env.NO_ONLINE;

        const config = require('../config.js');

        expect(config.DATABASE_URL).toBe('./whatsasena.db');
        expect(config.DEBUG).toBe(false);
        expect(config.SESSION).toBe('');
        expect(config.ANTILINK).toBe('false');
        expect(config.LANG).toBe('TR');
        expect(config.WORKTYPE).toBe('private');
        expect(config.HANDLERS).toBe('^[.!;]');
        expect(config.SEND_READ).toBe(false);
        expect(config.NO_ONLINE).toBe(true);
        expect(config.HEROKU.HEROKU).toBe(false);
        expect(config.HEROKU.API_KEY).toBe('');
        expect(config.HEROKU.APP_NAME).toBe('');

        // Ensure that database object is created properly with sqlite since URL is default
        expect(config.DATABASE.options.dialect).toBe('sqlite');
        expect(config.DATABASE.options.storage).toBe('./whatsasena.db');
    });

    test('should use provided environment variables', () => {
        process.env.DATABASE_URL = 'postgres://user:pass@localhost:5432/mydb';
        process.env.DEBUG = 'true';
        process.env.ASENA_SESSION = 'my_session_token';
        process.env.ANTI_LINK = 'true';
        process.env.LANGUAGE = 'en';
        process.env.WORK_TYPE = 'public';
        process.env.HANDLERS = '^[!]';
        process.env.HEROKU = 'true';
        process.env.HEROKU_API_KEY = 'my_api_key';
        process.env.HEROKU_APP_NAME = 'my_app_name';
        process.env.SEND_READ = 'true';
        process.env.NO_ONLINE = 'false';

        const config = require('../config.js');

        expect(config.DATABASE_URL).toBe('postgres://user:pass@localhost:5432/mydb');
        expect(config.DEBUG).toBe(true); // convertToBool returns true for 'true'
        expect(config.SESSION).toBe('my_session_token');
        expect(config.ANTILINK).toBe('true');
        expect(config.LANG).toBe('EN'); // .toUpperCase() is called
        expect(config.WORKTYPE).toBe('public');
        expect(config.HANDLERS).toBe('^[!]');
        expect(config.SEND_READ).toBe(true); // convertToBool returns true for 'true'
        expect(config.NO_ONLINE).toBe(false); // convertToBool returns false for 'false'
        expect(config.HEROKU.HEROKU).toBe(true); // convertToBool returns true for 'true'
        expect(config.HEROKU.API_KEY).toBe('my_api_key');
        expect(config.HEROKU.APP_NAME).toBe('my_app_name');

        // Database connection dialect shouldn't be sqlite if it's a URL
        expect(config.DATABASE.options.dialect).toBe('postgres');
    });
});
