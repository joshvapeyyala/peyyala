# Inbox: how email works

Part of the [admin plan](00-overview.md). For the backend day.

## The flow

```
Someone emails hello@peyyala.com
  → MX record points to AWS SES (receiving)
  → SES checks spam/virus, saves the raw email to S3
  → SES notifies the app (SNS → HTTPS endpoint on our server)
  → the app reads the email from S3, parses it, finds or starts a conversation
  → it appears in the admin Inbox; an alert goes to your Gmail

You reply in the admin
  → the app sends through SES from hello@peyyala.com
     with In-Reply-To / References headers, so it threads in their mail app
  → SES reports Delivered or Bounced (SNS) → shown under your reply

Someone fills the contact form
  → saved as a new conversation (via: form)
  → your reply goes by email; their answer comes back by email to the same thread
```

## AWS setup (once)

1. **Region.** Check which regions support SES *receiving* (it is not every
   region; confirm whether Mumbai is one). Receiving can be in a different
   region from sending and from the server.
2. **Verify the domain** `peyyala.com` in SES. Add the DKIM records it gives
   (3 CNAMEs).
3. **SPF:** a TXT record `v=spf1 include:amazonses.com ~all`.
4. **DMARC:** a TXT record at `_dmarc.peyyala.com`, starting with
   `v=DMARC1; p=none; rua=mailto:hello@peyyala.com`, tightened later.
5. **Custom MAIL FROM** (e.g. `mail.peyyala.com`) so SPF lines up with the domain.
6. **Leave the SES sandbox:** request production access, or you can only email
   verified addresses.
7. **S3 bucket** for received mail (private, encrypted). Lifecycle rule:
   decide how long to keep raw emails (e.g. 2 years).
8. **Receipt rule set:** recipient `hello@peyyala.com` (and a catch-all for the
   domain, to Spam or dropped), spam and virus scanning on, action
   "save to S3" then "notify SNS".
9. **SNS topics:** one for new mail, one for delivery events (Delivered,
   Bounce, Complaint). Subscribe the app's HTTPS endpoints and verify the SNS
   signature on every call.
10. **IAM:** the server's role may read the mail bucket, send through SES, and
    nothing else.
11. **MX record:** `peyyala.com MX 10 inbound-smtp.<region>.amazonaws.com`.
    Do this last (Step 8 of the overview); until then nothing arrives.

## Parsing a received email

- Parse with `mailparser` (npm).
- Show the **plain text** part. If there's only HTML, convert it to text, or
  render it sanitised (`DOMPurify` / `sanitize-html`) with remote images off.
  Never inject raw HTML.
- Split the quoted part (lines after "On … wrote:" and `>` lines) into
  `quoted`, shown collapsed (the ••• button in 25).
- Attachments: keep in S3, record name, type and size. Download only through a
  signed link that expires in a few minutes.
- Their time: the offset from the `Date` header (e.g. `+0530`).

## Threading: one conversation per subject

It's email, not chat: **a conversation is one thread with one subject**, and a
person can have any number of them. Conversations are grouped by person
through `contacts`, so the panel lists all of someone's threads.

| What arrives | Where it goes |
|---|---|
| A reply to one of our emails (`In-Reply-To` / `References` matches a stored `Message-ID`) | That conversation |
| No matching headers, but the same sender and the same subject (ignoring `Re:`, `Fwd:`, `[tags]`) on a conversation active in the last 30 days | That conversation |
| Anything else, including the same person with a new subject | A **new** conversation, linked to the same contact |
| A contact-form message | Always a new conversation, even from someone we know |
| A new email you write (New, or "New email to X") | A new conversation |

Every message we send gets a `Message-ID` we store, and our replies set
`In-Reply-To` and `References`, so their mail app keeps the thread too.
If someone changes the subject inside a reply, the headers win: it stays in
the same conversation.

## Sending

- From `Joshva Peyyala <hello@peyyala.com>`.
- Plain text plus a simple HTML version. No tracking pixels.
- Subject: `Re: <subject>` in a thread; your own subject for a new email.
  Form conversations use the subject the visitor typed, or
  "<topic>: <first words of the message>" if they left it blank.
- Attachments: up to 10 MB total (decision 10).
- Bounce: mark the message "Not delivered" with the reason. After a hard
  bounce, warn before sending to that address again.
- Complaint (they marked you as spam): show it on the conversation.

## Contact form extras (not available for emails)

| Field | How we get it |
|---|---|
| Approx. location | From the IP at the moment they submit, with the free DB-IP Lite or MaxMind GeoLite2 file and the `maxmind` npm package. Store "City, Country"; drop the IP. Behind Caddy, trust `X-Forwarded-For` only from our own proxy. City is often wrong for Indian mobile networks. |
| Their time | `Intl.DateTimeFormat().resolvedOptions().timeZone`, sent in a hidden field |
| Found you via | `document.referrer` and `utm_source`, sent in a hidden field |
| Device | From the user-agent, simplified to "Phone · Chrome" |
| Template | The live template when they submitted |

## Costs (check current prices)

SES charges per 1,000 emails sent and received, plus S3 storage. For a
portfolio's volume this is a few rupees a month. It bills through the existing
AWS account.
