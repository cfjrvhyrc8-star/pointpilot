alter table public.wallet_cards add column if not exists points_expiry_date date;
comment on column public.wallet_cards.points_expiry_date is 'Optional next reward expiry supplied by the wallet owner, independent of payment card validity.';
