# Inbox: data

Part of the [admin plan](00-overview.md). The tables the Inbox in design 25
needs. Names are a starting point; the backend day picks the ORM.

## contacts

One row per person (email address). Groups their conversations.

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| email | text, unique | Lower-cased |
| name | text | Latest name they used |
| blocked | bool | "Report spam": their mail goes to Spam |
| created_at | timestamptz | |

## conversations

One row per thread (one subject). A contact has many.

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| via | `form` \| `email` | How it started |
| contact_id | uuid | The person |
| subject | text | Without `Re:`. Form: what they typed, or "<topic>: <first words>" |
| topic | `app` \| `fix` \| `hiring` \| `hi` \| null | From the form's "what you need"; null for emails |
| status | `new` \| `replied` \| `talks` \| `won` \| `closed` | Set to `replied` on your first reply |
| folder | `inbox` \| `archived` \| `spam` | |
| starred | bool | |
| unread | bool | |
| note | text | Private notes |
| location | text, null | "City, Country", form only |
| time_zone | text, null | IANA name (form) |
| utc_offset | int, null | Minutes, from the email Date header |
| source | text, null | Referrer or utm_source, form only |
| device | text, null | "Phone · Chrome", form only |
| template | text, null | Live template at submit time, form only |
| timeline | text, null | Optional form field |
| created_at, last_message_at | timestamptz | The list sorts by last_message_at |

## messages

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| conversation_id | uuid | |
| from_me | bool | |
| via | `form` \| `email` | |
| body_text | text | |
| quoted_text | text, null | Collapsed in the thread |
| message_id | text | Our or their `Message-ID`, for threading |
| in_reply_to | text, null | |
| s3_key | text, null | Raw received email |
| delivery | `sending` \| `delivered` \| `bounced` \| `complaint` \| null | Your messages only |
| delivery_note | text, null | Bounce reason |
| created_at | timestamptz | |

## attachments

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| message_id | uuid | |
| file_name, content_type | text | |
| size_bytes | int | |
| s3_key | text | Downloads through a signed link |
