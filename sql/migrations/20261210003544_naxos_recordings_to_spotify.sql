-- Gravações da Naxos sem link passam a apontar para o álbum no Spotify
-- (a Naxos não toca de graça). Álbuns conferidos pelo título, orquestra e regente.
-- A "Sinfonia" de Oswald citava o CD 8.574405, que não traz obra de Oswald: removida.
create table if not exists catalog_private.backup_20261210_naxos_recordings as
  select * from public.work_recordings where url is null;

update public.work_recordings set
  url = 'https://open.spotify.com/album/2ZHPUB1YgtGytelVeIivvU',
  description = 'Filarmônica de Minas Gerais / Fabio Mechetti — álbum "Gomes: Opera Overtures & Preludes" (Naxos 8.574409, 2023)'
where url is null and description like 'CD Naxos 8.574409%';

update public.work_recordings set
  url = 'https://open.spotify.com/track/2NXo2GnISR3ZmtJRwrrRFF',
  description = 'Filarmônica de Minas Gerais / Fabio Mechetti (Naxos 8.574067, 2019)'
where id = 'bde63cb7-9b6f-4cb9-9761-0f7049171647';

update public.work_recordings set
  url = 'https://open.spotify.com/album/7nSgSOVQ9D86aTvaSIr1Qk',
  description = 'Filarmônica de Minas Gerais / Fabio Mechetti — álbum "Nepomuceno: Symphony in G Minor, O Garatuja Prelude & Série brasileira" (Naxos 8.574067, 2019)'
where url is null and description like 'CD Naxos 8.574067%';

update public.work_recordings set
  url = 'https://open.spotify.com/album/6LsgIU2EdfbyTlchOIPcct',
  description = 'English Chamber Orchestra / Neil Thomson — álbum "Serenata: Brazilian Music for Chamber Orchestra" (Naxos 8.574405, 2022)'
where url is null and description like 'CD Naxos 8.574405%'
  and id <> 'd13da8b2-7999-4826-a152-8ceb676ab6ec';

delete from public.work_recordings where id = 'd13da8b2-7999-4826-a152-8ceb676ab6ec';
