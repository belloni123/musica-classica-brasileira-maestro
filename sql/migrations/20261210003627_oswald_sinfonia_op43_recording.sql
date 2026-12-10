-- Sinfonia op. 43 de Oswald: gravação da OSB no Spotify, no lugar do CD 8.574405
-- (removido em 20261210003544 porque esse disco não traz Oswald).
insert into public.work_recordings (work_id, url, description)
select w.id, 'https://open.spotify.com/album/46xlGbcED4cvt2S13cwCiD',
  'Orquestra Sinfônica Brasileira — álbum "Sinfonia op. 43 - Henrique Oswald" (2009)'
from public.works w join public.composers c on c.id = w.composer_id
where c.display_name = 'Oswald, Henrique' and w.display_title = 'Sinfonia'
  and not exists (select 1 from public.work_recordings r where r.work_id = w.id and r.url = 'https://open.spotify.com/album/46xlGbcED4cvt2S13cwCiD');
