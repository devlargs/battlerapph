import { HttpService } from '@nestjs/axios';
import { execFile } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { firstValueFrom, of } from 'rxjs';
import { transcribeAudio } from '../transcribeAudio';

jest.mock('child_process', () => ({
  execFile: jest.fn(),
}));

jest.mock('form-data', () => {
  const mockFormData = jest.fn().mockImplementation(() => ({
    append: jest.fn(),
    getHeaders: jest
      .fn()
      .mockReturnValue({ 'content-type': 'multipart/form-data' }),
  }));
  return {
    __esModule: true,
    default: mockFormData,
  };
});

jest.mock('rxjs', () => {
  const actualRxjs = jest.requireActual('rxjs');
  return {
    ...actualRxjs,
    firstValueFrom: jest.fn(),
  };
});

describe('transcribeAudio', () => {
  const mockExecFile = execFile as unknown as jest.Mock;
  const originalEnv = process.env;
  let mockHttpService: jest.Mocked<HttpService>;

  beforeEach(() => {
    process.env = { ...originalEnv };
    mockHttpService = {
      post: jest.fn(),
    } as any;
    mockExecFile.mockReset();
    jest.clearAllMocks();
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('should transcribe with local whisper when cli and model paths exist', async () => {
    const cliPath = path.join(os.tmpdir(), 'whisper-cli-test');
    const modelPath = path.join(os.tmpdir(), 'ggml-medium-test.bin');
    const audioPath = path.join(os.tmpdir(), 'audio-test.mp3');

    fs.writeFileSync(cliPath, '');
    fs.writeFileSync(modelPath, '');
    fs.writeFileSync(audioPath, 'audio');

    process.env.WHISPER_CLI_PATH = cliPath;
    process.env.WHISPER_MODEL_PATH = modelPath;
    process.env.WHISPER_LANGUAGE = 'tl';
    delete process.env.WHISPER_API_TOKEN;

    mockExecFile.mockImplementation(
      (
        _file: string,
        args: string[],
        _options: unknown,
        callback: (
          error: Error | null,
          stdout?: string,
          stderr?: string,
        ) => void,
      ) => {
        const outputFlagIndex = args.indexOf('-of');
        const outputBase = args[outputFlagIndex + 1];
        fs.writeFileSync(
          `${outputBase}.json`,
          JSON.stringify({
            transcription: [{ text: ' Isang verse mula sa laban.' }],
          }),
        );
        callback(null, '', '');
      },
    );

    const result = await transcribeAudio(audioPath, mockHttpService);

    expect(result).toBe('Isang verse mula sa laban.');
    expect(mockExecFile).toHaveBeenCalled();
    expect(mockHttpService.post).not.toHaveBeenCalled();

    fs.unlinkSync(cliPath);
    fs.unlinkSync(modelPath);
    fs.unlinkSync(audioPath);
  });

  it('should fall back to LemonFox when local whisper is not configured', async () => {
    delete process.env.WHISPER_CLI_PATH;
    delete process.env.WHISPER_MODEL_PATH;
    process.env.WHISPER_API_TOKEN = 'test-token';

    const audioPath = path.join(os.tmpdir(), 'audio-lemonfox-test.mp3');
    fs.writeFileSync(audioPath, 'audio');
    jest.spyOn(fs, 'createReadStream').mockReturnValue({} as any);

    mockHttpService.post.mockReturnValue(
      of({ data: { text: 'Cloud transcription result.' } }) as any,
    );

    (firstValueFrom as jest.Mock).mockResolvedValue({
      data: { text: 'Cloud transcription result.' },
    });

    const result = await transcribeAudio(audioPath, mockHttpService);

    expect(result).toBe('Cloud transcription result.');
    expect(mockExecFile).not.toHaveBeenCalled();
    expect(mockHttpService.post).toHaveBeenCalled();

    fs.unlinkSync(audioPath);
  });

  it('should throw when no transcription provider is configured', async () => {
    delete process.env.WHISPER_CLI_PATH;
    delete process.env.WHISPER_MODEL_PATH;
    delete process.env.WHISPER_API_TOKEN;

    const audioPath = path.join(os.tmpdir(), 'audio-missing-config.mp3');
    fs.writeFileSync(audioPath, 'audio');

    await expect(transcribeAudio(audioPath, mockHttpService)).rejects.toThrow(
      'Whisper transcription is not configured',
    );

    fs.unlinkSync(audioPath);
  });
});
