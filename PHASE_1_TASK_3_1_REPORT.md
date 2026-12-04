# FUSION — PHASE 1 TASK 3.1 REPORT
## Migration Readiness Fixes

---

## 1. Files Changed & Created

### Modified
- [`prisma/schema.prisma`](file:///d:/salon/prisma/schema.prisma)
  - Updated `BridePrepForm.lensNeeded` and `BridePrepForm.extensionNeeded` from `Boolean` to `String?`.
  - Added `legacyArtistName String? @map("legacy_artist_name")` to `Booking` to preserve original SQLite `artist_name` values verbatim.

### Created
- [`prisma/migrations/migration_lock.toml`](file:///d:/salon/prisma/migrations/migration_lock.toml) (`provider = "postgresql"`)
- [`prisma/migrations/0000_init/migration.sql`](file:///d:/salon/prisma/migrations/0000_init/migration.sql) (complete PostgreSQL baseline DDL for all 4 enums, 22 tables, indexes, and foreign keys, generated via `prisma migrate diff`)
- [`server/db/artistMatch.js`](file:///d:/salon/server/db/artistMatch.js) (`normalizeArtistName`, `matchArtistRecord`)
- [`PHASE_1_TASK_3_1_REPORT.md`](file:///d:/salon/PHASE_1_TASK_3_1_REPORT.md)

### Unchanged
- [`prisma/migrations/0001_booking_integrity/migration.sql`](file:///d:/salon/prisma/migrations/0001_booking_integrity/migration.sql) (custom PostgreSQL constraints preserved: `btree_gist`, `no_overlapping_artist_bookings`, `uq_one_verified_payment_per_booking`, `uq_webhook_events_event_id`, `uq_bookings_idempotency_key`)
- [`server/fusion_salon.sqlite`](file:///d:/salon/server/fusion_salon.sqlite) and all `src/` frontend routes/components

---

## 2. Schema Corrections

1. **Bridal Preparation Fields (`BridePrepForm`):**
   - Inspected SQLite `bride_prep_forms` row 1: `lens_needed = "Hazel Soft Lens"`, `extension_needed = "Yes — 24 inch Volume"`.
   - Changed `lensNeeded` and `extensionNeeded` in `BridePrepForm` to `String?` (`lens_needed`, `extension_needed`) so descriptive text is preserved verbatim during ETL without lossy Boolean conversion.
2. **Legacy Artist Name Preservation (`Booking`):**
   - Added `legacyArtistName String? @map("legacy_artist_name")` on `Booking` so original SQLite `bookings.artist_name` values (such as `"Riya Sen (Lead Bridal)"`) are preserved alongside the resolved `artistId`.

---

## 3. Migration History Strategy

- Added [`prisma/migrations/migration_lock.toml`](file:///d:/salon/prisma/migrations/migration_lock.toml) with `provider = "postgresql"`.
- Generated [`prisma/migrations/0000_init/migration.sql`](file:///d:/salon/prisma/migrations/0000_init/migration.sql) (`17,358` bytes, UTF-8 without BOM) from `prisma/schema.prisma` using `npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script`.
- Lexicographical migration order ensures `npx prisma migrate deploy` runs:
  1. `0000_init/migration.sql` — creates all PostgreSQL enums, 22 tables, indexes, and foreign keys.
  2. `0001_booking_integrity/migration.sql` — enables `btree_gist` and adds `no_overlapping_artist_bookings`, `uq_one_verified_payment_per_booking`, `uq_webhook_events_event_id`, and `uq_bookings_idempotency_key` only after `"bookings"` and `"payments"` exist.
- No `prisma db push` workaround is needed; no live database was touched.

---

## 4. Artist Matching Rules ([`server/db/artistMatch.js`](file:///d:/salon/server/db/artistMatch.js))

1. **Role-Tag Stripping (Matching Only):** `normalizeArtistName` strips trailing parenthetical role tags (`/\s*\([^)]*\)\s*$/g`), collapses whitespace, and lowercases (e.g., `"Riya Sen (Lead Bridal)"` → `"riya sen"`).
2. **Legacy Preservation:** Original `bookings.artist_name` is preserved unchanged in `bookings.legacy_artist_name`.
3. **Strict Unique Match:** `matchArtistRecord` assigns `artistId` **only** when `matches.length === 1`.
4. **Unmatched / Ambiguous Handling:** When `matches.length === 0` (`unmatched`) or `matches.length > 1` (`ambiguous`), `artistId` remains `null`, never auto-assigning a potentially wrong artist, and returns candidates for manual review in the ETL report.
5. **Live SQLite Snapshot Check:** All 5 current SQLite bookings matched unambiguously:
   - Booking 1 (`"Riya Sen (Lead Bridal)"`) → Artist 1 (`Riya Sen`)
   - Booking 2 (`"Neha Kapoor"`) → Artist 2 (`Neha Kapoor`)
   - Booking 3 (`"Riya Sen (Lead Bridal)"`) → Artist 1 (`Riya Sen`)
   - Booking 4 (`"Simran Verma"`) → Artist 4 (`Simran Verma`)
   - Booking 5 (`"Arjun Mehta"`) → Artist 3 (`Arjun Mehta`)

---

## 5. Verification Results

| Check | Result |
|---|---|
| `npm run prisma:validate` | Passed (`The schema at prisma\schema.prisma is valid`) |
| `npx prisma generate` | Passed (`Generated Prisma Client (v6.19.3)`) |
| `npm run build` | Passed (`✓ built in 1.17s`) |
| SQLite server sanity test (`PORT=3016`, `/api/health` & `/api/calendar`) | Passed (`HEALTH_OK=True`) |
| Original SQLite DB vs backup SHA-256 checksum | Matched (`BACKUP_SHA256_MATCH: true`) |
| Artist matcher (`5` bookings + `unmatched` + `ambiguous` unit checks) | Passed |
| Custom PostgreSQL constraints in `0001_booking_integrity/migration.sql` | Verified intact |
| Frontend routes/features | Untouched |

---

## 6. Remaining Blockers

- **Live Railway PostgreSQL Provisioning & `.env` Configuration:** No live `DATABASE_URL` / `DIRECT_URL` is configured yet, so `prisma migrate deploy` and database connectivity have not been executed against a live PostgreSQL instance.
- **ETL Script Implementation (Next Approved Step):** `server/scripts/migrate_sqlite_to_pg.js` (with `--dry-run` and automated reconciliation assertions) will be created and executed only after Railway PostgreSQL is provisioned and approved.
