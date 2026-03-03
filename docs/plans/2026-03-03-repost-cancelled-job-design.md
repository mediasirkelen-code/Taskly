# Republish Cancelled Job — Design

## Summary

Allow consumers to republish a cancelled job by creating a new copy with editable fields via the existing opprett-jobb wizard.

## Decisions

- **New copy** (not reopen): Original stays cancelled, new job gets fresh ID
- **Reuse wizard**: `/opprett-jobb?from=<job-id>` prefills all 4 steps
- **Cancelled only**: Button only shown when `status === "cancelled"`
- **Reuse images**: Same storage paths, new `job_images` rows

## Data Flow

1. User clicks "Publiser på nytt" on `mine-jobber/[id]` (cancelled job)
2. Redirected to `/opprett-jobb?from=<job-id>`
3. Wizard calls `getJobForRepost(jobId)` server action
4. Server validates ownership + cancelled status, returns job + categories + images
5. Wizard prefills all fields across 4 steps
6. User edits as needed, clicks "Publiser jobb"
7. Existing `createJob()` creates new job — new ID, status `open`

## Files to Change

| File | Change |
|------|--------|
| `src/app/(dashboard)/mine-jobber/[id]/page.tsx` | Add "Publiser på nytt" button when cancelled |
| `src/lib/actions/jobs.ts` | New `getJobForRepost(jobId)` server action |
| `src/app/opprett-jobb/client.tsx` | Read `from` param, fetch & prefill all steps |

## Error Handling

- `from` job not found or not owned → ignore param, show empty wizard
- `from` job not cancelled → ignore param, show empty wizard
