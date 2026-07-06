const Message = require('../whatsasena/Message');

describe('Message', () => {
    let mockClient;
    let mockData;
    let message;

    beforeEach(() => {
        mockClient = {
            deleteMessage: jest.fn().mockResolvedValue(true)
        };
        mockData = {
            key: {
                id: 'test-id',
                remoteJid: 'test-jid',
                fromMe: false
            },
            message: {
                extendedTextMessage: {
                    text: 'Hello World',
                    contextInfo: {
                        quotedMessage: null,
                        mentionedJid: null
                    }
                }
            },
            unreadCount: 1,
            messageTimestamp: 1234567890
        };
        message = new Message(mockClient, mockData);
    });

    it('should initialize correctly', () => {
        expect(message.id).toBe('test-id');
        expect(message.jid).toBe('test-jid');
        expect(message.fromMe).toBe(false);
        expect(message.message).toBe('Hello World');
        expect(message.unreadCount).toBe(1);
        expect(message.timestamp).toBe(1234567890);
    });

    it('should delete message correctly', async () => {
        const result = await message.delete();

        expect(mockClient.deleteMessage).toHaveBeenCalledTimes(1);
        expect(mockClient.deleteMessage).toHaveBeenCalledWith('test-jid', {
            id: 'test-id',
            remoteJid: 'test-jid',
            fromMe: true
        });
        expect(result).toBe(true);
    });
});
