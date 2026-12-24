-- Paged line search for the search box (change line-search-pagination).
--
-- The box showed at most 8 lines, so a word spat thousands of times looked
-- rare. web_search_verse_lines pages through every matching line, battle by
-- battle (most viewed first), with a keyset cursor. Each call reads the word
-- index to find candidate battles and then only the lines of at most 30 of
-- them, so the work per call stays bounded (issue #14). Totals come from
-- lyric_words.line_count, kept by trigger, never from counting lines.
-- Matching uses the line text only: the speaker label is not shown any more.

set local statement_timeout = 0;

alter table public.lyric_words add column line_count integer not null default 0;

insert into public.lyric_words (word, line_count)
select w, count(*)
from public.battle_lines bl
cross join lateral unnest(tsvector_to_array(to_tsvector('simple'::regconfig, bl.text))) w
group by w
order by w
on conflict (word) do update set line_count = excluded.line_count;

create or replace function public.battle_lines_count_inserted_words()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.lyric_words (word, line_count)
  select w, count(*)
  from new_lines bl
  cross join lateral unnest(tsvector_to_array(to_tsvector('simple'::regconfig, bl.text))) w
  group by w
  order by w
  on conflict (word) do update set line_count = public.lyric_words.line_count + excluded.line_count;
  return null;
end;
$$;

create or replace function public.battle_lines_count_deleted_words()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.lyric_words lw
  set line_count = greatest(lw.line_count - d.n, 0)
  from (
    select w, count(*) as n
    from old_lines bl
    cross join lateral unnest(tsvector_to_array(to_tsvector('simple'::regconfig, bl.text))) w
    group by w
  ) d
  where lw.word = d.w;
  return null;
end;
$$;

create trigger battle_lines_count_inserted_words after insert on public.battle_lines
  referencing new table as new_lines
  for each statement execute function public.battle_lines_count_inserted_words();

create trigger battle_lines_count_deleted_words after delete on public.battle_lines
  referencing old table as old_lines
  for each statement execute function public.battle_lines_count_deleted_words();

revoke execute on function public.battle_lines_count_inserted_words() from public, anon, authenticated;
revoke execute on function public.battle_lines_count_deleted_words() from public, anon, authenticated;

create or replace function public.web_search_verse_lines(
  p_query text,
  p_after_battle_id text default null,
  p_after_line_id integer default null,
  p_limit integer default 20
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  max_battles constant integer := 30;
  query_text text := trim(coalesce(p_query, ''));
  page_limit integer := public.web_clamp(p_limit, 1, 50);
  words text[];
  query_word text;
  candidate_ids text[];
  word_battle_ids text[];
  line_query tsquery;
  after_views bigint;
  hits jsonb := '[]'::jsonb;
  hit_count integer := 0;
  scanned integer := 0;
  has_more boolean := false;
  cursor_battle text;
  cursor_line integer;
  total_lines bigint;
  battle record;
  line record;
begin
  words := array(
    select distinct m[1]
    from regexp_matches(lower(query_text), '([[:alnum:]]+)', 'g') as m
  );
  if char_length(query_text) < 2 or cardinality(words) = 0 then
    return jsonb_build_object('hits', '[]'::jsonb, 'nextCursor', null, 'totalLines', null, 'totalBattles', null);
  end if;

  line_query := public.web_prefix_tsquery(query_text);

  foreach query_word in array words loop
    word_battle_ids := array(
      select blw.battle_id from public.battle_lyric_words blw
      where blw.word_ids && array(
        select lw.id from public.lyric_words lw
        where lw.word >= query_word collate "C" and lw.word < (query_word || chr(1114111)) collate "C"
      )
    );
    candidate_ids := case
      when candidate_ids is null then word_battle_ids
      else array(select unnest(candidate_ids) intersect select unnest(word_battle_ids))
    end;
    exit when cardinality(candidate_ids) = 0;
  end loop;

  if p_after_battle_id is not null then
    select b.youtube_views into after_views from public.battles b where b.id = p_after_battle_id;
    if not found then
      return jsonb_build_object('hits', '[]'::jsonb, 'nextCursor', null, 'totalLines', null, 'totalBattles', null);
    end if;
  end if;

  for battle in
    select b.id, b.name, b.slug
    from public.battles b
    where b.id = any(candidate_ids)
      and (
        p_after_battle_id is null
        or b.youtube_views < after_views
        or (b.youtube_views = after_views and b.id >= p_after_battle_id)
      )
    order by b.youtube_views desc, b.id
    limit max_battles + 1
  loop
    if scanned = max_battles then
      has_more := true;
      exit;
    end if;
    scanned := scanned + 1;

    for line in
      select bl.line_id, bl.uid, bl.text, bl.timestamp
      from public.battle_lines bl
      where bl.battle_id = battle.id
        and (battle.id <> coalesce(p_after_battle_id, '') or bl.line_id > coalesce(p_after_line_id, -1))
        and to_tsvector('simple'::regconfig, bl.text) @@ line_query
      order by bl.line_id
      limit page_limit - hit_count + 1
    loop
      if hit_count = page_limit then
        has_more := true;
        exit;
      end if;
      hits := hits || jsonb_build_array(jsonb_build_object(
        '_id', battle.id || '_' || coalesce(line.uid, line.line_id::text),
        'battleId', battle.id,
        'battleName', battle.name,
        'battleSlug', battle.slug,
        'lineId', line.line_id,
        'text', line.text,
        'timestamp', line.timestamp
      ));
      hit_count := hit_count + 1;
      cursor_battle := battle.id;
      cursor_line := line.line_id;
    end loop;

    exit when has_more;
    cursor_battle := battle.id;
    cursor_line := 2147483647;
  end loop;

  if p_after_battle_id is null and cardinality(words) = 1 then
    select coalesce(sum(lw.line_count), 0) into total_lines
    from public.lyric_words lw
    where lw.word >= words[1] collate "C" and lw.word < (words[1] || chr(1114111)) collate "C";
  end if;

  return jsonb_build_object(
    'hits', hits,
    'nextCursor', case when has_more
      then jsonb_build_object('battleId', cursor_battle, 'lineId', cursor_line)
    end,
    'totalLines', total_lines,
    'totalBattles', case when p_after_battle_id is null then coalesce(cardinality(candidate_ids), 0) end
  );
end;
$$;

revoke execute on function public.web_search_verse_lines(text, text, integer, integer) from public;
grant execute on function public.web_search_verse_lines(text, text, integer, integer) to anon, authenticated;
