-- Simplify budgets to a single monthly budget per user (no category).
-- Run in the Supabase SQL editor.

-- Keep only the most recently updated budget row per user, since we're
-- about to enforce one budget per user.
delete from budgets a
using budgets b
where a.user_id = b.user_id
  and a.id <> b.id
  and (a.updated_at, a.id) < (b.updated_at, b.id);

alter table budgets drop column category;
alter table budgets drop column alert_threshold;

alter table budgets add constraint budgets_user_id_key unique (user_id);
