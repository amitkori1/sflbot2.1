const fs = require('fs');
const StringSession = require('./StringSession');

describe('StringSession', () => {
    let session;
    const testDict = { key: 'value', another: 123 };
    let testString;

    beforeEach(() => {
        session = new StringSession();
        testString = session.createStringSession(testDict);
    });

    afterEach(() => {
        jest.restoreAllMocks();
        delete process.env.ASENA_SESSION;
        delete process.env.STRING_SESSION;
    });

    it('should create a valid string session', () => {
        expect(testString).toMatch(/^ASENA;;;/);
        const base64Part = testString.split(';;;')[1];
        expect(JSON.parse(Buffer.from(base64Part, 'base64').toString('utf-8'))).toEqual(testDict);
    });

    it('should decrypt a valid string session passed as an argument', () => {
        jest.spyOn(fs, 'existsSync').mockReturnValue(false);
        const decrypted = session.deCrypt(testString);
        expect(decrypted).toEqual(testDict);
    });

    it('should decrypt from process.env if ASENA_SESSION is present and no argument is passed', () => {
        process.env.ASENA_SESSION = 'true';
        process.env.STRING_SESSION = testString;
        const decrypted = session.deCrypt();
        expect(decrypted).toEqual(testDict);
    });

    it('should decrypt from a file if the string matches an existing file path', () => {
        const filePath = './session.txt';
        jest.spyOn(fs, 'existsSync').mockReturnValue(true);
        jest.spyOn(fs, 'readFileSync').mockReturnValue(testString);

        const decrypted = session.deCrypt(filePath);

        expect(fs.existsSync).toHaveBeenCalledWith(filePath);
        expect(fs.readFileSync).toHaveBeenCalledWith(filePath, {encoding:'utf8', flag:'r'});
        expect(decrypted).toEqual(testDict);
    });

    it('should return undefined if the string does not contain ;;;', () => {
        jest.spyOn(fs, 'existsSync').mockReturnValue(false);
        const decrypted = session.deCrypt('INVALID_SESSION_STRING');
        expect(decrypted).toBeUndefined();
    });
});
