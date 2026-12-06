-- «حيوانات فرحة»: الدخول بحساب Google، أسبوع تجربة مجاني، ثم اشتراك يفعّله المدير من لوحة مشكاة.
-- يُشغَّل مرة واحدة (ويجوز تكراره بأمان) في SQL Editor لمشروع Supabase نفسه الذي تستخدمه لوحة المدير
-- (uakmtakkctlkjvuityug)، وهو المشروع الذي فيه public.app_owners و public.is_app_owner().

-- ───────────── السعر وطريقة الدفع (صف واحد، يقرؤه الجميع) ─────────────
create table if not exists public.animals_pricing (
  id               boolean primary key default true check (id),
  month_price      numeric check (month_price >= 0),   -- اشتراك شهري (فارغ = غير معروض)
  year_price       numeric check (year_price  >= 0),   -- اشتراك سنوي، وهو أطول مدة
  currency         text not null default 'جنيه',
  discount_percent numeric not null default 0 check (discount_percent between 0 and 100),
  discount_from    date,
  discount_to      date,
  payment_info     text not null default '',
  trial_days       int  not null default 7 check (trial_days between 0 and 90),
  updated_at       timestamptz not null default now()
);
insert into public.animals_pricing (id) values (true) on conflict (id) do nothing;
alter table public.animals_pricing enable row level security;
drop policy if exists animals_pricing_read on public.animals_pricing;
create policy animals_pricing_read on public.animals_pricing for select to anon, authenticated using (true);
grant select on public.animals_pricing to anon, authenticated;

-- ───────────── الحسابات المسموح لها (لا يصل إليها إلا الدوال) ─────────────
create table if not exists public.animals_accounts (
  email         text primary key,                 -- بأحرف صغيرة
  user_id       uuid,
  name          text,
  created_at    timestamptz not null default now(),
  last_seen     timestamptz,
  trial_ends_at timestamptz,                      -- يُضبط عند أول دخول
  plan          text check (plan in ('month', 'year')),
  paid_until    timestamptz,                      -- فارغ = لم يدفع
  blocked       boolean not null default false,
  note          text not null default ''
);
alter table public.animals_accounts enable row level security;

-- ترقية من النسخة الأولى (كان فيها «مدى الحياة»): أطول اشتراك الآن سنة. لا يغيّر شيئاً إن لم تكن شُغّلت
update public.animals_accounts set plan = 'year', paid_until = now() + interval '1 year'
  where plan = 'life' or paid_until = 'infinity' or paid_until > now() + interval '1 year 2 days';
alter table public.animals_accounts drop constraint if exists animals_accounts_plan_check;
alter table public.animals_accounts add constraint animals_accounts_plan_check check (plan in ('month', 'year'));
alter table public.animals_pricing drop column if exists once_price;
drop function if exists public.animals_set_pricing(numeric, numeric, numeric, text, numeric, date, date, text, int);

-- حالة الحساب الحالي (يستدعيها التطبيق بعد الدخول بجوجل)، وتسجّله أول مرة ببداية التجربة
create or replace function public.animals_status() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  e text := lower(coalesce(auth.jwt() ->> 'email', ''));
  d int;
  r public.animals_accounts;
begin
  if e = '' or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'سجّل الدخول بحساب Google أولاً';
  end if;
  select trial_days into d from public.animals_pricing where id;
  insert into public.animals_accounts (email, user_id, name, trial_ends_at, last_seen)
  values (e, auth.uid(), coalesce(auth.jwt() -> 'user_metadata' ->> 'full_name', auth.jwt() -> 'user_metadata' ->> 'name'),
          now() + make_interval(days => coalesce(d, 7)), now())
  on conflict (email) do update set
    last_seen     = now(),
    user_id       = coalesce(public.animals_accounts.user_id, excluded.user_id),
    name          = coalesce(public.animals_accounts.name, excluded.name),
    trial_ends_at = coalesce(public.animals_accounts.trial_ends_at, excluded.trial_ends_at)
  returning * into r;
  return jsonb_build_object(
    'email', r.email, 'name', r.name, 'plan', r.plan, 'now', now(),
    'trial_ends_at', r.trial_ends_at,
    'paid_until', r.paid_until,
    'state', case
      when r.blocked then 'blocked'
      when r.paid_until is not null and r.paid_until > now() then 'paid'
      when r.trial_ends_at > now() then 'trial'
      else 'expired' end);
end $$;

-- ───────────── دوال المدير (صاحب التطبيق فقط) ─────────────
create or replace function public.animals_set_pricing(
  p_month numeric, p_year numeric, p_currency text,
  p_discount numeric, p_from date, p_to date, p_payment text, p_trial int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'تغيير السعر لصاحب التطبيق فقط'; end if;
  if coalesce(p_month, p_year) is null then raise exception 'اكتب سعراً واحداً على الأقل'; end if;
  if coalesce(p_discount, 0) < 0 or coalesce(p_discount, 0) > 100 then raise exception 'نسبة الخصم بين 0 و 100'; end if;
  if coalesce(p_discount, 0) > 0 and (p_from is null or p_to is null or p_to < p_from) then
    raise exception 'حدد بداية الخصم ونهايته (والنهاية بعد البداية)';
  end if;
  update public.animals_pricing set
    month_price = p_month, year_price = p_year,
    currency = coalesce(nullif(trim(p_currency), ''), 'جنيه'),
    discount_percent = coalesce(p_discount, 0),
    discount_from = case when coalesce(p_discount, 0) > 0 then p_from end,
    discount_to   = case when coalesce(p_discount, 0) > 0 then p_to end,
    payment_info = coalesce(p_payment, ''),
    trial_days = coalesce(p_trial, 7),
    updated_at = now()
  where id;
end $$;

create or replace function public.animals_list_accounts() returns setof public.animals_accounts
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'لصاحب التطبيق فقط'; end if;
  return query select * from public.animals_accounts order by coalesce(last_seen, created_at) desc;
end $$;

-- يضيف حساباً أو يعدّله: السماح بالدخول (اشتراك شهر أو سنة حتى تاريخ)، تمديد التجربة، الإيقاف، ملاحظة
create or replace function public.animals_set_account(
  p_email text, p_plan text, p_paid_until timestamptz, p_trial_ends timestamptz, p_blocked boolean, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if not public.is_app_owner() then raise exception 'لصاحب التطبيق فقط'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'اكتب إيميل Google صحيحاً'; end if;
  if p_plan is not null and p_plan not in ('month', 'year') then raise exception 'نوع الاشتراك غير معروف'; end if;
  if p_paid_until > now() + interval '1 year 2 days' then raise exception 'أطول اشتراك سنة واحدة'; end if;
  insert into public.animals_accounts (email, plan, paid_until, trial_ends_at, blocked, note)
  values (e, p_plan, p_paid_until, p_trial_ends, coalesce(p_blocked, false), coalesce(p_note, ''))
  on conflict (email) do update set
    plan = excluded.plan, paid_until = excluded.paid_until,
    trial_ends_at = coalesce(excluded.trial_ends_at, public.animals_accounts.trial_ends_at),
    blocked = excluded.blocked, note = excluded.note;
end $$;

revoke all on function public.animals_status(), public.animals_list_accounts(),
  public.animals_set_pricing(numeric, numeric, text, numeric, date, date, text, int),
  public.animals_set_account(text, text, timestamptz, timestamptz, boolean, text) from anon, public;
grant execute on function public.animals_status(), public.animals_list_accounts(),
  public.animals_set_pricing(numeric, numeric, text, numeric, date, date, text, int),
  public.animals_set_account(text, text, timestamptz, timestamptz, boolean, text) to authenticated;
