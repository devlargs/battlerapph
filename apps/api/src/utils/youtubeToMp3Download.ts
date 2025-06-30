import ytdl from '@distube/ytdl-core';
import ffmpegPath from 'ffmpeg-static';
import ffmpeg from 'fluent-ffmpeg';
import path from 'path';

// Only set ffmpeg path if ffmpeg is available and not in test environment
if (ffmpeg && ffmpegPath && process.env.NODE_ENV !== 'test') {
  ffmpeg.setFfmpegPath(ffmpegPath);
}

export async function youtubeToMp3Download(
  youtubeUrl: string,
  outputFilename: string,
): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      // Check if ffmpeg is available
      if (!ffmpeg || process.env.NODE_ENV === 'test') {
        reject(new Error('FFmpeg is not available in this environment'));
        return;
      }

      const audioStream = ytdl(youtubeUrl, {
        quality: 'highestaudio',
        filter: 'audioonly',
        requestOptions: {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          },
        },
      });

      const outputPath = path.resolve(__dirname, outputFilename);

      audioStream.on('error', (error: Error) => {
        console.error('❌ ytdl stream error:', error.message);
        reject(new Error(`Failed to create audio stream: ${error.message}`));
      });

      ffmpeg(audioStream)
        .audioCodec('libmp3lame')
        .audioBitrate(128)
        .audioChannels(2)
        .audioFrequency(44100)
        .format('mp3')
        .audioFilters('volume=1.0')
        .outputOptions([
          '-avoid_negative_ts',
          'make_zero',
          '-map_metadata',
          '-1',
        ])
        .save(outputPath)
        .on('progress', (progress: { targetSize: string }) => {
          process.stdout.write(`Processing: ${progress.targetSize}kb\r`);
        })
        .on('end', () => {
          console.info(`\n✅ Done! File saved as: ${outputPath}`);
          resolve(outputPath);
        })
        .on('error', (error: Error) => {
          console.error('❌ FFmpeg Error:', error.message);
          reject(new Error(`FFmpeg processing failed: ${error.message}`));
        });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ General Error:', errorMessage);
      reject(new Error(`YouTube to MP3 conversion failed: ${errorMessage}`));
    }
  });
}
