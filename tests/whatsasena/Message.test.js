const Message = require('../../whatsasena/Message');
const { MessageType } = require('@adiwajshing/baileys');

describe('Message', () => {
    let mockClient;
    let message;

    beforeEach(() => {
        mockClient = {
            sendMessage: jest.fn().mockResolvedValue('success')
        };
        // We only initialize the client and set the required fields manually
        // to isolate the sendMessage test from _patch logic.
        message = new Message(mockClient);
        message.jid = 'test-jid';
    });

    describe('sendMessage', () => {
        it('should call client.sendMessage with correct arguments (with default type)', async () => {
            const result = await message.sendMessage('Hello');

            expect(mockClient.sendMessage).toHaveBeenCalledTimes(1);
            expect(mockClient.sendMessage).toHaveBeenCalledWith('test-jid', 'Hello', MessageType.text, undefined);
            expect(result).toBe('success');
        });

        it('should call client.sendMessage with correct arguments (with explicit type and options)', async () => {
            const options = { quoted: 'quoted-msg' };
            const result = await message.sendMessage('Hello', MessageType.image, options);

            expect(mockClient.sendMessage).toHaveBeenCalledTimes(1);
            expect(mockClient.sendMessage).toHaveBeenCalledWith('test-jid', 'Hello', MessageType.image, options);
            expect(result).toBe('success');
        });
    });
});
