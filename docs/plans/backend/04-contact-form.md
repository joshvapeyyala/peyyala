# Backend: contact form

Part of the [backend plan](00-overview.md), Step 4.

## On the site

In the "Say hi!" section, in every template (one shared component, styled by
each template's CSS).

| Field | Required | Check |
|---|---|---|
| Name | yes | 1–80 characters |
| Email | yes | valid address, up to 254 |
| What you need | yes | one of the shared topics list |
| Subject | no | up to 120 |
| Message | yes | 10–5,000 characters |
| Hidden: time zone, found-you-via, template | no | sent by the page |
| Honeypot (`company`, hidden from people) | must be empty | |

The fields and checks are one config in `shared/`, from which the form, the
zod schema and the admin's labels come.

After sending: a thank-you state in place of the form ("Thanks, I'll reply
within a day"), with the email address as a fallback. On an error: the
message stays filled in and the error shows by the field.

It must work without JavaScript (a plain form posting to the server action)
and be usable with a keyboard and a screen reader.

## On the server

A server action in `shared/server/contact.ts`:

1. Honeypot filled → pretend it worked, save nothing.
2. zod check.
3. Rate limit: **5 tries per IP per hour**, counted in `rate_limits` under a
   hash of the IP (the IP itself is never stored).
4. Location: look up "City, Country" from the IP in the local GeoLite2 / DB-IP
   file. Caddy sets `X-Forwarded-For`; trust only the value Caddy adds.
5. Device from the user-agent ("Phone · Chrome").
6. One transaction: find or create the contact, create a conversation
   (`via: form`, its subject rule from 01-inbox-email), save the message.
7. Send the new-conversation alert (Step 6; until then, skip).
8. Return success.

## Checks

| Case | Expected |
|---|---|
| Valid message | Thank-you; appears in the Inbox as New |
| Missing or bad field | Error by the field; nothing saved |
| Honeypot filled | Thank-you; nothing saved |
| 6th try within an hour | "Too many messages, try again later" |
| JavaScript off | Still sends |
| Phone at 390px, every template | Readable, usable, no zoom on focus (16px inputs) |
