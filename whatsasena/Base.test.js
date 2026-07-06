const Base = require('./Base');

describe('Base', () => {
    let mockClient;

    beforeEach(() => {
        mockClient = { id: 123, send: jest.fn() };
    });

    describe('constructor', () => {
        it('should define the client property as non-enumerable', () => {
            const base = new Base(mockClient);

            // Client should be accessible
            expect(base.client).toBe(mockClient);

            // But it shouldn't be enumerable
            const descriptor = Object.getOwnPropertyDescriptor(base, 'client');
            expect(descriptor.enumerable).toBe(false);
            expect(descriptor.writable).toBe(false);
            expect(descriptor.configurable).toBe(false);

            // Ensure Object.keys doesn't return it
            expect(Object.keys(base)).not.toContain('client');
        });
    });

    describe('_clone', () => {
        it('should return a clone of the object with correct prototype chain', () => {
            const base = new Base(mockClient);
            // Add a custom property to test cloning
            base.customProp = 'test';

            const cloned = base._clone();

            // Should be a different instance
            expect(cloned).not.toBe(base);

            // Should have the instance as its prototype (due to Object.create(this))
            expect(Object.getPrototypeOf(cloned)).toBe(base);
            expect(cloned instanceof Base).toBe(true);

            // Should copy enumerable properties
            expect(cloned.customProp).toBe('test');

            // Should retain non-enumerable client property
            expect(cloned.client).toBe(mockClient);
        });
    });

    describe('_patch', () => {
        it('should return the passed data without modifications', () => {
            const base = new Base(mockClient);
            const data = { foo: 'bar' };

            const result = base._patch(data);

            // It just returns the exact same object
            expect(result).toBe(data);
            expect(result.foo).toBe('bar');
        });

        it('should handle undefined or null data', () => {
            const base = new Base(mockClient);

            expect(base._patch(null)).toBeNull();
            expect(base._patch(undefined)).toBeUndefined();
        });
    });
});
