/**
 * YouTube to MP3 Converter using yt-dlp
 *
 * This utility uses yt-dlp (https://github.com/yt-dlp/yt-dlp) to download
 * YouTube videos and convert them to MP3 format.
 *
 * Requirements:
 * - yt-dlp must be installed and available in PATH
 * - Install via: pip install yt-dlp OR download binary from GitHub releases
 *
 * Optional: Configure cookies for authentication (if needed)
 * - YOUTUBE_COOKIES_FILE: Path to Netscape cookies file exported from browser
 *
 * To export cookies:
 * 1. Install browser extension like "Get cookies.txt LOCALLY"
 * 2. Go to YouTube and login
 * 3. Export cookies to a file
 * 4. Set path: YOUTUBE_COOKIES_FILE=/path/to/cookies.txt
 *
 * yt-dlp handles authentication automatically in most cases and is much more
 * reliable than ytdl-core libraries.
 */

import { spawn } from 'child_process';
import ffmpegPath from 'ffmpeg-static';
import fs from 'fs';
import path from 'path';

async function getYtDlpCommand(): Promise<{
  command: string;
  args: string[];
} | null> {
  // Try direct yt-dlp command first
  const tryCommand = async (
    cmd: string,
    cmdArgs: string[],
  ): Promise<boolean> => {
    return new Promise((resolve) => {
      const process = spawn(cmd, cmdArgs, { shell: true });

      process.on('close', (code) => {
        resolve(code === 0);
      });

      process.on('error', () => {
        resolve(false);
      });

      // Timeout after 3 seconds
      setTimeout(() => {
        process.kill();
        resolve(false);
      }, 3000);
    });
  };

  // Try direct command
  const directWorks = await tryCommand('yt-dlp', ['--version']);
  if (directWorks) {
    console.info('✅ Using yt-dlp command');
    return { command: 'yt-dlp', args: [] };
  }

  // Try via python -m yt_dlp
  const pythonWorks = await tryCommand('python', ['-m', 'yt_dlp', '--version']);
  if (pythonWorks) {
    console.info('✅ Using yt-dlp via Python module');
    return { command: 'python', args: ['-m', 'yt_dlp'] };
  }

  // Try via python3
  const python3Works = await tryCommand('python3', [
    '-m',
    'yt_dlp',
    '--version',
  ]);
  if (python3Works) {
    console.info('✅ Using yt-dlp via Python3 module');
    return { command: 'python3', args: ['-m', 'yt_dlp'] };
  }

  // Try common Windows Python installations
  const windowsPythonPaths = [
    'C:\\Python312\\python.exe',
    'C:\\Python311\\python.exe',
    'C:\\Python310\\python.exe',
    'C:\\Python39\\python.exe',
    'C:\\Python38\\python.exe',
  ];

  for (const pythonPath of windowsPythonPaths) {
    if (fs.existsSync(pythonPath)) {
      const works = await tryCommand(pythonPath, ['-m', 'yt_dlp', '--version']);
      if (works) {
        console.info(`✅ Using yt-dlp via ${pythonPath}`);
        return { command: pythonPath, args: ['-m', 'yt_dlp'] };
      }
    }
  }

  // Try to find Python in common user install locations
  const userProfile = process.env.USERPROFILE || process.env.HOME || '';
  if (userProfile) {
    const userPythonPaths = [
      path.join(
        userProfile,
        'AppData',
        'Local',
        'Programs',
        'Python',
        'Python312',
        'python.exe',
      ),
      path.join(
        userProfile,
        'AppData',
        'Local',
        'Programs',
        'Python',
        'Python311',
        'python.exe',
      ),
      path.join(
        userProfile,
        'AppData',
        'Local',
        'Programs',
        'Python',
        'Python310',
        'python.exe',
      ),
    ];

    for (const pythonPath of userPythonPaths) {
      if (fs.existsSync(pythonPath)) {
        const works = await tryCommand(pythonPath, [
          '-m',
          'yt_dlp',
          '--version',
        ]);
        if (works) {
          console.info(`✅ Using yt-dlp via ${pythonPath}`);
          return { command: pythonPath, args: ['-m', 'yt_dlp'] };
        }
      }
    }
  }

  return null;
}

async function downloadWithYtDlp(
  youtubeUrl: string,
  outputPath: string,
  ytDlpCommand: { command: string; args: string[] },
  extraArgs: string[] = [],
): Promise<string> {
  return new Promise((resolve, reject) => {
    const ytDlpArgs = [
      '--extract-audio',
      '--audio-format',
      'mp3',
      '--audio-quality',
      '128K',
      // Prefer m4a (served by iOS/android clients) then any best audio stream
      '--format',
      'bestaudio[ext=m4a]/bestaudio/best',
      '--output',
      outputPath,
      '--no-playlist',
      '--no-warnings',
      '--progress',
      '--newline',
      ...extraArgs,
    ];

    // Add ffmpeg location if available
    if (ffmpegPath) {
      const ffmpegDir = path.dirname(ffmpegPath);
      ytDlpArgs.push('--ffmpeg-location', ffmpegDir);
    }

    // Add the URL as the last argument
    ytDlpArgs.push(youtubeUrl);

    // Combine command args with yt-dlp args
    const allArgs = [...ytDlpCommand.args, ...ytDlpArgs];

    const ytDlpProcess = spawn(ytDlpCommand.command, allArgs, { shell: true });
    let lastProgress = '';
    let errorMessage = '';

    ytDlpProcess.stdout.on('data', (data: Buffer) => {
      const output = data.toString();

      // Parse progress information
      if (output.includes('[download]')) {
        const progressMatch = output.match(/(\d+\.?\d*)%/);
        if (progressMatch) {
          const progress = progressMatch[1];
          if (progress !== lastProgress) {
            process.stdout.write(`📥 Downloading: ${progress}%\r`);
            lastProgress = progress;
          }
        }
      }

      // Check for video title
      if (output.includes('[info]')) {
        console.info(output.trim());
      }

      // Check for extraction completion
      if (
        output.includes('[ExtractAudio]') ||
        output.includes('Deleting original file')
      ) {
        console.info('\n🎵 Converting to MP3...');
      }
    });

    ytDlpProcess.stderr.on('data', (data: Buffer) => {
      const error = data.toString();
      errorMessage += error;

      // Only log actual errors, not warnings
      if (error.toLowerCase().includes('error')) {
        console.error('⚠️', error.trim());
      }
    });

    ytDlpProcess.on('close', (code) => {
      if (code === 0) {
        // yt-dlp adds .mp3 extension automatically if not present
        const finalPath = outputPath.endsWith('.mp3')
          ? outputPath
          : `${outputPath}.mp3`;

        if (fs.existsSync(finalPath)) {
          console.info(`\n✅ Done! File saved as: ${finalPath}`);
          resolve(finalPath);
        } else {
          reject(
            new Error(`Download completed but file not found: ${finalPath}`),
          );
        }
      } else {
        reject(
          new Error(
            `yt-dlp failed (exit code ${code}): ${errorMessage.trim() || 'Unknown error'}`,
          ),
        );
      }
    });

    ytDlpProcess.on('error', (error: Error) => {
      reject(
        new Error(
          `Failed to spawn yt-dlp process: ${error.message}. Make sure yt-dlp is installed and in PATH.`,
        ),
      );
    });
  });
}

export async function youtubeToMp3Download(
  youtubeUrl: string,
  outputFilename: string,
): Promise<string> {
  // Check if in test environment
  if (process.env.NODE_ENV === 'test') {
    throw new Error('YouTube download is not available in test environment');
  }

  // Check if yt-dlp is available
  const ytDlpCommand = await getYtDlpCommand();
  if (!ytDlpCommand) {
    throw new Error(
      'yt-dlp is not installed or not found. Install it via: pip install yt-dlp or download from https://github.com/yt-dlp/yt-dlp/releases',
    );
  }

  // Resolve output path
  const outputPath = path.resolve(__dirname, outputFilename);

  // Remove extension if present (yt-dlp will add it)
  const outputPathWithoutExt = outputPath.replace(/\.mp3$/i, '');

  // Build fallback strategies to work around YouTube bot detection (403 errors)
  type Strategy = { label: string; args: string[] };
  const strategies: Strategy[] = [
    {
      label: 'iOS player client',
      args: ['--extractor-args', 'youtube:player_client=ios'],
    },
    {
      label: 'Android player client',
      args: ['--extractor-args', 'youtube:player_client=android'],
    },
    {
      label: 'web_creator player client',
      args: ['--extractor-args', 'youtube:player_client=web_creator'],
    },
    {
      label: 'tv_embedded player client',
      args: ['--extractor-args', 'youtube:player_client=tv_embedded'],
    },
    {
      label: 'mobile web player client',
      args: ['--extractor-args', 'youtube:player_client=mweb'],
    },
  ];

  if (process.env.YOUTUBE_COOKIES_FROM_BROWSER) {
    strategies.push({
      label: `browser cookies (${process.env.YOUTUBE_COOKIES_FROM_BROWSER})`,
      args: [
        '--cookies-from-browser',
        process.env.YOUTUBE_COOKIES_FROM_BROWSER,
      ],
    });
  }

  if (
    process.env.YOUTUBE_COOKIES_FILE &&
    fs.existsSync(process.env.YOUTUBE_COOKIES_FILE)
  ) {
    strategies.push({
      label: 'cookies file',
      args: ['--cookies', process.env.YOUTUBE_COOKIES_FILE],
    });
  }

  const errors: string[] = [];

  for (let i = 0; i < strategies.length; i++) {
    const strategy = strategies[i];
    console.info(
      `🔄 Attempting download with strategy ${i + 1}/${strategies.length} (${strategy.label})...`,
    );
    try {
      return await downloadWithYtDlp(
        youtubeUrl,
        outputPathWithoutExt,
        ytDlpCommand,
        strategy.args,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.warn(`⚠️ Strategy ${i + 1} failed: ${message}`);
      errors.push(`[${strategy.label}] ${message}`);
    }
  }

  throw new Error(
    `All download strategies failed for ${youtubeUrl}:\n${errors.join('\n')}`,
  );
}
