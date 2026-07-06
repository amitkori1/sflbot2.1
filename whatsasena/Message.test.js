const Message = require('./Message');
const { MessageType } = require('@adiwajshing/baileys');

describe('Message Class', () => {
    let mockClient;
    let mockData;

    beforeEach(() => {
        // Mock client with sendMessage method
        mockClient = {
            sendMessage: jest.fn()
        };

        // Mock data matching the structure expected by the Message constructor
        mockData = {
            key: {
                id: 'test_id',
                remoteJid: 'test_jid',
                fromMe: false
            },
            message: {
                conversation: 'hello test'
            },
            unreadCount: 1,
            messageTimestamp: 1620000000
        };
    });

    describe('reply()', () => {
        it('should call client.sendMessage with correct arguments and return a new Message', async () => {
            // Setup the mock response for sendMessage
            const mockedSendMessageResponse = {
                key: {
                    id: 'new_reply_id',
                    remoteJid: 'test_jid',
                    fromMe: true
                },
                message: {
                    conversation: 'test reply text'
                },
                unreadCount: 0,
                messageTimestamp: 1620000010
            };

            mockClient.sendMessage.mockResolvedValue(mockedSendMessageResponse);

            // Create the initial Message instance
            const msg = new Message(mockClient, mockData);

            // Call the reply method
            const textToReply = 'test reply text';
            const result = await msg.reply(textToReply);

            // Verify client.sendMessage was called correctly
            expect(mockClient.sendMessage).toHaveBeenCalledTimes(1);
            expect(mockClient.sendMessage).toHaveBeenCalledWith(
                mockData.key.remoteJid,
                textToReply,
                MessageType.text
            );

            // Verify the result is a new Message instance
            expect(result).toBeInstanceOf(Message);

            // Verify the properties of the new Message instance
            expect(result.id).toBe('new_reply_id');
            expect(result.jid).toBe('test_jid');
            expect(result.fromMe).toBe(true);
            expect(result.message).toBe('test reply text');
        });
    });
});
