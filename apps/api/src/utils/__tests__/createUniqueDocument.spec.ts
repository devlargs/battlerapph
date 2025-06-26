import { ResourceCreationError } from 'src/types/errors';
import { createUniqueDocument } from '../createUniqueDocument';

// Mock the generateSlug function
jest.mock('largs-utils', () => ({
  generateSlug: jest
    .fn()
    .mockImplementation((str) => str.toLowerCase().replace(/\s+/g, '-')),
}));

describe('createUniqueDocument', () => {
  let mockModel;
  let mockSession;
  let mockCleanupCallback;
  let mockSave;
  let mockFindOne;

  beforeEach(() => {
    mockCleanupCallback = jest.fn();
    mockSession = {};
    mockSave = jest.fn();

    // Create mock document structure
    mockFindOne = jest.fn();

    // Mock the model
    mockModel = function () {
      return {
        save: mockSave,
      };
    };
    mockModel.findOne = mockFindOne;
  });

  it('should create a document when no duplicate exists', async () => {
    const input = { name: 'Test Document' };

    // Mock the findOne to return null (no existing document)
    mockFindOne.mockReturnValue({
      session: jest.fn().mockReturnValue(null),
    });

    // Mock the save function
    mockSave.mockResolvedValue(input);

    const result = await createUniqueDocument(
      mockModel,
      input,
      'name',
      mockCleanupCallback,
      mockSession,
    );

    expect(result).toBeDefined();
    expect(mockSave).toHaveBeenCalledWith({ session: mockSession });
    expect(mockCleanupCallback).not.toHaveBeenCalled();
  });

  it('should throw ResourceCreationError when a duplicate exists', async () => {
    const input = { name: 'Duplicate Document' };

    // Mock findOne to return an existing document
    mockFindOne.mockReturnValue({
      session: jest.fn().mockReturnValue({ name: 'Duplicate Document' }),
    });

    await expect(
      createUniqueDocument(
        mockModel,
        input,
        'name',
        mockCleanupCallback,
        mockSession,
      ),
    ).rejects.toThrow(ResourceCreationError);

    await expect(
      createUniqueDocument(
        mockModel,
        input,
        'name',
        mockCleanupCallback,
        mockSession,
      ),
    ).rejects.toThrow('Duplicate Document is already existing');

    expect(mockCleanupCallback).toHaveBeenCalled();
  });

  it('should call cleanup callback when an error occurs', async () => {
    const input = { name: 'Error Document' };

    // Mock findOne to throw an error
    mockFindOne.mockImplementation(() => {
      throw new Error('Database error');
    });

    await expect(
      createUniqueDocument(
        mockModel,
        input,
        'name',
        mockCleanupCallback,
        mockSession,
      ),
    ).rejects.toThrow(ResourceCreationError);

    expect(mockCleanupCallback).toHaveBeenCalled();
  });
});
