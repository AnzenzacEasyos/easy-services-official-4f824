CREATE TABLE eo_orders (
 id uuid PRIMARY KEY,
 reference text UNIQUE NOT NULL,
 tracking_hash text UNIQUE NOT NULL,
 request_id uuid UNIQUE NOT NULL,
 branch text NOT NULL CHECK (branch IN ('easy-surprise','easy-web-design','easy-business-os','easy-nfc','easy-creative','easy-training','easy-travel-agency','easy-work','easy-market-place','easy-estates','easy-career','easy-media','easy-church','easy-publish','easy-business-launch-48h','other')),
 product text NOT NULL CHECK(length(product)<=150),
 customer_name text NOT NULL CHECK(length(customer_name)<=120),
 channel text NOT NULL CHECK(channel IN('email','whatsapp')),
 contact text NOT NULL CHECK(length(contact)<=254),
 event_date date,
 city text NOT NULL DEFAULT '',
 guests integer CHECK(guests IS NULL OR guests BETWEEN 1 AND 5000),
 notes text NOT NULL DEFAULT '',
 template text,
 status text NOT NULL DEFAULT 'new' CHECK(status IN('new','quoted','paid','ready','delivered','cancelled')),
 amount_minor bigint CHECK(amount_minor IS NULL OR amount_minor>0),
 currency text CHECK(currency IS NULL OR currency IN('USD','CDF','AED','EUR','GBP')),
 quote_version integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK((status IN ('new','cancelled')) OR (amount_minor IS NOT NULL AND currency IS NOT NULL))
);
CREATE INDEX eo_orders_status_created ON eo_orders(status,created_at DESC);
CREATE INDEX eo_orders_branch_created ON eo_orders(branch,created_at DESC);
CREATE TABLE eo_payment_attempts (
 id uuid PRIMARY KEY, order_id uuid NOT NULL REFERENCES eo_orders(id) ON DELETE RESTRICT,
 provider_ref text UNIQUE NOT NULL, provider text NOT NULL CHECK(provider IN('local_test','cinetpay_sandbox')),
 quote_version integer NOT NULL, amount_minor bigint NOT NULL CHECK(amount_minor>0), currency text NOT NULL,
 status text NOT NULL CHECK(status IN('initiated','pending','verified','failed')), checkout_url text,
 created_at timestamptz DEFAULT now(), verified_at timestamptz
);
CREATE UNIQUE INDEX eo_one_verified ON eo_payment_attempts(order_id) WHERE status='verified';
CREATE INDEX eo_payments_order ON eo_payment_attempts(order_id);
CREATE TABLE eo_files (
 id uuid PRIMARY KEY, order_id uuid NOT NULL REFERENCES eo_orders(id) ON DELETE RESTRICT,
 kind text NOT NULL CHECK(kind IN('reference','final')),
 filename text NOT NULL, mime text NOT NULL, size_bytes integer NOT NULL CHECK(size_bytes>0 AND size_bytes<=4194304),
 storage_key text UNIQUE NOT NULL, sha256 text NOT NULL, created_at timestamptz DEFAULT now()
);
CREATE TABLE eo_delivery (
 order_id uuid PRIMARY KEY REFERENCES eo_orders(id) ON DELETE RESTRICT, file_id uuid NOT NULL REFERENCES eo_files(id) ON DELETE RESTRICT,
 token_hash text UNIQUE NOT NULL, channel text NOT NULL, contact text NOT NULL,
 status text NOT NULL CHECK(status IN('ready','sent','failed')), provider_message_id text, expires_at timestamptz NOT NULL, created_at timestamptz DEFAULT now(), sent_at timestamptz
);
CREATE TABLE eo_events (
 id bigserial PRIMARY KEY, order_id uuid NOT NULL REFERENCES eo_orders(id) ON DELETE RESTRICT,
 action text NOT NULL, actor text NOT NULL, created_at timestamptz DEFAULT now(), detail jsonb NOT NULL DEFAULT '{}'
);
CREATE INDEX eo_events_order ON eo_events(order_id,id);
CREATE TABLE eo_sessions (
 token_hash text PRIMARY KEY, user_email text NOT NULL, expires_at timestamptz NOT NULL, created_at timestamptz DEFAULT now()
);
CREATE TABLE eo_limits (key text PRIMARY KEY, window_start timestamptz NOT NULL, count integer NOT NULL);
CREATE TABLE eo_push_subscriptions (
 endpoint_hash text PRIMARY KEY, subscription jsonb NOT NULL, user_email text NOT NULL, created_at timestamptz DEFAULT now()
);
