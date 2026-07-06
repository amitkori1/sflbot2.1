const { MessageType, Presence } = require('@adiwajshing/baileys');
const ReplyMessage = require('./ReplyMessage');

describe('ReplyMessage', () => {
    let mockClient;

    beforeEach(() => {
        mockClient = {
            deleteMessage: jest.fn(),
            sendMessage: jest.fn(),
            updatePresence: jest.fn(),
            downloadAndSaveMediaMessage: jest.fn(),
        };
    });

    it('should correctly parse text conversation messages', () => {
        const data = {
            stanzaId: 'stanza123',
            participant: 'user123@s.whatsapp.net',
            quotedMessage: {
                conversation: 'Hello there'
            }
        };

        const replyMessage = new ReplyMessage(mockClient, data);

        expect(replyMessage.id).toBe('stanza123');
        expect(replyMessage.jid).toBe('user123@s.whatsapp.net');
        expect(replyMessage.message).toBe('Hello there');
        expect(replyMessage.text).toBe('Hello there');
        expect(replyMessage.image).toBe(false);
        expect(replyMessage.video).toBe(false);
        expect(replyMessage.data).toBe(data);
    });

    it('should correctly parse image messages', () => {
        const data = {
            stanzaId: 'stanza123',
            participant: 'user123@s.whatsapp.net',
            quotedMessage: {
                imageMessage: {
                    caption: null,
                    url: 'http://example.com/image.jpg',
                    mimetype: 'image/jpeg',
                    height: 800,
                    width: 600,
                    mediaKey: 'key123'
                }
            },
            message: {
                imageMessage: {
                    caption: 'Fallback caption'
                }
            }
        };

        const replyMessage = new ReplyMessage(mockClient, data);

        expect(replyMessage.id).toBe('stanza123');
        expect(replyMessage.jid).toBe('user123@s.whatsapp.net');
        expect(replyMessage.message).toBe('Fallback caption');
        expect(replyMessage.caption).toBe('Fallback caption');
        expect(replyMessage.url).toBe('http://example.com/image.jpg');
        expect(replyMessage.mimetype).toBe('image/jpeg');
        expect(replyMessage.height).toBe(800);
        expect(replyMessage.width).toBe(600);
        expect(replyMessage.mediaKey).toBe('key123');
        expect(replyMessage.image).toBe(true);
        expect(replyMessage.video).toBe(false);
    });

    it('should correctly parse video messages', () => {
        const data = {
            stanzaId: 'stanza123',
            participant: 'user123@s.whatsapp.net',
            quotedMessage: {
                videoMessage: {
                    caption: null,
                    url: 'http://example.com/video.mp4',
                    mimetype: 'video/mp4',
                    height: 1080,
                    width: 1920,
                    mediaKey: 'key456'
                }
            },
            message: {
                videoMessage: {
                    caption: 'Video fallback caption'
                }
            }
        };

        const replyMessage = new ReplyMessage(mockClient, data);

        expect(replyMessage.message).toBe('Video fallback caption');
        expect(replyMessage.caption).toBe('Video fallback caption');
        expect(replyMessage.url).toBe('http://example.com/video.mp4');
        expect(replyMessage.mimetype).toBe('video/mp4');
        expect(replyMessage.height).toBe(1080);
        expect(replyMessage.width).toBe(1920);
        expect(replyMessage.mediaKey).toBe('key456');
        expect(replyMessage.video).toBe(true);
    });

    it('should call client.deleteMessage on delete()', async () => {
        const data = {
            stanzaId: 'stanza123',
            participant: 'user123@s.whatsapp.net'
        };

        const replyMessage = new ReplyMessage(mockClient, data);
        await replyMessage.delete();

        expect(mockClient.deleteMessage).toHaveBeenCalledWith('user123@s.whatsapp.net', {
            id: 'stanza123',
            remoteJid: 'user123@s.whatsapp.net',
            fromMe: true
        });
    });

    it('should call client.sendMessage on sendMessage()', async () => {
        const data = {
            stanzaId: 'stanza123',
            participant: 'user123@s.whatsapp.net'
        };

        const replyMessage = new ReplyMessage(mockClient, data);
        await replyMessage.sendMessage('Test message', MessageType.text, { quoted: true });

        expect(mockClient.sendMessage).toHaveBeenCalledWith('user123@s.whatsapp.net', 'Test message', MessageType.text, { quoted: true });
    });

    it('should call client.updatePresence on sendTyping()', async () => {
        const data = {
            stanzaId: 'stanza123',
            participant: 'user123@s.whatsapp.net'
        };

        const replyMessage = new ReplyMessage(mockClient, data);
        await replyMessage.sendTyping();

        expect(mockClient.updatePresence).toHaveBeenCalledWith('user123@s.whatsapp.net', Presence.composing);
    });

    it('should call client.downloadAndSaveMediaMessage and return path on download() for image', async () => {
        const data = {
            stanzaId: 'stanza123',
            participant: 'user123@s.whatsapp.net',
            quotedMessage: {
                imageMessage: {
                    mimetype: 'image/png'
                }
            }
        };

        const replyMessage = new ReplyMessage(mockClient, data);
        const result = await replyMessage.download('test_location');

        expect(mockClient.downloadAndSaveMediaMessage).toHaveBeenCalledWith(data.quotedMessage.imageMessage, 'test_location');
        expect(result).toBe('stanza123.png');
    });

    it('should return false on download() if not an image', async () => {
        const data = {
            stanzaId: 'stanza123',
            participant: 'user123@s.whatsapp.net',
            quotedMessage: {
                conversation: 'Not an image'
            }
        };

        const replyMessage = new ReplyMessage(mockClient, data);
        const result = await replyMessage.download();

        expect(mockClient.downloadAndSaveMediaMessage).not.toHaveBeenCalled();
        expect(result).toBe(false);
    });
});
