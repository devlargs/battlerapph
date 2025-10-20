import { HttpService } from '@nestjs/axios';
import { Test, TestingModule } from '@nestjs/testing';
import { of } from 'rxjs';
import { fetchYoutubeStats } from '../fetchYoutubeStats';

describe('fetchYoutubeStats', () => {
    let httpService: HttpService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                {
                    provide: HttpService,
                    useValue: {
                        get: jest.fn(),
                    },
                },
            ],
        }).compile();

        httpService = module.get<HttpService>(HttpService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should return zero stats when API key is not provided', async () => {
        const originalApiKey = process.env.YOUTUBE_API_KEY;
        delete process.env.YOUTUBE_API_KEY;

        const result = await fetchYoutubeStats('test-video-id', httpService);

        expect(result).toEqual({ views: 0, likes: 0 });

        if (originalApiKey) {
            process.env.YOUTUBE_API_KEY = originalApiKey;
        }
    });

    it('should fetch and return YouTube stats successfully', async () => {
        const mockResponse = {
            data: {
                items: [
                    {
                        statistics: {
                            viewCount: '1000',
                            likeCount: '50',
                        },
                    },
                ],
            },
        };

        jest.spyOn(httpService, 'get').mockReturnValue(of(mockResponse) as any);

        const result = await fetchYoutubeStats('test-video-id', httpService);

        expect(result).toEqual({ views: 1000, likes: 50 });
        expect(httpService.get).toHaveBeenCalledWith(
            expect.stringContaining('test-video-id'),
        );
    });

    it('should return zero stats when API call fails', async () => {
        jest.spyOn(httpService, 'get').mockImplementation(() => {
            throw new Error('API Error');
        });

        const result = await fetchYoutubeStats('test-video-id', httpService);

        expect(result).toEqual({ views: 0, likes: 0 });
    });

    it('should handle missing statistics gracefully', async () => {
        const mockResponse = {
            data: {
                items: [{}],
            },
        };

        jest.spyOn(httpService, 'get').mockReturnValue(of(mockResponse) as any);

        const result = await fetchYoutubeStats('test-video-id', httpService);

        expect(result).toEqual({ views: 0, likes: 0 });
    });

    it('should handle empty items array', async () => {
        const mockResponse = {
            data: {
                items: [],
            },
        };

        jest.spyOn(httpService, 'get').mockReturnValue(of(mockResponse) as any);

        const result = await fetchYoutubeStats('test-video-id', httpService);

        expect(result).toEqual({ views: 0, likes: 0 });
    });
});
