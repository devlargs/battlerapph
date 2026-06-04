import { HttpService } from '@nestjs/axios';
import { execFile } from 'child_process';
import FormData from 'form-data';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { promisify } from 'util';
import { firstValueFrom } from 'rxjs';

const execFileAsync = promisify(execFile);

interface WhisperJsonOutput {
  transcription?: Array<{ text?: string }>;
}

function getWhisperConfig() {
  return {
    cliPath: process.env.WHISPER_CLI_PATH,
    modelPath: process.env.WHISPER_MODEL_PATH,
    threads: process.env.WHISPER_THREADS || '4',
    language: process.env.WHISPER_LANGUAGE || 'tl',
    beamSize: process.env.WHISPER_BEAM_SIZE || '5',
    bestOf: process.env.WHISPER_BEST_OF || '5',
  };
}

function canUseLocalWhisper(config: ReturnType<typeof getWhisperConfig>) {
  return (
    !!config.cliPath &&
    !!config.modelPath &&
    fs.existsSync(config.cliPath) &&
    fs.existsSync(config.modelPath)
  );
}

async function transcribeWithLocalWhisper(audioPath: string): Promise<string> {
  const config = getWhisperConfig();

  if (!canUseLocalWhisper(config)) {
    throw new Error(
      'Local Whisper is not configured. Set WHISPER_CLI_PATH and WHISPER_MODEL_PATH to valid paths.',
    );
  }

  const outputBase = path.join(
    os.tmpdir(),
    `whisper-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );
  const outputJsonPath = `${outputBase}.json`;

  try {
    await execFileAsync(
      config.cliPath!,
      [
        '-m',
        config.modelPath!,
        '-f',
        audioPath,
        '-l',
        config.language,
        '-t',
        config.threads,
        '-bs',
        config.beamSize,
        '-bo',
        config.bestOf,
        '-nt',
        '-np',
        '-oj',
        '-of',
        outputBase,
      ],
      { maxBuffer: 10 * 1024 * 1024 },
    );

    if (!fs.existsSync(outputJsonPath)) {
      throw new Error('Whisper did not produce a transcription output file');
    }

    const parsed = JSON.parse(
      fs.readFileSync(outputJsonPath, 'utf8'),
    ) as WhisperJsonOutput;

    return (parsed.transcription || [])
      .map((segment) => segment.text?.trim() || '')
      .filter(Boolean)
      .join(' ')
      .trim();
  } finally {
    if (fs.existsSync(outputJsonPath)) {
      fs.unlinkSync(outputJsonPath);
    }
  }
}

async function transcribeWithLemonFox(
  audioPath: string,
  httpService: HttpService,
): Promise<string> {
  const apiToken = process.env.WHISPER_API_TOKEN;

  if (!apiToken) {
    throw new Error(
      'Whisper transcription is not configured. Set WHISPER_CLI_PATH/WHISPER_MODEL_PATH for local Whisper or WHISPER_API_TOKEN for LemonFox.',
    );
  }

  const form = new FormData();
  form.append('file', fs.createReadStream(audioPath));
  form.append('language', process.env.WHISPER_LANGUAGE || 'tl');

  const response = await firstValueFrom(
    httpService.post('https://api.lemonfox.ai/v1/audio/transcriptions', form, {
      headers: {
        ...form.getHeaders(),
        Authorization: `Bearer ${apiToken}`,
      },
      maxBodyLength: Infinity,
    }),
  );

  return (response.data?.text || '').trim();
}

export async function transcribeAudio(
  audioPath: string,
  httpService?: HttpService,
): Promise<string> {
  const config = getWhisperConfig();

  if (canUseLocalWhisper(config)) {
    return transcribeWithLocalWhisper(audioPath);
  }

  if (httpService && process.env.WHISPER_API_TOKEN) {
    return transcribeWithLemonFox(audioPath, httpService);
  }

  throw new Error(
    'Whisper transcription is not configured. Set WHISPER_CLI_PATH/WHISPER_MODEL_PATH for local Whisper or WHISPER_API_TOKEN for LemonFox.',
  );
}
