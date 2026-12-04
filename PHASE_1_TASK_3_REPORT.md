# FUSION — PHASE 1 TASK 3 REPORT
## PostgreSQL Provisioning & SQLite Migration Preparation

---

## 1. Files Inspected & Created / Updated

### Inspected
- [`prisma/schema.prisma`](file:///d:/salon/prisma/schema.prisma) (22 PostgreSQL models, 4 enums)
- [`prisma/migrations/0001_booking_integrity/migration.sql`](file:///d:/salon/prisma/migrations/0001_booking_integrity/migration.sql)
- [`server/db.js`](file:///d:/salon/server/db.js) (12 SQLite tables + indexes)
- [`server/fusion_salon.sqlite`](file:///d:/salon/server/fusion_salon.sqlite) (read-only inspection of live SQLite rows)
- [`PHASE_1_DATABASE_ARCHITECTURE.md`](file:///d:/salon/PHASE_1_DATABASE_ARCHITECTURE.md)
- [`.gitignore`](file:///d:/salon/.gitignore) & [`.env.example`](file:///d:/salon/.env.example)

### Created / Updated
- **SQLite Backup:** `server/backups/fusion_salon.sqlite.bak-2026-11-27T08-30-55-810Z` (excluded from Git)
- [`.gitignore`](file:///d:/salon/.gitignore): Added `server/*.sqlite.bak*` and `server/backups/` so database backups are never committed to Git.
- [`PHASE_1_TASK_3_REPORT.md`](file:///d:/salon/PHASE_1_TASK_3_REPORT.md): This migration preparation report.

---

## 2. Schema & Migration Compatibility Audit

All 22 models and relations in [`prisma/schema.prisma`](file:///d:/salon/prisma/schema.prisma) match [`PHASE_1_DATABASE_ARCHITECTURE.md`](file:///d:/salon/PHASE_1_DATABASE_ARCHITECTURE.md), with the following migration incompatibilities identified from inspecting real SQLite data and Prisma Migrate structure:

1. **`BridePrepForm.lensNeeded` and `BridePrepForm.extensionNeeded` type mismatch:**
   - **SQLite actual data (`bride_prep_forms` id=1):** `lens_needed = "Hazel Soft Lens"`, `extension_needed = "Yes — 24 inch Volume"` (`TEXT`).
   - **Prisma schema:** Currently `Boolean @default(false)`. Converting these strings to booleans during ETL would lose descriptive lens/extension details.
   - **Action needed before schema push:** Change `lensNeeded` and `extensionNeeded` in `BridePrepForm` to `String?` (or `String @default("")`) or add `lensNote` / `extensionNote` columns.
2. **`prisma/migrations/` missing baseline DDL & `migration_lock.toml`:**
   - `prisma/migrations/0001_booking_integrity/migration.sql` contains `ALTER TABLE "bookings"` and `CREATE UNIQUE INDEX ... ON "payments"`, which assume the 22 tables already exist. There is no `0000_init/migration.sql` or `migration_lock.toml` yet.
   - **Action needed when provisioning PostgreSQL:** Either generate `0000_init/migration.sql` + `migration_lock.toml` via `prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script` before `0001_booking_integrity`, OR run `npx prisma db push` on the empty database and then execute `prisma/migrations/0001_booking_integrity/migration.sql` via `npx prisma db execute --file prisma/migrations/0001_booking_integrity/migration.sql`.
3. **`bookings.artist_name` parenthetical role suffix:**
   - SQLite `bookings` rows 1 and 3 store `"Riya Sen (Lead Bridal)"`, while `artists` row 1 stores `"Riya Sen"`. ETL must strip trailing `(...)` suffixes when resolving `artist_id`.
4. **`packages` catalog aliases:**
   - SQLite `bookings` uses `"HD Bridal"`, `"Airbrush Bridal"`, `"Engagement"`, `"Groom + Party"`. ETL must seed `packages` with all active package names/aliases before migrating `bookings`.
5. **`journey_steps` global template vs `booking_journey_steps` per booking:**
   - SQLite `journey_steps` has 6 global rows (`D-30`..`D+1`) without `booking_id`. PostgreSQL `booking_journey_steps` requires `booking_id`. ETL must clone these 6 steps onto `Booking` id=1 (preserving `completed`) and optionally seed uncompleted default steps for active `confirmed`/`hold` bookings.

---

## 3. Railway PostgreSQL Configuration & Credential Protection

### Provisioning Steps (Manual User Setup)
1. Log in to Railway (`https://railway.app`), open the project (or create a new project), click **+ New → Database → Add PostgreSQL**.
2. Once provisioned, open the **PostgreSQL** service → **Variables** (or **Connect** tab):
   - **`DATABASE_URL`**: Copy the **Pooled** connection string (or internal/public `DATABASE_URL` with `?sslmode=require` if connecting externally).
   - **`DIRECT_URL`**: Copy the **Direct** (non-pooled) PostgreSQL connection string (`postgresql://postgres:<password>@<host>:<port>/railway?sslmode=require`) for Prisma migrations and `prisma db execute`.
3. Create `d:\salon\.env` locally (never commit it) by copying `.env.example` and uncommenting/setting `DATABASE_URL` and `DIRECT_URL`.

### Security & Git Protection
- `.env` is listed in [`.gitignore`](file:///d:/salon/.gitignore) (verified: `.env` does not currently exist in `d:\salon`).
- `server/*.sqlite`, `server/*.sqlite-journal`, `server/*.sqlite.bak*`, and `server/backups/` are all ignored in [`.gitignore`](file:///d:/salon/.gitignore).
- **PostgreSQL Connectivity Status:** **Not tested** — no live Railway `DATABASE_URL` / `DIRECT_URL` is configured yet.

---

## 4. SQLite Backup Details

- **Source File:** `d:\salon\server\fusion_salon.sqlite` (`90,112` bytes, last modified `2026-11-27T13:21:50.7230584+05:30`)
- **Backup File:** `d:\salon\server\backups\fusion_salon.sqlite.bak-2026-11-27T08-30-55-810Z`
- **Backup Size:** `90,112` bytes (`sha256Match: true`)
- **Timestamp (UTC):** `2026-11-27T08-30-55-810Z`
- **Original DB Status:** Untouched (`90,112` bytes, mtime unchanged after all checks)

### Current SQLite Table Row Counts
| Table | Rows | Notes |
|---|---:|---|
| `calendar_dates` | 28 | `25` available, `1` hold, `2` locked |
| `bookings` | 5 | `3` locked, `1` hold, `1` expired |
| `payments` | 0 | — |
| `webhook_events` | 0 | — |
| `payment_audit_logs` | 0 | — |
| `artists` | 4 | `Riya Sen`, `Neha Kapoor`, `Arjun Mehta`, `Simran Verma` |
| `waitlist` | 1 | `Komal Rathore` (`2026-02-12`) |
| `leads` | 4 | `2` overlap with `bookings` (`Priya Sharma`, `Ananya Rathore`) |
| `journey_steps` | 6 | `D-30`, `D-15`, `D-7`, `D-1`, `D-Day`, `D+1` |
| `bride_prep_forms` | 1 | Linked to `booking_id = 1` |
| `reviews` | 4 | `Ananya Rathore`, `Meera Jain`, `Sana Sheikh`, `Ritika Goyal` |
| `campaigns` | 3 | `karwa`, `diwali`, `eid` |

---

## 5. Complete SQLite → PostgreSQL Migration Mapping

### Foreign-Key Dependency Order
1. `services` & `packages` (seed trusted catalog)
2. `artists` → `artist_leaves`
3. `customers` (deduplicated from `bookings`, `leads`, `waitlist`)
4. `bookings` (preserving `id`, setting PostgreSQL `bookings_id_seq` to `MAX(id)`)
5. `booking_services` (from `bookings.upsells` + base package)
6. `payments` → `webhook_events` → `payment_audit_logs`
7. `booking_journey_steps` & `bride_prep_forms`
8. `waitlist`, `leads`, `reviews`, `campaigns`, `calendar_slots`

### Table-by-Table & Field Mapping
1. **`artists` → `artists` + `artist_leaves`**
   - Preserve `id`, `name`, `specialty`, `experience`, `phone`, `rating`.
   - Split comma-separated `leave_dates` (e.g., `"2026-02-25"`) into `artist_leaves` rows (`artist_id`, `leave_date DATE`), ignoring empty strings.
2. **`bookings` / `leads` / `waitlist` → `customers`**
   - **Phone normalization:** Strip non-digits; 10 digits → `+91<10-digits>`; 12 digits starting with `91` → `+<12-digits>`. Missing/invalid → `missing:<table>:<id>` with `phone_verified = false`.
   - **Duplicate handling:** Deduplicate on `(normalized_phone, lower(trim(full_name)))` so shared family phones remain distinct rows while identical customer entries across `bookings` and `leads` (e.g., `Priya Sharma`, `Ananya Rathore`) merge into one `Customer`.
3. **`bookings` → `bookings` + `booking_services`**
   - **ID preservation:** Insert explicit `id` (`1..5`) and reset `SELECT setval(pg_get_serial_sequence('bookings','id'), COALESCE(MAX(id),1))`.
   - **Fields:** `customer_id` (lookup), `artist_id` (strip `(...)` from `artist_name` and match `artists.name`), `package_id` (lookup `package_name`), `booking_type` (`groom` for `Groom + Party`, `daily_token` when `advance_amount === 199`, else `bridal`), `event_date` (`DATE`), `starts_at`/`ends_at` (`TIMESTAMPTZ` in `+05:30` using package `duration_mins` or default `11:00 IST` for daily tokens), `venue_city` ← `city`, `travel_charge_inr` ← `travel_charge`, `total_price_inr` ← `total_price`, `advance_amount_inr` ← `advance_amount`, `reschedule_count`, `hold_expires_at` (epoch ms → `TIMESTAMPTZ`), `receipt_code`, `idempotency_key`, `created_at`.
   - **Legacy status conversion:** `locked` / `token_locked` → `status = 'confirmed'`, `legacy_status = <original>`; `hold` → `'hold'`; `expired` → `'expired'`; `cancelled` → `'cancelled'`.
   - **Comma-separated `upsells`:** Split on `,`, trim non-empty items, resolve against trusted `services` catalog, insert into `booking_services` (`is_upsell = true`).
4. **`calendar_dates` → `calendar_slots`**
   - Migrate salon-level blocked/custom dates if any (`artist_id = NULL`, `slot_date = date_str`, `slot_status = 'blocked'` when non-booking block); booking-driven `locked`/`hold` dates are already represented in `bookings`.
5. **`payments` → `payments`**
   - Preserve `id`, `booking_id`, `provider`, `order_id`, `payment_id`, `amount_inr`, `currency`, `status`, `failure_reason`, `verified_at`, `created_at`. Reset sequence. Multiple retry rows per `booking_id` are preserved; at most one `status = 'verified'` row per `booking_id` is enforced by `uq_one_verified_payment_per_booking`.
6. **`webhook_events` → `webhook_events`**
   - Preserve `event_id`, `event_type`, `order_id`, `payment_id`, `processed_at`; resolve `payment_record_id` via `order_id`/`payment_id` if present.
7. **`payment_audit_logs` → `payment_audit_logs`**
   - Preserve `id`, `booking_id`, `order_id`, `payment_id`, `event_type`, `status`, `message`, `created_at`. Reset sequence.
8. **`journey_steps` → `booking_journey_steps`**
   - Clone all 6 template rows (`day_label`, `title`, `subtitle`, `detail`, `completed`, `sort_order`) onto `booking_id = 1` (preserving `completed` flags) and seed uncompleted template rows for other active bookings.
9. **`bride_prep_forms` → `bride_prep_forms`**
   - Preserve `id`, `booking_id`, `lehenga_colour`, `blouse_note`, `jewellery`, `lens_needed`, `extension_needed`, `updated_at` (once `lensNeeded`/`extensionNeeded` are `String?`).
10. **`waitlist` → `waitlist`**
    - Preserve `id`, `target_date` ← `date_str`, `customer_id` (lookup), `package_id` (lookup `package_name`), `notified_at` (`notified === 1 ? created_at : null`), `created_at`.
11. **`leads` → `leads`**
    - Preserve `id`, `customer_id` (lookup), `converted_booking_id` (match by `customer_id` + `event_date` when `status` is `Confirmed`/`48-Hr Hold`), `name`, `phone`, `source`, `city`, `event_date`, `makeup_type`, `status`, `notes`, `created_at`.
12. **`reviews` → `reviews`**
    - Preserve `id`, `bride_name`, `city`, `look_type`, `rating`, `comment`, `created_at`; link `customer_id`/`booking_id` when unambiguous match exists (`Ananya Rathore`, `Meera Jain`).
13. **`campaigns` → `campaigns`**
    - Preserve `id`, `key`, `title`, `subtitle`, `offer_text`, `target_count`, `enabled` (`Boolean(enabled)`), `last_sent_at`.

---

## 6. Reconciliation & Migration Safety Plan

### Reconciliation Checks (Automated Post-ETL Assertions)
1. **Row counts:** `artists (4)`, `artist_leaves (3)`, `bookings (5)`, `waitlist (1)`, `leads (4)`, `reviews (4)`, `campaigns (3)`, `bride_prep_forms (1)`, `payments (0)`, `webhook_events (0)`, `payment_audit_logs (0)`.
2. **Customers count:** Exact match against distinct `(normalized_phone, normalized_name)` union across `bookings`, `leads`, `waitlist` (`8` expected on current snapshot).
3. **Booking financial & status totals:**
   - `SUM(total_price_inr)` and `SUM(advance_amount_inr)` match SQLite `bookings` (`112,000` and `42,000` on current snapshot).
   - `COUNT(status = 'confirmed')` == SQLite `COUNT(status IN ('locked','token_locked','confirmed'))` (`3`).
   - `COUNT(status = 'hold')` == `1`, `COUNT(status = 'expired')` == `1`.
4. **Payment totals:** `COUNT(payments)`, `SUM(amount_inr WHERE status='verified')`, zero duplicate verified payments per booking.
5. **Calendar & artist assignments:** Every non-null `bookings.artist_name` resolved to valid `artists.id`; zero overlapping active bookings violate `no_overlapping_artist_bookings`.
6. **Journey & prep forms:** `booking_journey_steps` count per seeded booking == `6`; every `bride_prep_forms.booking_id` exists in `bookings`.
7. **Orphan check:** Zero orphaned FKs across all child tables; all PostgreSQL `SERIAL` sequences >= `MAX(id)`.

### Migration Safety Procedures
- **Dry-run mode (`--dry-run`):** Reads SQLite in `readOnly` mode, runs all normalization/mapping/deduplication in memory, prints full reconciliation diff and warnings, and writes **zero** rows to PostgreSQL.
- **Transaction & Rollback:** Execute the entire ETL inside a single `prisma.$transaction(..., { timeout: 60000 })`; any constraint violation or reconciliation mismatch throws and rolls back all PostgreSQL inserts cleanly.
- **Backup Restoration:** SQLite remains untouched during Task 3/4. If rollback is ever needed before cutover, keep `NODE_ENV` pointing to SQLite (`server/db.js`) or restore `server/fusion_salon.sqlite` from `server/backups/fusion_salon.sqlite.bak-2026-11-27T08-30-55-810Z`.
- **Cutover & Post-Migration Checklist:**
  1. Fix `BridePrepForm` `lensNeeded`/`extensionNeeded` types in `prisma/schema.prisma`.
  2. Provision Railway PostgreSQL and set `DATABASE_URL` + `DIRECT_URL` in `.env`.
  3. Apply schema + `0001_booking_integrity/migration.sql`.
  4. Run ETL `--dry-run`, review output, then run ETL commit + automated reconciliation assertions.
  5. Only after explicit approval in a later task: switch backend routes from SQLite to Prisma, test `/api/health`, `/api/calendar`, booking creation, payment order/verify, and admin flows.

---

## 7. Verification Results (Task 3)

| Check | Result |
|---|---|
| `npm run prisma:validate` | Passed (`The schema at prisma\schema.prisma is valid`) |
| `npx prisma generate` | Passed (`Generated Prisma Client (v6.19.3)`) |
| `npm run build` | Passed (`✓ built in 1.10s`) |
| SQLite server sanity check (`PORT=3015`, `/api/health` & `/api/calendar`) | Passed (`HEALTH_OK=True`) |
| Original SQLite DB unchanged | Confirmed (`90,112` bytes, mtime `2026-11-27T13:21:50.7230584+05:30`) |
| Live PostgreSQL connectivity | **Not tested** (no live `DATABASE_URL` configured yet) |

---

## 8. Exact Commands for Next Task (After Your Approval & `.env` Setup)

```powershell
# 1. Validate schema against real .env DATABASE_URL & DIRECT_URL
npm run prisma:validate

# 2. Push schema to empty Railway PostgreSQL database
npx prisma db push

# 3. Apply custom PostgreSQL booking & payment integrity constraints
npx prisma db execute --file prisma/migrations/0001_booking_integrity/migration.sql --schema prisma/schema.prisma

# 4. Run ETL dry-run (once Task 4 ETL script is created and approved)
node server/scripts/migrate_sqlite_to_pg.js --dry-run
```
