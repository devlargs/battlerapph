import { useMutation, useQuery } from '@tanstack/react-query';
import { regionLabelForProvince } from '@/constants/philippines';
import { removeStoredImage, uploadCardImage } from '@/lib/images';
import { supabase } from '@/lib/supabase';
import type { LocationRow } from '@/types/database';
import { queryClient } from '@/utils/queryClient';
import {
  compact,
  containsPattern,
  expectRows,
  pageRange,
  resolveOrder,
  text,
  toPageInfo,
  unwrap,
  type AuditUser,
  type ListParams,
  type Paginated,
} from './client';
import { imageColumns, type ImageChange } from './images';
import { applySavedRecord, listFields } from './listCache';

export interface Location {
  id: string;
  name: string;
  slug: string | null;
  address: string;
  email: string | null;
  phone: string | null;
  googleEmbedUrl: string | null;
  googleMapsUrl: string | null;
  province: string | null;
  region: string | null;
  image: string | null;
  imageSource: string | null;
  isComplete: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: AuditUser | null;
  updatedBy: AuditUser | null;
}

export interface LocationInput {
  name: string;
  address: string;
  email: string | null;
  phone: string | null;
  googleEmbedUrl: string | null;
  googleMapsUrl: string | null;
  province: string | null;
  isComplete: boolean;
}

export type LocationSortBy =
  'createdAt' | 'name' | 'address' | 'email' | 'phone' | 'province' | 'region';

export interface LocationListParams extends ListParams<LocationSortBy> {
  isComplete?: boolean;
}

export const locationKeys = {
  all: ['locations'] as const,
  list: (params: LocationListParams) => ['locations', 'list', params] as const,
  detail: (id: string) => ['locations', 'detail', id] as const,
};

type LocationWithAudit = LocationRow & {
  creator: AuditUser | null;
  updater: AuditUser | null;
};

const LOCATION_SELECT =
  '*, creator:profiles!locations_created_by_fkey(email, username), updater:profiles!locations_updated_by_fkey(email, username)';

const toLocation = (row: LocationWithAudit): Location => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  address: row.address,
  email: row.email,
  phone: row.phone,
  googleEmbedUrl: row.google_embed_url,
  googleMapsUrl: row.google_maps_url,
  province: row.province,
  region: row.region,
  image: row.image,
  imageSource: row.image_source,
  isComplete: row.is_complete,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  createdBy: row.creator ?? null,
  updatedBy: row.updater ?? null,
});

export async function fetchLocations(params: LocationListParams): Promise<Paginated<Location>> {
  const { page = 1, limit = 10, search, isComplete } = params;
  const order = resolveOrder(
    params,
    {
      createdAt: 'created_at',
      name: 'name',
      address: 'address',
      email: 'email',
      phone: 'phone',
      province: 'province',
      region: 'region',
    },
    'name'
  );
  let query = supabase.from('locations').select(LOCATION_SELECT, { count: 'exact' });
  if (search?.trim()) {
    query = query.ilike('name', containsPattern(search));
  }
  if (isComplete !== undefined) {
    query = query.eq('is_complete', isComplete);
  }
  const { data, count, error } = await query
    .order(order.column, { ascending: order.ascending })
    .range(...pageRange(page, limit));
  const rows = unwrap({ data, error }) as unknown as LocationWithAudit[];
  return { items: rows.map(toLocation), pageInfo: toPageInfo(count ?? 0, page, limit) };
}

export function useLocationsQuery(params: LocationListParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: locationKeys.list(params),
    queryFn: () => fetchLocations(params),
    ...options,
  });
}

export async function fetchLocation(id: string): Promise<Location | null> {
  const row = unwrap(
    await supabase.from('locations').select(LOCATION_SELECT).eq('id', id).maybeSingle()
  );
  return row ? toLocation(row as unknown as LocationWithAudit) : null;
}

export function useLocationQuery(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: locationKeys.detail(id),
    queryFn: () => fetchLocation(id),
    ...options,
  });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: locationKeys.all });

const locationListFields = (params: LocationListParams) =>
  listFields<Location>(params, ['name'], { isComplete: 'isComplete' });

export interface SaveLocationVariables {
  id?: string;
  input: Partial<LocationInput>;
  image?: ImageChange;
  currentName?: string;
  currentImage?: string | null;
}

async function fetchCardImage(id: string): Promise<string | null> {
  const row = unwrap(
    await supabase.from('locations').select('card_image').eq('id', id).maybeSingle()
  );
  return row?.card_image ?? null;
}

export async function saveLocation({
  id,
  input,
  image,
  currentName,
  currentImage,
}: SaveLocationVariables) {
  const name = input.name ?? currentName ?? '';
  const imageValues = await imageColumns(image, 'location', name);
  const cardValues = imageValues && {
    card_image: imageValues.image
      ? await uploadCardImage(imageValues.image, 'location', name)
      : null,
  };
  const previousCard = id && cardValues ? await fetchCardImage(id) : null;
  const values = compact({
    name: input.name?.trim(),
    address: input.address === undefined ? undefined : (input.address ?? '').trim(),
    email: text(input.email),
    phone: text(input.phone),
    google_embed_url: text(input.googleEmbedUrl),
    google_maps_url: text(input.googleMapsUrl),
    province: text(input.province),
    region:
      input.province === undefined ? undefined : regionLabelForProvince(input.province) || null,
    is_complete: input.isComplete,
    ...imageValues,
    ...cardValues,
  });
  if (id) {
    const [row] = expectRows(
      unwrap(await supabase.from('locations').update(values).eq('id', id).select(LOCATION_SELECT)),
      'update the location'
    );
    if (imageValues && imageValues.image !== currentImage) {
      void removeStoredImage(currentImage);
    }
    if (cardValues && cardValues.card_image !== previousCard) {
      void removeStoredImage(previousCard);
    }
    return toLocation(row as unknown as LocationWithAudit);
  }
  return toLocation(
    unwrap(
      await supabase.from('locations').insert(values).select(LOCATION_SELECT).single()
    ) as unknown as LocationWithAudit
  );
}

export function useSaveLocation() {
  return useMutation({
    mutationFn: saveLocation,
    onSuccess: (location, { id }) =>
      id ? applySavedRecord(locationKeys.all, location, locationListFields) : invalidate(),
  });
}

export async function deleteLocation(id: string) {
  const rows = expectRows(
    unwrap(await supabase.from('locations').delete().eq('id', id).select('id, image, card_image')),
    'delete the location'
  );
  void removeStoredImage(rows[0].image);
  void removeStoredImage(rows[0].card_image);
}

export function useDeleteLocation() {
  return useMutation({ mutationFn: deleteLocation, onSuccess: invalidate });
}
