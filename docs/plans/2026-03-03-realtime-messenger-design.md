# Realtime Messenger Design

**Dato:** 2026-03-03
**Status:** Godkjent

## Problem

Kun meldinger inne i en aapen samtale oppdateres live. Samtale-listen, ulest-teller og sidebar-badge krever page refresh. Ingen typing-indikatorer.

## Losning: Global Realtime Provider

En React Context provider (RealtimeMessengerProvider) som wrapper dashboard-layouten. Alle messaging-komponenter konsumerer live data fra dette ene stedet.

### Kanaler

- 1x postgres_changes kanal for messages-tabellen (INSERT events)
- 1x broadcast kanal per bruker for typing-indikatorer (ingen DB-skriving)

### Dataflyt

```
Supabase Realtime
    |
    v
RealtimeMessengerProvider (Context)
    |
    +-- MessagingShell
    |       +-- GroupedConversationList (leser conversations, unreadTotal)
    |       +-- ConversationPage
    |               +-- MessageThread (leser activeMessages)
    |               +-- TypingIndicator (leser typingUsers)
    |               +-- MessageInput (sender typing broadcast)
    |
    +-- Sidebar (leser unreadTotal for badge)
```

### Provider State

```
RealtimeMessengerProvider
  Props: userId, initialConversations (server-fetched)

  State:
    conversations: Map<id, ConversationItem>
    activeConversationId: string | null
    activeMessages: Message[]
    typingMap: Map<conversationId, { name, timeout }>

  Paa mount:
    1. Subscribe til postgres_changes INSERT paa messages
    2. Subscribe til broadcast kanal for typing

  Naar ny melding mottas:
    1. Legg til i activeMessages hvis conversation_id matcher aktiv samtale
    2. Oppdater conversations Map: siste melding, tidspunkt, ulest+1
    3. Re-sorter samtale-listen
    4. Oppdater unreadTotal
    5. Kall markAsRead hvis melding er i aktiv samtale

  Naar typing-event mottas:
    1. Sett typingMap[conversationId] = { name, timeout: 3s }
    2. Etter 3s: fjern fra typingMap

  Expose via context:
    conversations, activeMessages, unreadTotal, typingMap,
    setActiveConversation(id), sendTypingEvent(conversationId)
```

### Hva oppdateres live

| Komponent | Hva | Trigger |
|-----------|-----|---------|
| Samtale-listen | Siste melding, tid, ulest-badge, sortering | Ny melding INSERT |
| MessageThread | Ny melding-boble | INSERT i aktiv samtale |
| Sidebar badge | Total ulest-teller | INSERT + markAsRead |
| TypingIndicator | "Navn skriver..." | Broadcast event |
| Ny samtale | Dukker opp i listen | Melding i ukjent conversation_id |

### Hva som IKKE oppdateres live (YAGNI)

- Kontekstpanelet (jobb/anbud-status)
- Online-status
- Lesebekreftelser ("sett")

### Typing-indikatorer

- Bruker Supabase Broadcast (ikke postgres_changes)
- Sender { event: "typing", conversationId } naar bruker taster
- Debounced: maks hvert 2. sekund
- Motpart ser "skriver..." i 3 sekunder etter siste event

### Endringer fra naavarende system

- Fjern realtime-subscription fra MessageThread (flyttes til provider)
- MessagingShell mottar live conversations fra context istedenfor server-props
- Sidebar leser unreadTotal fra context
- MessageInput sender typing-events via context
- Ny TypingIndicator komponent under MessageInput
