-- Starter membership packages. Prices are in paise (Rs 500 = 50000). Edit freely in Admin > Membership plans.
-- Re-running never overwrites plans you have edited (on conflict do nothing).
insert into public.membership_plans (slug, name, description, amount_paise, billing, active, sort_order) values
 ('student-early-career', 'Student & Early-Career Member', 'For students and researchers in their first years. Supports independent research. Member newsletter and invitations to Institute events when they are held.', 50000, 'annual', true, 10),
 ('individual', 'Individual Member', 'For professionals and enthusiasts who want to back independent strategic-technology research. Member newsletter and invitations to Institute events when they are held.', 150000, 'annual', true, 20),
 ('professional-supporter', 'Professional Supporter', 'For practitioners and senior professionals. Everything in Individual, and your name may be listed as a supporter if you consent.', 500000, 'annual', true, 30),
 ('institutional-partner', 'Institutional Supporter', 'For companies, universities and organisations. Supporters are disclosed publicly and never influence research conclusions. For larger partnerships, use the funding enquiry.', 2500000, 'annual', true, 40)
on conflict (slug) do nothing;
