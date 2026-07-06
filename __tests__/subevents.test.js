const rewire = require('rewire');

describe('subevents.js', () => {
    let subevents;
    let indexCommand;

    beforeEach(() => {
        // Load the module freshly for each test using rewire
        subevents = rewire('../subevents');
        indexCommand = subevents.__get__('indexCommand');
    });

    test('should return null when main_event is not in Commands (check_off is false)', () => {
        subevents.__set__('Commands', []);

        const result = indexCommand('some_event');

        expect(result).toBeNull();
        expect(subevents.__get__('Commands')).toEqual([]);
    });

    test('should return null when main_event is in Commands but at index 0 (recreation !== 1)', () => {
        // Commands is set such that main_event is at index 0
        // Wait, check_off is `Commands[main_event] === undefined ? false : true`
        // So for check_off to be true, Commands[main_event] must not be undefined.
        // This implies main_event is an index or property of Commands.

        // Let's create an array and set a property on it
        const mockCommands = ['other_event'];
        mockCommands['some_event'] = 'exists'; // check_off = true

        subevents.__set__('Commands', mockCommands);

        const result = indexCommand('some_event');

        // indexOf('some_event') will be -1 (which is !== 1)
        expect(result).toBeNull();
    });

    test('should return null when main_event is in Commands but at index > 1 (recreation !== 1)', () => {
        const mockCommands = ['event0', 'event1', 'some_event'];
        mockCommands['some_event'] = 'exists'; // check_off = true

        subevents.__set__('Commands', mockCommands);

        const result = indexCommand('some_event');

        // indexOf('some_event') is 2 !== 1
        expect(result).toBeNull();
    });

    test('should update Commands when main_event is at index 1 and check_off is true', () => {
        const mockCommands = ['event0', 'some_event'];
        mockCommands['some_event'] = 'exists'; // check_off = true

        subevents.__set__('Commands', mockCommands);

        indexCommand('some_event');

        const expectedCommands = [['event0']];
        // The original code does:
        // var backpoint = Commands.filter(item => item !== main_event)
        // Commands = []
        // Commands.push(backpoint)
        // Note: the property 'some_event' is lost because it replaces the array with a new one.

        expect(subevents.__get__('Commands')).toEqual(expectedCommands);
    });
});
