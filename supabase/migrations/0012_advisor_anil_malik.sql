-- Adds Lt Gen Anil Malik (Chairman, Education & Capacity Building Council). Safe to re-run. Confirm his written consent before relying on this row.
insert into public.advisors (slug, name, honours, designation, bio, focus, photo_url, announcement_url, linkedin, effective_from, show_on_home_leadership, sort_order, status, consent_confirmed) values
 ('anil-malik', 'Lt Gen Anil Malik', null, 'Chairman, Education & Capacity Building Council',
  'Chairs the Institute''s Education & Capacity Building Council, championing strategic learning programmes, courses and certifications, the Young Strategic Thinkers Fellowship and academic collaborations. Building knowledge, strengthening capabilities, securing our future.',
  array['Capacity Building','Research & Policy Insights'], '/people/anil-malik.jpg', '/announcements/anil-malik.jpg', null, null, true, 5, 'published', true)
on conflict (slug) do nothing;
