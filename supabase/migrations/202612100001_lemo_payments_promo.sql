-- Payment, promo, and unlock subscriptions removed.
drop table if exists public.click_transactions;
drop table if exists public.payme_transactions;
drop table if exists public.payment_orders;
drop table if exists public.promo_codes;
alter table public.profiles drop column if exists unlocked_levels;
