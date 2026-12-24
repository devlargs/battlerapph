-- Shared links need an event picture's width and height (issue #45). Most
-- picture addresses carry them in the file name (--w=640--h=960); these 42 did
-- not, so they get them as a query, which storage ignores. Sizes were measured
-- from the files on 2026-12-25. A picture replaced since then is left alone.

update public.events ev
set image = ev.image || '?--w=' || measured.size
from (
  values
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797577791626.webp', '554--h=554'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797578244467.webp', '716--h=428'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797584397098.webp', '480--h=480'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797578693810.webp', '452--h=678'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797576770431.webp', '1000--h=1245'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797576810839.webp', '1000--h=1250'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797582699619.webp', '1000--h=675'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797580465156.webp', '365--h=547'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797583600161.webp', '550--h=400'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797577139367.webp', '1000--h=1252'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797579379143.webp', '1000--h=1501'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797584585134.webp', '698--h=960'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797583814859.webp', '531--h=376'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797577208019.webp', '1000--h=1252'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797580261946.webp', '533--h=800'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797578125291.webp', '452--h=678'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797577252272.webp', '1000--h=1252'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797578376778.webp', '452--h=678'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797579161913.webp', '1200--h=1800'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797581368804.webp', '1000--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797584317542.webp', '472--h=650'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797584633360.webp', '1199--h=1600'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797577324121.webp', '533--h=800'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797577613467.webp', '716--h=428'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797577642379.webp', '716--h=428'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797584845942.webp', '1600--h=898'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797577812964.webp', '452--h=679'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797584908839.webp', '640--h=1013'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797577986323.webp', '526--h=789'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797592232350.webp', '900--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797578049806.webp', '452--h=678'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797576900509.webp', '800--h=477'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797578080372.webp', '365--h=547'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797578296351.webp', '452--h=678'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797578742058.webp', '1000--h=1504'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797579355281.webp', '365--h=547'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797579611583.webp', '900--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797581400827.webp', '1000--h=444'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797582730119.webp', '1000--h=1501'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797583054373.webp', '365--h=547'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797583834100.webp', '1000--h=1188'),
    ('https://wlgbcoihtxwrjbjujvls.supabase.co/storage/v1/object/public/images/event/image-1797584118760.webp', '360--h=555')
) as measured (image, size)
where ev.image = measured.image;
