const StringSession = require('./StringSession');

describe('StringSession', () => {
    let session;

    beforeEach(() => {
        session = new StringSession();
    });

    describe('deCrypt', () => {
        it('should throw an error for an invalid string session', () => {
            const invalidString = "ASENA;;;invalidbase64!@#$";
            expect(() => session.deCrypt(invalidString)).toThrow();
        });
    });
});
