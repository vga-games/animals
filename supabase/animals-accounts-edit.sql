-- «حيوانات فرحة»: تعديل بيانات حساب وحذفه من لوحة مدير مشكاة.
-- يُشغَّل بعد animals.sql و animals-messages.sql في SQL Editor للمشروع نفسه، ويجوز تكراره بأمان.

-- تعديل كل بيانات الحساب (الاسم، الاشتراك، التواريخ، الإيقاف، الملاحظة). الحساب لازم يكون موجوداً
create or replace function public.animals_edit_account(
  p_email text, p_name text, p_plan text, p_paid_until timestamptz, p_trial_ends timestamptz,
  p_blocked boolean, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if not public.is_app_owner() then raise exception 'لصاحب التطبيق فقط'; end if;
  if p_plan is not null and p_plan not in ('month', 'year') then raise exception 'نوع الاشتراك غير معروف'; end if;
  if p_paid_until > now() + interval '1 year 2 days' then raise exception 'أطول اشتراك سنة واحدة من اليوم'; end if;
  update public.animals_accounts set
    name = nullif(trim(coalesce(p_name, '')), ''),
    plan = case when p_paid_until is null then null else coalesce(p_plan, 'month') end,
    paid_until = p_paid_until,
    trial_ends_at = p_trial_ends,
    blocked = coalesce(p_blocked, false),
    note = coalesce(p_note, '')
  where email = e;
  if not found then raise exception 'الحساب غير موجود'; end if;
end $$;

-- حذف الحساب، ومعه رسائله إن طُلب (صور الإيصالات تحذفها اللوحة من المخزن قبل ذلك)
create or replace function public.animals_delete_account(p_email text, p_messages boolean) returns void
language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if not public.is_app_owner() then raise exception 'لصاحب التطبيق فقط'; end if;
  delete from public.animals_accounts where email = e;
  if not found then raise exception 'الحساب غير موجود'; end if;
  if coalesce(p_messages, false) then delete from public.animals_messages where email = e; end if;
end $$;

-- صاحب التطبيق يقدر يحذف صور الإيصالات من المخزن
drop policy if exists animals_receipts_owner_delete on storage.objects;
create policy animals_receipts_owner_delete on storage.objects for delete to authenticated
  using (bucket_id = 'animals-receipts' and public.is_app_owner());

revoke all on function public.animals_edit_account(text, text, text, timestamptz, timestamptz, boolean, text),
  public.animals_delete_account(text, boolean) from anon, public;
grant execute on function public.animals_edit_account(text, text, text, timestamptz, timestamptz, boolean, text),
  public.animals_delete_account(text, boolean) to authenticated;
