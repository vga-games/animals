-- «حيوانات فرحة»: رسائل اللاعبين لمدير مشكاة، ومعها صورة إيصال الدفع.
-- يُشغَّل مرة واحدة (ويجوز تكراره بأمان) في SQL Editor للمشروع نفسه، بعد animals.sql.

-- ───────────── الرسائل (لا يصل إليها إلا الدوال) ─────────────
create table if not exists public.animals_messages (
  id         bigint generated always as identity primary key,
  email      text not null,
  user_id    uuid,
  created_at timestamptz not null default now(),
  plan       text,                       -- الاشتراك الذي يذكره المرسل (شهري/سنوي/غيره)
  body       text not null default '',
  receipt    text,                       -- مسار صورة الإيصال في مخزن animals-receipts
  seen       boolean not null default false,
  reply      text,
  replied_at timestamptz
);
alter table public.animals_messages enable row level security;
create index if not exists animals_messages_email on public.animals_messages (email, created_at desc);

-- ───────────── مخزن صور الإيصالات (خاص) ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('animals-receipts', 'animals-receipts', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- كل حساب يرفع في مجلد باسم رقمه فقط، ولا يقرأ الصور إلا صاحب التطبيق
drop policy if exists animals_receipts_upload on storage.objects;
create policy animals_receipts_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'animals-receipts' and (storage.foldername(name))[1] = auth.uid()::text
              and not coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false));
drop policy if exists animals_receipts_owner_read on storage.objects;
create policy animals_receipts_owner_read on storage.objects for select to authenticated
  using (bucket_id = 'animals-receipts' and public.is_app_owner());

-- ───────────── من اللعبة ─────────────
create or replace function public.animals_send_message(p_body text, p_plan text, p_receipt text) returns bigint
language plpgsql security definer set search_path = public as $$
declare e text := lower(coalesce(auth.jwt() ->> 'email', '')); n int; new_id bigint;
begin
  if e = '' or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'سجّل الدخول بحساب Google أولاً'; end if;
  if coalesce(trim(p_body), '') = '' and p_receipt is null then raise exception 'اكتب رسالة أو أرفق صورة الإيصال'; end if;
  if length(coalesce(p_body, '')) > 2000 then raise exception 'الرسالة طويلة جداً'; end if;
  if p_receipt is not null and split_part(p_receipt, '/', 1) <> auth.uid()::text then raise exception 'صورة غير صحيحة'; end if;
  select count(*) into n from public.animals_messages where email = e and created_at > now() - interval '1 day';
  if n >= 10 then raise exception 'أرسلت رسائل كثيرة اليوم، حاول غداً'; end if;
  insert into public.animals_messages (email, user_id, plan, body, receipt)
  values (e, auth.uid(), nullif(trim(coalesce(p_plan, '')), ''), coalesce(trim(p_body), ''), p_receipt) returning animals_messages.id into new_id;
  return new_id;
end $$;

-- رسائل الحساب نفسه، ليرى هل قُرئت ورد مشكاة
create or replace function public.animals_my_messages() returns table (id bigint, created_at timestamptz, plan text, body text, has_receipt boolean, seen boolean, reply text)
language sql stable security definer set search_path = public as $$
  select m.id, m.created_at, m.plan, m.body, m.receipt is not null, m.seen, m.reply from public.animals_messages m
  where m.email = lower(coalesce(auth.jwt() ->> 'email', '')) order by m.created_at desc limit 20
$$;

-- ───────────── للمدير ─────────────
create or replace function public.animals_list_messages() returns setof public.animals_messages
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'لصاحب التطبيق فقط'; end if;
  return query select * from public.animals_messages order by seen, created_at desc limit 300;
end $$;

create or replace function public.animals_answer_message(p_id bigint, p_seen boolean, p_reply text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_app_owner() then raise exception 'لصاحب التطبيق فقط'; end if;
  update public.animals_messages set seen = coalesce(p_seen, seen),
    reply = case when p_reply is null then reply else nullif(trim(p_reply), '') end,
    replied_at = case when p_reply is null then replied_at else now() end
  where id = p_id;
end $$;

revoke all on function public.animals_send_message(text, text, text), public.animals_my_messages(),
  public.animals_list_messages(), public.animals_answer_message(bigint, boolean, text) from anon, public;
grant execute on function public.animals_send_message(text, text, text), public.animals_my_messages(),
  public.animals_list_messages(), public.animals_answer_message(bigint, boolean, text) to authenticated;
