import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface YoutubeStats {
    views: number;
    likes: number;
}

export async function fetchYoutubeStats(
    videoId: string,
    httpService: HttpService,
): Promise<YoutubeStats> {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
        return { views: 0, likes: 0 };
    }

    try {
        const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${videoId}&key=${apiKey}`;
        const response = await firstValueFrom(httpService.get(url));
        const item = response?.data?.items?.[0];
        const stats = item?.statistics || {};
        const views = stats.viewCount ? Number(stats.viewCount) : 0;
        const likes = stats.likeCount ? Number(stats.likeCount) : 0;
        return { views, likes };
    } catch (err: any) {
        // Fail-soft: do not block creation/update if stats fetch fails
        return { views: 0, likes: 0 };
    }
}
