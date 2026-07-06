const { MessageType, Presence } = require('@adiwajshing/baileys');
const Message = require('./Message');
const ReplyMessage = require('./ReplyMessage');

jest.mock('./ReplyMessage');

describe('Message', () => {
    let mockClient;

    beforeEach(() => {
        mockClient = {
            deleteMessage: jest.fn(),
            sendMessage: jest.fn(),
            updatePresence: jest.fn(),
            chatRead: jest.fn(),
        };
        ReplyMessage.mockClear();
    });

    describe('constructor and _patch', () => {
        it('should correctly parse standard conversation message', () => {
            const data = {
                key: { id: 'test-id', remoteJid: 'user@s.whatsapp.net', fromMe: false },
                message: { conversation: 'Hello World' },
                unreadCount: 1,
                messageTimestamp: 1234567890
            };

            const msg = new Message(mockClient, data);

            expect(msg.id).toBe('test-id');
            expect(msg.jid).toBe('user@s.whatsapp.net');
            expect(msg.fromMe).toBe(false);
            expect(msg.message).toBe('Hello World');
            expect(msg.unreadCount).toBe(1);
            expect(msg.timestamp).toBe(1234567890);
            expect(msg.data).toEqual(data);
            expect(msg.reply_message).toBe(false);
            expect(msg.mention).toBe(false);
        });

        it('should correctly parse extended text message', () => {
            const data = {
                key: { id: 'test-id', remoteJid: 'user@s.whatsapp.net', fromMe: true },
                message: { extendedTextMessage: { text: 'Extended Text' } },
                unreadCount: 0,
                messageTimestamp: { low: 1234567891, high: 0 }
            };

            const msg = new Message(mockClient, data);

            expect(msg.id).toBe('test-id');
            expect(msg.message).toBe('Extended Text');
            expect(msg.timestamp).toBe(1234567891);
        });

        it('should correctly parse reply message', () => {
            const contextInfo = { quotedMessage: { conversation: 'Quoted Text' } };
            const data = {
                key: { id: 'test-id', remoteJid: 'user@s.whatsapp.net', fromMe: false },
                message: { extendedTextMessage: { text: 'Reply Text', contextInfo } },
                unreadCount: 0,
                messageTimestamp: 1234567890
            };

            const msg = new Message(mockClient, data);

            expect(msg.reply_message).toBeTruthy();
            expect(ReplyMessage).toHaveBeenCalledWith(mockClient, contextInfo);
        });

        it('should correctly parse mentions', () => {
            const mentionedJid = ['user2@s.whatsapp.net'];
            const data = {
                key: { id: 'test-id', remoteJid: 'user@s.whatsapp.net', fromMe: false },
                message: { extendedTextMessage: { text: 'Mention', contextInfo: { mentionedJid } } },
                unreadCount: 0,
                messageTimestamp: 1234567890
            };

            const msg = new Message(mockClient, data);

            expect(msg.mention).toBe(mentionedJid);
        });

        it('should handle undefined id', () => {
            const data = {
                key: { remoteJid: 'user@s.whatsapp.net', fromMe: false },
                message: { conversation: 'Hello' },
                unreadCount: 0,
                messageTimestamp: 1234567890
            };

            const msg = new Message(mockClient, data);
            expect(msg.id).toBeUndefined();
        });
    });

    describe('actions', () => {
        let msg;
        beforeEach(() => {
            const data = {
                key: { id: 'test-id', remoteJid: 'user@s.whatsapp.net', fromMe: false },
                message: { conversation: 'Hello World' },
                unreadCount: 1,
                messageTimestamp: 1234567890
            };
            msg = new Message(mockClient, data);
        });

        it('should call client.deleteMessage on delete()', async () => {
            mockClient.deleteMessage.mockResolvedValue('deleted');

            const result = await msg.delete();

            expect(mockClient.deleteMessage).toHaveBeenCalledWith('user@s.whatsapp.net', {
                id: 'test-id',
                remoteJid: 'user@s.whatsapp.net',
                fromMe: true
            });
            expect(result).toBe('deleted');
        });

        it('should call client.sendMessage on reply() and return new Message', async () => {
            const replyData = {
                key: { id: 'reply-id', remoteJid: 'user@s.whatsapp.net', fromMe: true },
                message: { conversation: 'Reply Back' },
                unreadCount: 0,
                messageTimestamp: 1234567891
            };
            mockClient.sendMessage.mockResolvedValue(replyData);

            const result = await msg.reply('Reply Back');

            expect(mockClient.sendMessage).toHaveBeenCalledWith('user@s.whatsapp.net', 'Reply Back', MessageType.text);
            expect(result).toBeInstanceOf(Message);
            expect(result.id).toBe('reply-id');
        });

        it('should call client.sendMessage on sendMessage()', async () => {
            mockClient.sendMessage.mockResolvedValue('sent');

            const result = await msg.sendMessage('Content', MessageType.text, { quoted: null });

            expect(mockClient.sendMessage).toHaveBeenCalledWith('user@s.whatsapp.net', 'Content', MessageType.text, { quoted: null });
            expect(result).toBe('sent');
        });

        it('should call client.updatePresence on sendTyping()', async () => {
            mockClient.updatePresence.mockResolvedValue('typing');

            const result = await msg.sendTyping();

            expect(mockClient.updatePresence).toHaveBeenCalledWith('user@s.whatsapp.net', Presence.composing);
            expect(result).toBe('typing');
        });

        it('should call client.chatRead on sendRead()', async () => {
            mockClient.chatRead.mockResolvedValue('read');

            const result = await msg.sendRead();

            expect(mockClient.chatRead).toHaveBeenCalledWith('user@s.whatsapp.net');
            expect(result).toBe('read');
        });
    });
});
