# CRON Job Lifecycle Automation

**Date:** 2026-03-03
**Goal:** Make the marketplace self-managing with automated job lifecycle processing
**Infrastructure:** Netlify Scheduled Functions (`netlify/functions/`)
**Schedule:** Daily at midnight UTC (`0 0 * * *`)

---

## Architecture

Three separate Netlify scheduled functions, each with a clear responsibility:

| Function | File | Purpose |
|---|---|---|
| `job-expiration` | `netlify/functions/job-expiration.mts` | Close expired jobs, reject pending bids, notify consumers |
| `draft-cleanup` | `netlify/functions/draft-cleanup.mts` | Delete draft jobs older than 30 days |
| `job-status-sync` | `netlify/functions/job-status-sync.mts` | Move jobs with accepted bids to `in_progress` |

All functions:
- Use `createServiceClient()` (service role key, bypasses RLS)
- Share a `createNotification()` helper
- Have a 30-second execution limit (sufficient for nightly batch SQL)
- Only run on production deploys (not previews)

---

## Function 1: `job-expiration`

**Trigger:** `0 0 * * *` (midnight UTC daily)

**Steps:**
1. Query all jobs where `status = 'open'` AND `deadline < NOW()`
2. Bulk update status to `cancelled`
3. Reject all pending bids on those jobs (`bid_status = 'rejected'`)
4. Create notifications for each consumer: "Your job [title] has expired"
5. Create notifications for businesses with pending bids: "The job [title] has been closed"
6. Return count of expired jobs

**Edge cases:**
- Jobs with no deadline are never auto-expired
- Jobs already `in_progress` are not affected (only `open` status)
- Bids already accepted/rejected are not modified

---

## Function 2: `draft-cleanup`

**Trigger:** `0 0 * * *` (midnight UTC daily)

**Steps:**
1. Query all jobs where `status = 'draft'` AND `created_at < NOW() - 30 days`
2. Delete associated `job_images` (and Supabase storage objects)
3. Delete associated `job_categories`
4. Delete the draft jobs
5. Clean up any orphaned `embedding_queue` entries for those jobs
6. Return count of cleaned drafts

**Edge cases:**
- Storage deletion failures should not block job deletion (log and continue)
- Cascade deletes via foreign keys where possible

---

## Function 3: `job-status-sync`

**Trigger:** `0 0 * * *` (midnight UTC daily)

**Steps:**
1. Query jobs where `status = 'open'` AND has a bid with `status = 'accepted'`
2. Update those jobs to `status = 'in_progress'`
3. Notify both consumer and business: "Job [title] is now in progress"
4. Return count of synced jobs

**Edge cases:**
- Multiple accepted bids on one job (shouldn't happen, but handle gracefully)
- Jobs that already moved to `in_progress` are skipped

---

## Shared Infrastructure

### Supabase Service Client
Reuse existing `createServiceClient()` from `src/lib/supabase/server.ts` — service role key bypasses RLS for batch operations.

### Notification Helper
Shared function to insert into `notifications` table:
```typescript
async function createNotification(supabase, userId, type, title, body, data?)
```

### Monitoring
- Each function logs processed counts to Netlify function logs
- Errors are logged with full context for debugging
- Consider adding admin audit log entries for lifecycle events

---

## Netlify Configuration

```toml
# netlify.toml additions (optional - can also use in-code config)
[functions."job-expiration"]
schedule = "0 0 * * *"

[functions."draft-cleanup"]
schedule = "0 0 * * *"

[functions."job-status-sync"]
schedule = "0 0 * * *"
```

Or use in-code `export const config` with `schedule` property (preferred for co-location).

---

## Testing

- Locally: call functions as normal HTTP endpoints
- Netlify CLI: `netlify functions:invoke job-expiration`
- Production: "Run now" button in Netlify Functions dashboard
- Verify with Supabase dashboard queries after each run
