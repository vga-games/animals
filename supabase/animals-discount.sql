-- «حيوانات فرحة»: نسبة خصم خاصة لكل حساب Google يحددها مدير مشكاة.
-- يُشغَّل بعد animals.sql في SQL Editor للمشروع نفسه، ويجوز تكراره بأمان.
-- في اللعبة يُطبَّق الأكبر من الخصم الخاص بالحساب والخصم العام الساري.

alter table public.animals_accounts add column if not exists discount_percent numeric not null default 0;
alter table public.animals_accounts drop constraint if exists animals_accounts_discount_check;
alter table public.animals_accounts add constraint animals_accounts_discount_check check (discount_percent between 0 and 100);

-- animals_list_accounts ترجع صفوف الجدول؛ نعيد إنشاءها لتشمل العمود الجديد
create or replace function public.animals_list_accounts() returns setof public.animals_accounts
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'لصاحب التطبيق فقط'; end if;
  return query select * from public.animals_accounts order by coalesce(last_seen, created_at) desc;
end $$;

-- حالة الحساب كما في animals.sql، ومعها خصم الحساب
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
    'discount', r.discount_percent,
    'state', case
      when r.blocked then 'blocked'
      when r.paid_until is not null and r.paid_until > now() then 'paid'
      when r.trial_ends_at > now() then 'trial'
      else 'expired' end);
end $$;

-- يحدد خصم حساب (0 = بلا خصم خاص). لو الحساب لم يدخل بعد يُضاف بالخصم
create or replace function public.animals_set_discount(p_email text, p_discount numeric) returns void
language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if not public.is_app_owner() then raise exception 'لصاحب التطبيق فقط'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'اكتب إيميل Google صحيحاً'; end if;
  if coalesce(p_discount, 0) < 0 or coalesce(p_discount, 0) > 100 then raise exception 'نسبة الخصم بين 0 و 100'; end if;
  insert into public.animals_accounts (email, discount_percent) values (e, coalesce(p_discount, 0))
  on conflict (email) do update set discount_percent = excluded.discount_percent;
end $$;

revoke all on function public.animals_status(), public.animals_list_accounts(), public.animals_set_discount(text, numeric) from anon, public;
grant execute on function public.animals_status(), public.animals_list_accounts(), public.animals_set_discount(text, numeric) to authenticated;
