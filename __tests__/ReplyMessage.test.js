const ReplyMessage = require('../whatsasena/ReplyMessage');

describe('ReplyMessage', () => {
    let mockClient;

    beforeEach(() => {
        mockClient = {
            downloadAndSaveMediaMessage: jest.fn().mockResolvedValue(true)
        };
    });

    describe('download', () => {
        it('should download and save media message when it is an image', async () => {
            const data = {
                stanzaId: 'msg123',
                participant: 'user@s.whatsapp.net',
                quotedMessage: {
                    imageMessage: {
                        caption: 'Test caption',
                        url: 'http://example.com/image.jpg',
                        mimetype: 'image/jpeg',
                        height: 100,
                        width: 100,
                        mediaKey: 'key123'
                    }
                }
            };

            const replyMessage = new ReplyMessage(mockClient, data);

            const result = await replyMessage.download('custom_location');

            expect(mockClient.downloadAndSaveMediaMessage).toHaveBeenCalledWith(
                data.quotedMessage.imageMessage,
                'custom_location'
            );
            expect(result).toBe('msg123.jpeg');
        });

        it('should use id as default location if none is provided', async () => {
            const data = {
                stanzaId: 'msg123',
                participant: 'user@s.whatsapp.net',
                quotedMessage: {
                    imageMessage: {
                        caption: 'Test caption',
                        url: 'http://example.com/image.jpg',
                        mimetype: 'image/png',
                        height: 100,
                        width: 100,
                        mediaKey: 'key123'
                    }
                }
            };

            const replyMessage = new ReplyMessage(mockClient, data);

            const result = await replyMessage.download();

            expect(mockClient.downloadAndSaveMediaMessage).toHaveBeenCalledWith(
                data.quotedMessage.imageMessage,
                'msg123'
            );
            expect(result).toBe('msg123.png');
        });

        it('should return false when it is not an image', async () => {
            const data = {
                stanzaId: 'msg123',
                participant: 'user@s.whatsapp.net',
                quotedMessage: {
                    conversation: 'Just text'
                }
            };

            const replyMessage = new ReplyMessage(mockClient, data);

            const result = await replyMessage.download();

            expect(mockClient.downloadAndSaveMediaMessage).not.toHaveBeenCalled();
            expect(result).toBe(false);
        });
    });
});
