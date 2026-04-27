-- Seed WhatsApp links for known communities by name.
-- Run this in Supabase SQL Editor.
-- Safe to re-run.

update public.communities
set whatsapp_link = 'https://chat.whatsapp.com/JGNJA6DE3hPFE9qSLlvsHX?mode=gi_t'
where lower(name) like '%digital nomad%' and lower(name) like '%nepal%';

update public.communities
set whatsapp_link = 'https://chat.whatsapp.com/BNLfe97zyaH0xJz2BguK9x?mode=gi_t'
where lower(name) like '%diaspora%';

update public.communities
set whatsapp_link = 'https://chat.whatsapp.com/EjUwuKUWos01ZR8Yf21C8Q?mode=gi_t'
where lower(name) like '%spiritual%' and lower(name) like '%seeker%';

update public.communities
set whatsapp_link = 'https://chat.whatsapp.com/DAdnGALZFZpFJLfc8kuayL'
where lower(name) like '%trekker%' or lower(name) like '%hiker%';

update public.communities
set whatsapp_link = 'https://chat.whatsapp.com/C6qFvanawAPK79RPXGLGEQ?mode=gi_t'
where lower(name) like '%expat%' and lower(name) like '%nepal%';

update public.communities
set whatsapp_link = 'https://chat.whatsapp.com/Cj26Mvt0VxpKINyTK71tQE?mode=gi_t'
where lower(name) like '%solo%' and lower(name) like '%female%' and lower(name) like '%traveler%';
