const ReplyMessage = require('../whatsasena/ReplyMessage');

// Mock Baileys client
const mockClient = {
    deleteMessage: jest.fn(),
    sendMessage: jest.fn(),
    updatePresence: jest.fn(),
    downloadAndSaveMediaMessage: jest.fn(),
};

describe('ReplyMessage', () => {
    describe('_patch', () => {
        it('should correctly handle imageMessage with null caption', () => {
            const data = {
                stanzaId: '123',
                participant: '123@s.whatsapp.net',
                quotedMessage: {
                    imageMessage: {
                        caption: null,
                        url: 'http://example.com/image.jpg',
                        mimetype: 'image/jpeg',
                        height: 100,
                        width: 100,
                        mediaKey: 'key',
                    }
                },
                message: {
                    imageMessage: {
                        caption: 'fallback caption'
                    }
                }
            };

            const replyMessage = new ReplyMessage(mockClient, data);

            expect(replyMessage.id).toBe('123');
            expect(replyMessage.jid).toBe('123@s.whatsapp.net');
            expect(replyMessage.message).toBe('fallback caption');
            expect(replyMessage.caption).toBe('fallback caption');
            expect(replyMessage.image).toBe(true);
            expect(replyMessage.video).toBe(false);
        });

        it('should correctly handle imageMessage with missing data.message', () => {
            const data = {
                stanzaId: '123',
                participant: '123@s.whatsapp.net',
                quotedMessage: {
                    imageMessage: {
                        caption: null,
                        url: 'http://example.com/image.jpg',
                        mimetype: 'image/jpeg',
                        height: 100,
                        width: 100,
                        mediaKey: 'key',
                    }
                }
            };

            const replyMessage = new ReplyMessage(mockClient, data);
            expect(replyMessage.caption).toBe('');
        });

        it('should correctly handle imageMessage with non-null caption', () => {
            const data = {
                stanzaId: '123',
                participant: '123@s.whatsapp.net',
                quotedMessage: {
                    imageMessage: {
                        caption: 'actual caption',
                        url: 'http://example.com/image.jpg',
                        mimetype: 'image/jpeg',
                        height: 100,
                        width: 100,
                        mediaKey: 'key',
                    }
                }
            };

            const replyMessage = new ReplyMessage(mockClient, data);
            expect(replyMessage.message).toBe('actual caption');
            expect(replyMessage.caption).toBe('actual caption');
        });

        it('should correctly handle videoMessage with null caption', () => {
            const data = {
                stanzaId: '123',
                participant: '123@s.whatsapp.net',
                quotedMessage: {
                    videoMessage: {
                        caption: null,
                        url: 'http://example.com/video.mp4',
                        mimetype: 'video/mp4',
                        height: 100,
                        width: 100,
                        mediaKey: 'key',
                    }
                },
                message: {
                    videoMessage: {
                        caption: 'fallback video caption'
                    }
                }
            };

            const replyMessage = new ReplyMessage(mockClient, data);

            expect(replyMessage.message).toBe('fallback video caption');
            expect(replyMessage.caption).toBe('fallback video caption');
            expect(replyMessage.video).toBe(true);
        });

        it('should correctly handle videoMessage with missing data.message', () => {
            const data = {
                stanzaId: '123',
                participant: '123@s.whatsapp.net',
                quotedMessage: {
                    videoMessage: {
                        caption: null,
                        url: 'http://example.com/video.mp4',
                        mimetype: 'video/mp4',
                        height: 100,
                        width: 100,
                        mediaKey: 'key',
                    }
                }
            };

            const replyMessage = new ReplyMessage(mockClient, data);
            expect(replyMessage.caption).toBe('');
        });

        it('should correctly handle videoMessage with non-null caption', () => {
            const data = {
                stanzaId: '123',
                participant: '123@s.whatsapp.net',
                quotedMessage: {
                    videoMessage: {
                        caption: 'actual video caption',
                        url: 'http://example.com/video.mp4',
                        mimetype: 'video/mp4',
                        height: 100,
                        width: 100,
                        mediaKey: 'key',
                    }
                }
            };

            const replyMessage = new ReplyMessage(mockClient, data);
            expect(replyMessage.message).toBe('actual video caption');
            expect(replyMessage.caption).toBe('actual video caption');
        });

        it('should correctly handle conversation message', () => {
            const data = {
                stanzaId: '123',
                participant: '123@s.whatsapp.net',
                quotedMessage: {
                    conversation: 'hello world'
                }
            };

            const replyMessage = new ReplyMessage(mockClient, data);

            expect(replyMessage.message).toBe('hello world');
            expect(replyMessage.text).toBe('hello world');
            expect(replyMessage.image).toBe(false);
            expect(replyMessage.video).toBe(false);
        });

        it('should safely handle missing quotedMessage', () => {
            const data = {
                stanzaId: '123',
                participant: '123@s.whatsapp.net',
            };

            const replyMessage = new ReplyMessage(mockClient, data);

            expect(replyMessage.id).toBe('123');
            expect(replyMessage.jid).toBe('123@s.whatsapp.net');
        });
    });
});