import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { YoutubeUploadPendingRow } from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import { expectRows, unwrap } from './client';

/** A battle video found on a watched channel that no battle uses yet. */
export interface YoutubeUpload {
  id: string;
  youtubeId: string;
  channelName: string;
  title: string;
  publishedAt: string;
  thumbnailUrl: string | null;
  firstSeenAt: string;
}

export const youtubeUploadKeys = {
  all: ['youtubeUploads'] as const,
  list: (dismissed: boolean) => ['youtubeUploads', 'list', dismissed] as const,
  count: ['youtubeUploads', 'count'] as const,
};

export const invalidateYoutubeUploads = () =>
  queryClient.invalidateQueries({ queryKey: youtubeUploadKeys.all });

const toYoutubeUpload = (row: YoutubeUploadPendingRow): YoutubeUpload => ({
  id: row.id,
  youtubeId: row.youtube_id,
  channelName: row.channel_name,
  title: row.title,
  publishedAt: row.published_at,
  thumbnailUrl: row.thumbnail_url,
  firstSeenAt: row.first_seen_at,
});

/** The uploads waiting to be added, or the dismissed ones, newest first. */
export async function fetchYoutubeUploads(dismissed: boolean): Promise<YoutubeUpload[]> {
  const rows = unwrap(
    await supabase
      .from('youtube_uploads_pending')
      .select('*')
      .eq('dismissed', dismissed)
      .order('published_at', { ascending: false })
      .order('id')
  ) as YoutubeUploadPendingRow[];
  return rows.map(toYoutubeUpload);
}

export function useYoutubeUploadsQuery({ dismissed }: { dismissed: boolean }) {
  return useQuery({
    queryKey: youtubeUploadKeys.list(dismissed),
    queryFn: () => fetchYoutubeUploads(dismissed),
  });
}

export function usePendingUploadCount() {
  return useQuery({
    queryKey: youtubeUploadKeys.count,
    queryFn: async () => {
      const { count, error } = await supabase
        .from('youtube_uploads_pending')
        .select('id', { head: true, count: 'exact' })
        .eq('dismissed', false);
      if (error) throw error;
      return count ?? 0;
    },
  });
}

export async function setUploadDismissed({ id, dismissed }: { id: string; dismissed: boolean }) {
  expectRows(
    unwrap(
      await supabase
        .from('youtube_uploads')
        .update({ dismissed_at: dismissed ? new Date().toISOString() : null })
        .eq('id', id)
        .select('id')
    ),
    dismissed ? 'dismiss the upload' : 'restore the upload'
  );
}

export function useSetUploadDismissed() {
  return useMutation({ mutationFn: setUploadDismissed, onSuccess: invalidateYoutubeUploads });
}
