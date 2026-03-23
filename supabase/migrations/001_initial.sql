create extension if not exists "pgcrypto";

create table if not exists businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My Business',
  category text,
  timezone text not null default 'America/Chicago',
  phone text,
  plan text not null default 'free',
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  show_rate numeric not null default 100,
  risk_score text not null default 'low',
  total_appointments int not null default 0,
  no_shows int not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists reminder_sequences (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  steps jsonb not null default '[]'::jsonb
);

create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  service_type text not null,
  start_time timestamptz not null,
  end_time timestamptz not null,
  status text not null default 'scheduled',
  reminder_sequence_id uuid references reminder_sequences(id) on delete set null,
  cancellation_reason text,
  created_at timestamptz not null default now()
);

create table if not exists reminders (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references appointments(id) on delete cascade,
  sequence_step int not null,
  channel text not null,
  scheduled_at timestamptz not null,
  sent_at timestamptz,
  response text,
  status text not null default 'pending'
);

create table if not exists waitlist (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  service_type text not null,
  preferred_times jsonb not null default '[]'::jsonb,
  priority int not null default 0,
  created_at timestamptz not null default now()
);

alter table businesses enable row level security;
alter table clients enable row level security;
alter table appointments enable row level security;
alter table reminder_sequences enable row level security;
alter table reminders enable row level security;
alter table waitlist enable row level security;

create policy "owner businesses" on businesses for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "owner clients" on clients for all using (business_id in (select id from businesses where owner_id = auth.uid())) with check (business_id in (select id from businesses where owner_id = auth.uid()));
create policy "owner appointments" on appointments for all using (business_id in (select id from businesses where owner_id = auth.uid())) with check (business_id in (select id from businesses where owner_id = auth.uid()));
create policy "owner sequences" on reminder_sequences for all using (business_id in (select id from businesses where owner_id = auth.uid())) with check (business_id in (select id from businesses where owner_id = auth.uid()));
create policy "owner reminders" on reminders for all using (appointment_id in (select a.id from appointments a join businesses b on b.id = a.business_id where b.owner_id = auth.uid())) with check (appointment_id in (select a.id from appointments a join businesses b on b.id = a.business_id where b.owner_id = auth.uid()));
create policy "owner waitlist" on waitlist for all using (business_id in (select id from businesses where owner_id = auth.uid())) with check (business_id in (select id from businesses where owner_id = auth.uid()));

create or replace function public.handle_new_user_business()
returns trigger as $$
begin
  insert into public.businesses(owner_id, name) values (new.id, coalesce(new.raw_user_meta_data ->> 'business_name', 'My Business'));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created_business on auth.users;
create trigger on_auth_user_created_business after insert on auth.users for each row execute procedure public.handle_new_user_business();
