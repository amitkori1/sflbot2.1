jest.mock('./config', () => ({
    HANDLERS: '^[.!;]'
}));

const events = require('./events');
const config = require('./config');

describe('events.js addCommand tests', () => {
    beforeEach(() => {
        // Clear the commands array before each test
        events.commands.length = 0;
    });

    test('adds command with default parameters', () => {
        const mockFunc = jest.fn();
        const info = { pattern: 'test' };

        const result = events.addCommand(info, mockFunc);

        expect(result.fromMe).toBe(true);
        expect(result.onlyGroup).toBe(false);
        expect(result.onlyPinned).toBe(false);
        expect(result.onlyPm).toBe(false);
        expect(result.deleteCommand).toBe(true);
        expect(result.desc).toBe('');
        expect(result.usage).toBe('');
        expect(result.dontAddCommandList).toBe(false);
        expect(result.warn).toBe('');
        expect(result.function).toBe(mockFunc);

        expect(events.commands).toHaveLength(1);
        expect(events.commands[0]).toEqual(result);
    });

    test('defaults to on: "message" and fromMe: false when "on" and "pattern" are undefined', () => {
        const info = {};
        const result = events.addCommand(info, jest.fn());

        expect(result.on).toBe('message');
        expect(result.fromMe).toBe(false);
    });

    test('handles valid "on" type and processes pattern correctly', () => {
        const info = { on: 'text', pattern: 'hello' };
        const result = events.addCommand(info, jest.fn());

        expect(result.on).toBe('text');
        expect(result.pattern).toEqual(new RegExp('^[.!;]hello', ''));
    });

    test('falls back to pattern processing when "on" is not in types', () => {
        const info = { on: 'invalid_type', pattern: 'hello' };
        const result = events.addCommand(info, jest.fn());

        expect(result.on).toBeUndefined();
        expect(result.pattern).toEqual(new RegExp('^[.!;]hello', ''));
    });

    test('prepends config.HANDLERS to pattern when info.handler is undefined', () => {
        const info = { pattern: 'test' };
        const result = events.addCommand(info, jest.fn());

        expect(result.pattern).toEqual(new RegExp('^[.!;]test', ''));
    });

    test('prepends config.HANDLERS to pattern when info.handler is true', () => {
        const info = { pattern: 'test', handler: true };
        const result = events.addCommand(info, jest.fn());

        expect(result.pattern).toEqual(new RegExp('^[.!;]test', ''));
    });

    test('does not prepend config.HANDLERS to pattern when info.handler is false', () => {
        const info = { pattern: 'test', handler: false };
        const result = events.addCommand(info, jest.fn());

        expect(result.pattern).toEqual(new RegExp('test', ''));
    });

    test('applies flags to RegExp properly', () => {
        const info = { pattern: 'test', flags: 'gi' };
        const result = events.addCommand(info, jest.fn());

        expect(result.pattern).toEqual(new RegExp('^[.!;]test', 'gi'));
    });
});
