---
title: "Grok Google Ads Bot"
part: 1
description: "Build a local Grok bot that manages Google Ads via tool calling — list campaigns, performance, keywords, pause and budget — with screenshots from a real run"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads1/posts-meta.svg"
tags: "grok, xai, google-ads, agents, function-calling"
hidden: false
slug: "grokgoogleads1"
---

# Phase 1: a local Grok bot that talks to Google Ads

**Part 1 of 4.** Next: [Phase 2](/posts/grokgoogleads2/) · [Phase 3](/posts/grokgoogleads3/) · [Phase 4](/posts/grokgoogleads4/).

A CLI bot that accepts natural-language requests, calls structured **tools** (list campaigns, performance, keywords, pause, budget), and returns numbers from Google Ads — or **demo data** while you wire credentials.

Phase 1 is the foundation. Phase 2 adds always-on digests and a hard human `CONFIRM` gate for money moves.

![](assets/images/grokgoogleads1/roadmap-phases.png)
*Roadmap: this post is Phase 1 — the local bot.*

## Architecture (Phase 1)

```text
You (terminal)
   → Grok (xAI chat + function calling)
        → tool schemas
             → Google Ads API ops
                  → live Ads API   OR   demo data if DEMO_MODE=1
```

![](assets/images/grokgoogleads1/architecture-overview.png)
*Full stack sketch. Phase 1 uses You → Grok → tools → Ads API.*

## Screenshot honesty

I ran the full setup pipeline and **captured every shot while executing the flows**.

The first screenshots in this post used demo switches, because I had no live xAI or Google Ads OAuth secrets at capture time:

| Switch | Meaning |
|--------|---------|
| `DEMO_MODE=1` | Ads tools return deterministic synthetic account data |
| `FORCE_DEMO_ROUTER=1` | Offline router stands in for Grok function-calling |

I have since added my xAI API key, so the **Grok half is now live**: the `live-*` screenshots in Step 2b below come from real calls to the xAI API. The **Google Ads half was demo data** until the last step of my setup. The `p1-*` screenshots from Step 1 to Step 7 still show the synthetic account, labelled `demo=true`. That account is called 847-293-3053 in the screenshots. It is a made-up demo account, and the number is the `ocid` that I later found out is not a customer ID, as the Watch it box in Step 2 explains. The `live-09` to `live-12` screenshots, near the end of Step 2b, show my real Google Ads account, read through the API.

The **tool layer and CLI are real**. They ran against demo data first and against my real account at the end.

Companion repo layout lives under a `google-ads/` project with `bot/`, `scripts/capture_screenshots.py`, and a Phase 2 `control_plane/`.

## Step 1 — Scaffold

![](assets/images/grokgoogleads1/p1-01-project-scaffold.png)
*Repo layout after Phase 1 scaffolding.*

| File | Job |
|------|-----|
| `bot/main.py` | Rich CLI loop |
| `bot/grok_client.py` | xAI OpenAI-compatible client + tool loop |
| `bot/tools.py` | Function schemas Grok can call |
| `bot/google_ads_ops.py` | Ads API ops (demo-aware) |
| `bot/demo_data.py` | Synthetic campaigns for offline runs |
| `bot/demo_router.py` | Offline NL → tools when no xAI key |

```bash
cd google-ads
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

> **Python tip:** On very new Python (3.14+), `google-ads` may not publish wheels yet. Demo mode still runs. For live Ads API, use Python 3.10–3.13 until Google ships a matching build.

My Mac defaults to Python 3.15, so the `.venv` above could not install `google-ads`. I built a second environment on Python 3.12 instead:

```bash
python3.12 -m venv .venv312
source .venv312/bin/activate
pip install -r requirements.txt
```

![](assets/images/grokgoogleads1/live-01-python312-venv.png)
*Python 3.12 venv: `google-ads` 35.2.0 installs and `GoogleAdsClient` imports.*

## Step 2 — Configure environment

![](assets/images/grokgoogleads1/p1-02-env-config.png)
*`.env` shape (secrets redacted).*

```env
XAI_API_KEY=xai-...          # from https://console.x.ai
XAI_MODEL=grok-4
GOOGLE_ADS_CUSTOMER_ID=1234567890   # the 10-digit ID from the account picker, NOT the ocid in the URL
GOOGLE_ADS_YAML=./google-ads.yaml
DEMO_MODE=0                  # 1 for offline screenshots / CI
FORCE_DEMO_ROUTER=0          # 1 only when you lack an xAI key
```

### Live Google Ads credentials

1. Enable **Google Ads API** on a Google Cloud project  
2. Create OAuth client type **Desktop** in that same project  
3. Apply for **Explorer** access on the project's Google Ads API Overview page, which production accounts need  
4. Run `python scripts/generate_google_ads_yaml.py`  

That writes gitignored `google-ads.yaml` with a refresh token. If you reach the account only through a manager account, set `login_customer_id`; otherwise leave it blank.

> **Update, December 2026:** the first version of this list had a step "copy a developer token from Google Ads API Center". Google sunset developer tokens on 9 September 2026, so that step no longer exists. See Step 2b for how I found out.

:::watch-it The number in the URL is not your customer ID
I first treated `ocid=8472933053` in the Google Ads URL as my customer ID. That was wrong. `ocid` is an internal identifier. The real customer ID is the 10-digit number in the account picker and in the browser tab title (`Overview - 123-456-7890 - Google Ads`), and that is the number the API wants, without dashes. I fixed `GOOGLE_ADS_CUSTOMER_ID` in `.env` after I opened the account and compared the two.
:::

Docs: [Google Ads API](https://developers.google.com/google-ads/api/docs/start) · [xAI function calling](https://docs.x.ai/developers/tools/function-calling)

## Step 2b — Going live: what I have verified so far

I put my xAI API key in `.env`, left `DEMO_MODE=1`, and set `FORCE_DEMO_ROUTER=0`. That makes the bot use the real Grok API as its brain while the Ads tools still return demo data. I asked for the campaign list:

![](assets/images/grokgoogleads1/live-02-grok-live-demo-data.png)
*Real xAI call with function calling: Grok chose the list-campaigns tool, read the demo account, and answered in 4.5 seconds.*

Then I wrote `scripts/check_setup.py`, which tests every credential and prints a checklist without ever printing a secret:

![](assets/images/grokgoogleads1/live-03-setup-checklist.png)
*Four of eleven checks pass. xAI works. Everything Google Ads related is still missing.*

### The campaign I am focusing on

I signed in to Google Ads in Chrome and opened my real account, read-only. It holds one campaign, **Search - Game Night** ($1.00 a day), with one ad group, **Free Party Games**, and one responsive search ad that sends people to this site. This is the campaign the bot will manage once the API connection works.

![](assets/images/grokgoogleads1/live-04-focus-campaign-game-night.png)
*The real account, read from the Google Ads web page (customer ID masked). One broad-match keyword took all 857 impressions, 46 clicks, and $8.23 in seven days, with zero conversions.*

That keyword, "games to play with family over video call", is exactly the zero-conversion cost sink that the keyword report in Step 6 is designed to catch. The account has no conversion tracking yet, so Google cannot tell me whether those 46 clicks were worth anything.

:::watch-it Check how old your instructions are
I started from setup notes that said the Google Ads API needs a **manager (MCC)** account and a **developer token** from the API Center. That was true when the notes were written. It was no longer true by the time I followed them, and the next few steps show how I found out.
:::

### Creating the manager account

My Google user had two ordinary accounts and no manager account, so I followed the notes and opened Google's manager sign-up form. The form warns that the settings cannot be changed later, so I matched my campaign account: United States, Central Time, and US dollars.

![](assets/images/grokgoogleads1/live-05-manager-account-form.png)
*The manager sign-up form, filled in and not yet submitted. Google's reCAPTCHA is the one step I cannot do for myself, so a human has to tick it.*

:::watch-it Dropdowns that move under your cursor
The time zone and currency dropdowns on this form are unreliable to drive with a mouse. My first clicks landed on Estonia, Denver, Phoenix, and New York before I got Chicago. Open the list, wait for it to settle, take a look, and only then click. Always read the value back before you submit a form that says it is permanent.
:::

I ticked the reCAPTCHA myself, submitted the form, and Google created the manager account, which it names **Haddley MCC**.

### Linking my campaign account to the manager

In the manager account I opened **Sub-account settings**, chose **Link existing account**, entered my campaign account's customer ID, and sent the request. A toast said it was sending, but the **Sent link requests** tab stayed empty. Nothing had been sent. When I pressed **Preview** instead, Google showed **Confirm it's you**, an identity check that only the account owner can complete.

![](assets/images/grokgoogleads1/live-06-manager-created-link-pending.png)
*Where the setup stands: the manager exists, and the link is waiting on an identity check.*

:::watch-it A silent failure looks like success
The "Sending 1 account link request" message was the only sign anything happened, and it was misleading. After any step that changes an account, open the list where the result should appear and check that it is there.
:::

After I confirmed my identity, I sent the request again. This time it appeared under **Sent link requests**, and on my campaign account's **Access and security** page it appeared as a pending request with **Accept** and **Decline** buttons. Google asked whether to grant Haddley MCC access to manage the entire account. The manager was my own, so I accepted, and the page confirmed **Link request accepted**.

### The developer token no longer exists

Next the notes told me to open the **API Center** on the manager account and copy a developer token. The API Center now says its form is only for the App Conversion Tracking API, and it sends Google Ads API users to Google Cloud Console instead. I did not fill it in. I read Google's developer token page, which explains the change.

![](assets/images/grokgoogleads1/live-07-developer-token-sunset.png)
*What I found. Google sunset developer tokens on 9 September 2026, and a manager account is no longer required.*

The short version is:

| Before | Now |
|--------|-----|
| Create a manager account | Only if you manage several accounts through the API |
| Apply for a developer token in the API Center | No token needed; it is optional and ignored |
| Access level belongs to the token | Access level belongs to the Google Cloud project that owns your OAuth client |
| Apply for Basic access in the API Center | Apply for **Explorer** access on the Google Ads API Overview page in Cloud Console |

I also checked the `google-ads` Python library I installed, version 35.2.0. Its source lists `developer_token` as an optional key, so my `google-ads.yaml` only needs the OAuth client ID, client secret, and refresh token. I changed `generate_google_ads_yaml.py` and `check_setup.py` to match.

:::watch-it My manager account was unnecessary
I created and linked a manager account that the API does not need. It does no harm, and it would help if I ever manage several accounts, but I would skip it if I started again. Read the current Google docs before following a setup guide, including the one I wrote.
:::

### Google Cloud: Explorer access

Cloud Console asked me to sign in again with my password, which is a step I leave to myself rather than to Claude. Once I was in, I found the project that already owned my Desktop OAuth client, which I had named **Grok Bot**. The Google Ads API was enabled on it, but its access level was **Test**, which cannot touch a production account.

I opened **Access levels** and pressed **Apply for access** for Explorer. There was no form and no terms page: that single click submitted the application, and the page said it was under review. About a minute later the level read **Explorer**, with 2,880 operations a day on production accounts. That is plenty for reading and managing one campaign that spends $1 a day.

![](assets/images/grokgoogleads1/live-08-cloud-project-explorer-access.png)
*The project that owns the OAuth client. The Google Ads API is enabled, the level started at Test, and one click on Apply for access produced Explorer.*

:::watch-it One click can be the whole application
I expected a form and meant to read it before submitting. The button submitted the application straight away. When a console button says "Apply", assume it applies.
:::

I also checked the project's OAuth consent screen. It is **In production** with user type External, so I do not need to add myself as a test user, and the refresh token will not expire after seven days the way it does for apps left in Testing mode.

### The refresh token

The last piece was the refresh token. `generate_google_ads_yaml.py` asks for the OAuth client ID and secret, opens a Google consent page in my browser, and writes `google-ads.yaml`. I typed the secret into my own terminal rather than pasting it anywhere else, which keeps it out of this post and out of any chat. I left the developer token and `login_customer_id` blank.

Two things surprised me on the way:

- **Google asked me to create a passkey** as part of signing in, before it would show the consent page.
- **The consent page did not say "Grok Bot".** It showed the Cloud project's *app name*, which was a leftover from an older voice-assistant project. "Grok Bot" is only the label on the OAuth client in Credentials, and Google never shows it. The name was correct for my project, so I clicked Allow.

:::watch-it A tidy app name is not a one-minute fix
I wanted to rename that leftover app name. The Branding page would not save the change, because it also requires an application home page, a privacy policy link, and a developer contact email. Those are public-facing details, not a rename. So I wrote a [privacy policy page](/posts/grokgoogleadsprivacy/) for the bot, deployed it, and then filled in the form: the new app name, my blog as the home page, the privacy page, my blog's domain as an authorized domain, and my contact email.

The first save failed with a generic error while the privacy page still returned a 404. After the page went live, the same save worked. I cannot prove the 404 was the cause, but I would deploy the page before saving the form.
:::

The script wrote `google-ads.yaml` with the client ID, client secret, and refresh token. It created the file readable by every user on the machine, so I changed it to owner-only (`chmod 600`).

:::watch-it Check the permissions of files that hold secrets
`google-ads.yaml` held a client secret and a refresh token and was created with permissions `-rw-r--r--`. I tightened it to `-rw-------` and added the same check to my routine. A `.gitignore` entry keeps a file out of git, but it does nothing about other users of the same computer.
:::

### The first real Google Ads API call

I switched `DEMO_MODE` to 0 and ran a read-only call with no developer token:

![](assets/images/grokgoogleads1/live-09-first-live-ads-api-call.png)
*My real account, through the API. The API shows a removed Display campaign that the Ads web page hides, and 7 days ending 13 December rather than the web page's window, so the totals differ slightly from the screenshot earlier in this post.*

The keyword and search-term reports show what that one broad-match keyword actually matched:

![](assets/images/grokgoogleads1/live-10-live-keywords-search-terms.png)
*Broad match let "games to play with family over video call" trigger searches such as "tech play games", "houma city", and "iphone game". None converted.*

Then I put it all together: real Grok, calling the real Ads tools, with an explicit instruction to change nothing.

![](assets/images/grokgoogleads1/live-11-grok-with-live-ads.png)
*Grok picked the performance and search-term tools, read my account, and named the wasted terms. It changed nothing.*

That is the whole point of the project in one screenshot. A week of spend on one broad keyword, 43 clicks and no conversions, and the bot found the waste in 12 seconds. The next step in this series is to let it act on that, but only through the `CONFIRM` gate in [Phase 2](/posts/grokgoogleads2/), never directly from chat.

![](assets/images/grokgoogleads1/live-12-setup-checklist-ready.png)
*Nine of nine checks pass. The developer token and manager account are listed as not needed.*

## Step 3 — Tools Grok can call

![](assets/images/grokgoogleads1/p1-08-tool-catalog.png)
*Tool catalog exposed to the model.*

Each tool is a thin wrapper: validate args → call Ads (or demo) → return JSON. Grok never invents rows when the tool succeeds; the system prompt forbids it.

## Step 4 — List campaigns

```bash
python -m bot.main
```

![](assets/images/grokgoogleads1/p1-03-list-campaigns.png)
*“list my campaigns and status” against the demo account.*

You should see ids, names, status, channel, and daily budget. In live mode the same tool hits GAQL against your real customer.

## Step 5 — Performance

![](assets/images/grokgoogleads1/p1-04-performance-7d.png)
*Seven-day performance table with totals and CPA.*

Try: “How did we perform last 7 days?” or “Performance last 30 days.”

## Step 6 — Keyword cost sinks

![](assets/images/grokgoogleads1/p1-05-keyword-performance.png)
*Top keywords by cost — notice zero-conversion spend candidates.*

This is where a junior buyer spends time every week. The bot surfaces it in one prompt.

## Step 7 — Mutate carefully (Phase 1 style)

Phase 1 allows direct tool mutations from chat (you are sitting at the keyboard). Phase 2 will **remove** unattended writes.

### Pause a campaign

![](assets/images/grokgoogleads1/p1-06-pause-campaign.png)
*Pause Competitor Conquest — ENABLED → PAUSED, then re-list.*

### Raise a budget

![](assets/images/grokgoogleads1/p1-07-budget-update.png)
*Daily budget Generic - NonBrand 120 → 150.*

Hard cap in code: refuse single budgets over 10,000 account currency units.

## What Phase 1 does *not* solve

| Gap | Why |
|-----|-----|
| Runs while laptop is closed | No scheduler yet |
| Safe unattended writes | Chat user = implicit approve |
| Anomaly paging | No `/v1/guard` yet |
| Team audit trail | No control-plane log yet |

That’s [Phase 2](/posts/grokgoogleads2/).

## Go-live checklist (Phase 1)

- [x] Python 3.10–3.13 venv (for live `google-ads` package) — done, Python 3.12  
- [x] `XAI_API_KEY` from console.x.ai — done, verified with a live call  
- [x] Google Ads API enabled + Desktop OAuth client + Explorer access (no developer token or manager account needed)  
- [x] Generate `google-ads.yaml` via the OAuth helper script — done, then `chmod 600`  
- [x] `DEMO_MODE=0` and `FORCE_DEMO_ROUTER=0`  
- [x] `python -m bot.main` → list campaigns matches Ads UI — done, including a removed campaign the web page hides  
- [ ] Try one tiny budget edit you can reverse  

## Series

| Post | Topic |
|------|--------|
| **You are here** | Phase 1 — local Grok + Ads tools |
| [2](/posts/grokgoogleads2/) | CONFIRM + VM |
| [3](/posts/grokgoogleads3/) | SQLite · notify · Docker |
| [4](/posts/grokgoogleads4/) | Recommend · hybrid |

*Screenshots captured from a real run of the companion repo. The `p1-*` shots use the demo pipeline; the `live-*` shots use the real xAI API with demo Ads data.*
