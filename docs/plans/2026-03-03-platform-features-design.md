# Taskly Platform Features Design

**Date**: 2026-03-03
**Scope**: Job creation, file uploads, messaging with realtime, bid UX improvements

## Architecture Decision

Server actions for all business logic, matching existing patterns (`bids.ts`, `bookmarks.ts`, `auth.ts`). API routes only for file uploads (multipart) and future Stripe webhooks.

## Feature 1: Job Creation Flow

### 3-Step Form

1. **Step 1** (exists at `/opprett-jobb`): Category selection — refactor to fetch from DB
2. **Step 2** (new at `/opprett-jobb/steg-2`): Job details — title, description, location (city, postal code, address), budget range, deadline, image uploads
3. **Step 3** (new at `/opprett-jobb/steg-3`): Review all data, submit

### Server Actions (`src/lib/actions/jobs.ts`)

- `createJob(formData)` — validates with `jobSchema`, inserts with `status: 'open'`, revalidates paths
- `cancelJob(jobId)` — sets status to `cancelled`, consumer-only
- `deleteJobImage(imageId)` — removes from storage + `job_images` row

### Key Decisions

- Jobs go straight to `open` on submit (no draft state for MVP)
- Categories fetched from DB in step 1 server component
- Images uploaded immediately during step 2 via upload API

## Feature 2: File Uploads

### API Route (`/api/upload/job-images/route.ts`)

- Accepts multipart form data
- Validates: max 5 images, max 5MB each, JPEG/PNG/WebP only
- Uploads to Supabase Storage `job-images` bucket
- Path: `{userId}/{timestamp}-{filename}`
- Returns storage paths for linking to `job_images` table on job creation

### Client Component (`src/components/jobs/image-upload-zone.tsx`)

- Drag-and-drop zone with click-to-upload fallback
- Shows upload progress and preview thumbnails
- Remove button per image
- Immediate upload on file selection

## Feature 3: Messaging & Realtime

### Pages

- `/meldinger` — conversation list for the business
- `/meldinger/[id]` — message thread

### Conversation Creation

Auto-created when a business submits a bid (in `submitBid()` action), if a conversation doesn't already exist for that job+business pair.

### Server Actions (`src/lib/actions/messages.ts`)

- `sendMessage(conversationId, content)` — validates, inserts, triggers existing `notify_new_message` DB trigger
- `getConversations()` — returns conversations with last message preview and unread count
- `markAsRead(conversationId)` — marks all unread messages as read for current user

### Realtime Subscriptions

Uses Supabase Realtime (already configured — `messages` table added to `supabase_realtime` publication in migration 00001).

Client subscribes via:
```ts
supabase.channel(`conversation:${id}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: `conversation_id=eq.${id}`,
  }, handler)
  .subscribe();
```

### UI Components

- `ConversationList` — avatar, name, last message preview, unread badge, timestamp
- `MessageThread` — scrollable history, auto-scroll on new messages
- `MessageInput` — text input with send button, enter-to-send

### Key Decisions

- Text only (no file attachments in messages)
- Conversations are job-scoped (one per job+business pair)
- DB triggers handle notifications automatically

## Feature 4: Bid UX Improvements

- Add withdraw button for pending bids on `/mine-anbud` page
- Existing `withdrawBid()` action already works

## Validation Schemas (additions to `src/lib/validations.ts`)

- `messageSchema` — content (1-2000 chars)
- No new schema for uploads (validated in API route)

## Files to Create

```
src/lib/actions/jobs.ts                    — createJob, cancelJob, deleteJobImage
src/app/api/upload/job-images/route.ts     — multipart upload handler
src/app/opprett-jobb/steg-2/page.tsx       — job details form
src/app/opprett-jobb/steg-3/page.tsx       — review & publish
src/lib/actions/messages.ts                — sendMessage, getConversations, markAsRead
src/app/(dashboard)/meldinger/page.tsx     — conversation list
src/app/(dashboard)/meldinger/[id]/page.tsx — message thread
src/components/messaging/conversation-list.tsx
src/components/messaging/message-thread.tsx
src/components/messaging/message-input.tsx
src/components/jobs/image-upload-zone.tsx
```

## Files to Modify

```
src/lib/actions/bids.ts             — auto-create conversation on submitBid
src/lib/validations.ts              — add messageSchema
src/app/opprett-jobb/page.tsx       — fetch categories from DB, wire navigation to step 2
src/app/(dashboard)/mine-anbud/page.tsx — add withdraw button for pending bids
```

## Deferred to Consumer Dashboard Sprint

- Accept/reject bids (consumer actions)
- Stripe payments (Connect onboarding, checkout, webhooks)
- Reviews and ratings
- Consumer "Mine oppdrag" page
- Job update/edit functionality
