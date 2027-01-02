import { useSyncExternalStore } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { YoutubeUpload } from '@/api/youtubeUploads';
import { useBattle } from '@/pages/Battles/store/useBattle';
import { useVideoPlayer } from '@/store/useVideoPlayer';
import { fireEvent, render, screen, waitFor } from '@/test-utils';
import { YoutubeUploads } from './index';

type Stored = YoutubeUpload & { dismissed: boolean };

const store = vi.hoisted(() => ({
  uploads: [] as unknown[],
  failed: false,
  listeners: new Set<() => void>(),
}));
const uploads = () => store.uploads as Stored[];

vi.mock('@/api/youtubeUploads', () => ({
  useYoutubeUploadsQuery: ({ dismissed }: { dismissed: boolean }) => {
    const all = useSyncExternalStore(
      (listener) => {
        store.listeners.add(listener);
        return () => store.listeners.delete(listener);
      },
      () => store.uploads as Stored[]
    );
    return {
      data: store.failed ? undefined : all.filter((upload) => upload.dismissed === dismissed),
      isLoading: false,
      isError: store.failed,
      refetch: vi.fn(),
    };
  },
  useSetUploadDismissed: () => ({
    isPending: false,
    mutateAsync: async ({ id, dismissed }: { id: string; dismissed: boolean }) => {
      store.uploads = uploads().map((upload) =>
        upload.id === id ? { ...upload, dismissed } : upload
      );
      store.listeners.forEach((listener) => listener());
    },
  }),
}));

vi.mock('@/pages/Battles/components/BattleFormDrawer', () => ({ BattleFormDrawer: () => null }));

const upload = (id: string, title: string, channelName: string): Stored => ({
  id,
  youtubeId: `${id}_video`,
  channelName,
  title,
  publishedAt: '2026-12-20T00:00:00Z',
  thumbnailUrl: null,
  firstSeenAt: '2026-12-20T01:00:00Z',
  dismissed: false,
});

const MOTUS = 'Motus Battle - SIEGE vs DAVE DENVER | Pedestal 5 Finals';
const FLIPTOP = 'FlipTop - Zaito vs K-Ram';

describe('New Uploads', () => {
  beforeEach(() => {
    store.failed = false;
    store.uploads = [upload('ytu_2', MOTUS, 'Motus Battle'), upload('ytu_1', FLIPTOP, 'FlipTop')];
    useBattle.getState().resetBattleStore();
    useVideoPlayer.getState().close();
  });

  it('lists the uploads in the order given, linked to their videos', () => {
    render(<YoutubeUploads />);
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([MOTUS, FLIPTOP]);
    expect(links[0]).toHaveAttribute('href', 'https://www.youtube.com/watch?v=ytu_2_video');
  });

  it('plays an upload in the floating player on a plain click', () => {
    render(<YoutubeUploads />);
    const link = screen.getByRole('link', { name: MOTUS });
    expect(link).not.toHaveAttribute('target');
    fireEvent.click(link);
    expect(useVideoPlayer.getState().video).toEqual({ videoId: 'ytu_2_video', title: MOTUS });
  });

  it('leaves a modified click to the browser', () => {
    render(<YoutubeUploads />);
    fireEvent.click(screen.getByRole('link', { name: FLIPTOP }), { ctrlKey: true });
    expect(useVideoPlayer.getState().video).toBeNull();
  });

  it('dismisses an upload, and restores it from the dismissed list', async () => {
    render(<YoutubeUploads />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Dismiss' })[0]);
    await waitFor(() => expect(screen.queryByText(MOTUS)).not.toBeInTheDocument());
    expect(screen.getByText(FLIPTOP)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('switch', { name: 'Show dismissed' }));
    expect(screen.getByText(MOTUS)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add battle' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Restore' }));
    expect(await screen.findByText('No dismissed uploads.')).toBeInTheDocument();
  });

  it('opens the battle form with the name and video filled in', () => {
    render(<YoutubeUploads />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Add battle' })[0]);
    expect(useBattle.getState()).toMatchObject({
      openDrawer: true,
      drawerType: 'create',
      createDefaults: {
        name: 'SIEGE vs DAVE DENVER',
        youtubeVideoUrls: ['https://www.youtube.com/watch?v=ytu_2_video'],
      },
    });
  });

  it('says when there is nothing waiting', () => {
    store.uploads = [];
    render(<YoutubeUploads />);
    expect(screen.getByText('No new uploads.')).toBeInTheDocument();
  });

  it('does not call a failed load an empty list', () => {
    store.failed = true;
    render(<YoutubeUploads />);
    expect(screen.queryByText('No new uploads.')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
