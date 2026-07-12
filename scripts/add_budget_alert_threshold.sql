-- Migration for existing databases: adds the column check-budget-alerts
-- needs to track which threshold (80 / 100) was last emailed for, per user,
-- per month. Already present in scripts/schema.sql for fresh installs.
alter table budgets
  add column if not exists last_alert_threshold numeric;
