-- The secret key (service_role) is used only by trusted server code:
-- the demo seed script and, later, background jobs such as push notifications.
-- It bypasses RLS by design, but still needs table privileges.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
