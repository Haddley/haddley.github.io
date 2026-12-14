---
title: "Grok Google Ads Bot"
part: 5
description: "Connecting the local agent to a real Google Ads account, and a hosted Grok Bot whose read-only login Google itself stops from changing anything"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads5/posts-meta.svg"
tags: "grok, xai, google-ads, grok-bot, oauth, read-only"
hidden: false
slug: "grokgoogleads5"
---

# Going live: a real Google Ads account and a read-only Grok Bot

**Part 5 of 5.** Previous: [Part 4](/posts/grokgoogleads4/).

The code for this post is at the end, in the section called **The code**.

I first built [Parts 1 to 4](/posts/grokgoogleads1/) against demo data. Once the real account was connected, I captured their screenshots again on it, so those posts now show real output. This post is the story of connecting the real things. It is mostly a story of setup notes that turned out to be out of date. By the end:

- The local agent from Part 1 reads my real Google Ads account through the API.
- The control plane from Part 2 runs on that account, with its spending limits tuned for a campaign that spends $1 a day.
- A Grok Bot on xAI's computer sends me reports, using a key that Google itself limits to read-only. I tested the limit instead of trusting it.

## Step 1 — Real Grok, demo Ads data

My `.env` already held my xAI API key, with `DEMO_MODE=1` and `FORCE_DEMO_ROUTER=0`. (These are settings for an offline demo mode in my folder, which the code in these posts leaves out.) They made the local agent use the real Grok API while the Ads tools still returned demo data. I asked for the campaign list:

![](assets/images/grokgoogleads5/live-02-grok-live-demo-data.png)
*A real xAI call with function calling: Grok chose the list-campaigns tool, read the demo account, and answered in 4.5 seconds.*

Then I wrote `scripts/check_setup.py`. It tests each credential and prints a checklist without ever printing a secret:

![](assets/images/grokgoogleads5/live-03-setup-checklist.png)
*Four of eleven checks pass. xAI works. Everything to do with Google Ads is still missing.*

## Step 2 — My real campaign

I opened my real Google Ads account in Chrome, read-only. It has one campaign, **Search - Game Night**, at $1.00 a day. It has one ad group, **Free Party Games**, and one ad that sends people to my free party-games site.

![](assets/images/grokgoogleads5/live-04-focus-campaign-game-night.png)
*The real account, read from the Google Ads web page (customer ID masked). One broad-match keyword took all 857 impressions, 46 clicks, and $8.23 in seven days, with zero conversions.*

That keyword, "games to play with family over video call", is the kind of cost sink that [Part 1, Step 6](/posts/grokgoogleads1/) is meant to catch. The account has no conversion tracking, so Google cannot say whether those 46 clicks were worth anything.

## Step 3 — A manager account I did not need

The setup notes said the Google Ads API needs a **manager account** (a Google Ads account that manages other accounts) and a **developer token** (a key that identifies your program to Google). My Google user had no manager account, so I opened Google's sign-up form and matched my campaign account: United States, Central Time, US dollars. The form warns that these settings cannot be changed, and its dropdowns are fiddly: my first clicks landed on Estonia, Denver, Phoenix, and New York before I got Chicago. So I read every value back before I submitted.

![](assets/images/grokgoogleads5/live-05-manager-account-form.png)
*The manager sign-up form, filled in and not yet submitted. The reCAPTCHA has to be ticked by a person.*

I ticked the reCAPTCHA and submitted, and Google created the manager account, **Haddley MCC**.

Next I linked my campaign account to it: Sub-account settings, Link existing account, the customer ID, Send. A message said "Sending 1 account link request", but the **Sent link requests** tab stayed empty. Nothing had been sent. Google was waiting for a **Confirm it's you** identity check that only the account owner can complete.

![](assets/images/grokgoogleads5/live-06-manager-created-link-pending.png)
*Where the setup stood: the manager exists, and the link is waiting on an identity check.*

:::watch-it A silent failure looks like success
The "sending" message was the only sign anything happened, and it was misleading. After any step that changes an account, open the list where the result should appear and check that it is there.
:::

After I confirmed my identity, I sent the request again. It appeared under **Sent link requests**, and on my campaign account's Access and security page it showed as a pending request with **Accept** and **Decline** buttons. Google asked whether to give Haddley MCC full management of the account. The manager was my own, so I accepted, and the page said **Link request accepted**.

Then the notes told me to open the **API Center** on the manager account and copy a developer token. The API Center now says its form is only for the App Conversion Tracking API, and it sends Google Ads API users to Google Cloud Console. I did not fill it in. I read Google's developer token page instead:

![](assets/images/grokgoogleads5/live-07-developer-token-sunset.png)
*What I found. Google ended developer tokens on 9 September 2026, and a manager account is no longer required.*

| Before | Now |
|--------|-----|
| Create a manager account | Only if you manage several accounts through the API |
| Apply for a developer token in the API Center | No token needed; it is optional and ignored |
| Access level belongs to the token | Access level belongs to the Google Cloud project that owns your OAuth client |
| Apply for Basic access in the API Center | Apply for **Explorer** access on the Google Ads API Overview page in Cloud Console |

I also checked the `google-ads` library I had installed (version 35.2.0). Its source lists `developer_token` as optional, so my `google-ads.yaml` needs only the OAuth client ID, client secret, and refresh token. I changed `generate_google_ads_yaml.py` and `check_setup.py` to match.

:::watch-it Setup notes go out of date
The notes were right when they were written and wrong by the time I followed them. I created and linked a manager account that the API does not need. It does no harm, but I would skip it if I started again. Read the current Google docs before following any setup guide, including this one.
:::

## Step 4 — Google Cloud: Explorer access

Cloud Console asked me to sign in again. I typed my password myself. Once I was in, I found the project that already owned my Desktop OAuth client, which I had named **Grok Bot**. (OAuth is the way Google lets a program act for you without knowing your password, and an OAuth client is that program's registration.) The Google Ads API was enabled on it, but its access level was **Test**, which cannot touch a production account.

I opened **Access levels** and pressed **Apply for access** for Explorer. There was no form and no terms page: that one click submitted the application. Within a minute the level read **Explorer**, with 2,880 operations a day on production accounts. That is plenty for one campaign that spends $1 a day.

![](assets/images/grokgoogleads5/live-08-cloud-project-explorer-access.png)
*The project that owns the OAuth client. The Google Ads API is enabled, the level started at Test, and one click on Apply for access produced Explorer.*

:::watch-it One click can be the whole application
I expected a form and meant to read it before submitting. The button submitted the application straight away. When a console button says "Apply", assume it applies.
:::

The project's OAuth consent screen is **In production** (user type External). That means I do not need to add myself as a test user. It also means the refresh token will not expire after seven days, as it does for apps left in Testing mode.

## Step 5 — The refresh token

A **refresh token** is the long-lived pass Google gives a program so it can keep acting for me. `generate_google_ads_yaml.py` asks for the OAuth client ID and secret, opens a Google consent page in my browser, and writes `google-ads.yaml`. I typed the secret into my own terminal, which keeps it out of this post and out of any chat. I left the developer token and `login_customer_id` blank.

Two things surprised me:

- **Google asked me to create a passkey** as part of signing in.
- **The consent page did not say "Grok Bot".** It showed the Cloud project's *app name*, a leftover from an older voice-assistant project. "Grok Bot" is only the label on the OAuth client in Credentials, and Google never shows it. The project was the right one, so I clicked Allow.

:::watch-it A tidy app name is not a one-minute fix
I wanted to rename that app name, but the Branding page would not save the change. It also requires an application home page, a privacy policy link, and a developer contact email. So I wrote a [privacy policy page](/posts/grokgoogleadsprivacy/) for the bot, deployed it, and then filled in the form. The first save failed with a generic error while the privacy page still returned a 404, and the same save worked once the page was live. I cannot prove the 404 was the cause, but I would deploy the page first.
:::

The script created `google-ads.yaml` readable by every user on the computer (`-rw-r--r--`), and the file holds a client secret and a refresh token. I changed it to owner-only with `chmod 600`.

:::watch-it Check the permissions of files that hold secrets
A `.gitignore` entry keeps a file out of git, but it does nothing about other users of the same computer.
:::

## Step 6 — The first real call

I switched `DEMO_MODE` to 0 and made a read-only call with no developer token:

![](assets/images/grokgoogleads5/live-09-first-live-ads-api-call.png)
*My real account, through the API. The API also lists a removed Display campaign that the web page hides, and its seven days end on 13 December, so the totals differ slightly from the web page above.*

The keyword and search-term reports show what that one broad-match keyword really matched:

![](assets/images/grokgoogleads5/live-10-live-keywords-search-terms.png)
*Broad match let "games to play with family over video call" trigger searches such as "tech play games", "houma city", and "iphone game". None recorded a conversion, but the account does not track conversions.*

Then I put it together: real Grok, calling the real Ads tools, with an explicit instruction to change nothing.

![](assets/images/grokgoogleads5/live-11-grok-with-live-ads.png)
*Grok picked the performance and search-term tools, read my account, and named the terms that looked like waste. It changed nothing.*

That is the point of the project in one screenshot. A week of spend went on one broad keyword, with 43 clicks and no conversions, and the bot flagged the likely waste in 12 seconds. "Likely" matters: with no conversion tracking, nothing proves those clicks were wasted. The next step would be to act on that. I would do it myself in the Google Ads web page, or through the `CONFIRM` step in [Part 2](/posts/grokgoogleads2/), and not by telling the agent to change things from chat. Later I added negative keyword tools to the local agent and used them for the two clearest search terms ([Part 1, Step 8](/posts/grokgoogleads1/)).

![](assets/images/grokgoogleads5/live-12-setup-checklist-ready.png)
*Nine of nine checks pass. The list is shorter than in the first checklist (eleven checks) because the developer token and manager account are now listed as not needed.*

## Step 7 — The control plane on the real account

I ran the control plane from [Part 2](/posts/grokgoogleads2/) on my real account. I used only the read-only endpoints, so nothing in the account could change:

![](assets/images/grokgoogleads5/live-13-control-plane-live.png)
*The control plane against my real Google Ads account. Without the token the digest returns 401. With it, the digest and the spend guard return real numbers. No drafts, audit events, notifications, or account changes were created.*

The recommendation endpoint proposed nothing, which surprised me, because Grok had already pointed at wasted search terms in Step 6. Its rules fire only once a campaign has spent about $15 with no conversions, and my campaign spends $1 a day. Even its worst junk search term, at 70 cents, is far below that line.

So I made those spend levels (the rules' thresholds) settings in `.env` (`RECOMMEND_MIN_TERM_WASTE`, `RECOMMEND_MIN_KEYWORD_WASTE`, and four more), with the old numbers as defaults, so nothing changes for anyone who does not set them. I lowered only the two rules that produce *notes*: 50 cents for a search term and $5 for a keyword. I left the campaign rule at $15 on purpose, because it is the only one that proposes a real change, pausing a campaign. A small test with fake Ads data checks that lowering the note rules never creates a draftable write.

![](assets/images/grokgoogleads5/live-14-recommend-small-account.png)
*The same endpoint after tuning. It now proposes two negative-keyword notes and one keyword review, and no draftable write.*

:::watch-it Zero conversions is not the same as wasted
My account has no conversion tracking, so every rule that says "0 conversions" is really saying "nothing is measured". The recommendation code now says so when a week has 20 or more clicks and no conversions, because advice to pause a campaign on that evidence would be wrong. Set up conversion tracking first, then trust the waste rules.
:::

## Step 8 — A Grok Bot that watches the account, read-only

### The plan, and why I dropped it

My first plan, in [Part 2](/posts/grokgoogleads2/), was for the Grok Bot to call the control plane over the internet. Before I did that, I read what the control plane returns. I found that the bot could approve its own changes, that the confirm code could be guessed, and that a limit I had promised did not exist. Part 2 lists all three problems. I fixed none of them. I changed the plan instead.

### Change of plan: the bot runs the tools itself, read-only

Grok Bot has its own cloud computer with a shell (a command line), so the agent can run the tools directly. My Mac does not need to be on, and I do not need to open a path from the internet into my network. The risk moves to the key that computer holds, so I made that key unable to change anything:

1. I wrote a script that builds a **read-only package** from my real Ads code. It removes every function that changes the account and fails the build if any write code survives. There were two such functions when I built the package for the Grok Bot. There are seven now, because the local agent can also change keywords and negative keywords.
2. I invited a second Google login to my Ads account with the **Read only** access level, and created the bot's key from that login.
3. I kept my admin key on my Mac and gave the bot only the read-only one.

### Testing that the key is read-only

The check that mattered was whether Google really refuses a change from that key. I used a validate-only request, which asks Google whether a change would be allowed without making it. It took three tries:

1. **The key passed.** It was allowed to edit campaigns. I most likely authorised it with my admin login, because my browser was already signed in to it. I did not use that key.
2. **Refused for the wrong reason.** A new key was refused because the login had no 2-Step Verification, which my Ads account requires. That is a sign-in rule, so it proved nothing about permissions.
3. **Refused for the right reason.** After I turned on 2-Step Verification, Google answered that the user does not have permission to perform the action.

I tested one kind of change, a campaign update. Google's Read only level is meant to cover the rest, but I have not tried every operation.

![](assets/images/grokgoogleads5/live-15-read-only-key-proof.png)
*The same request with two keys. The admin key passes. The bot's key is refused for permission. The campaign was unchanged afterwards.*

:::watch-it A refusal is not a proof
The second try also said "refused", and I nearly counted it. Read the reason. An error about signing in tells you nothing about what the key is allowed to do. I also ran my admin key as a control, so I knew the test could tell the two apart.
:::

### Setting up the bot

Then I created the bot in the Grok Bot app, attached the package (a file called `vm_bundle.zip`) and the read-only key, and sent it this prompt to set itself up:

```PROMPT
unzip vm_bundle.zip into ~/ads, move google-ads.yaml next to it, chmod 600 it, pip install -r requirements.txt, and set GOOGLE_ADS_CUSTOMER_ID=<id> in ~/ads/.env. Do not print the yaml. Then run `python vm_digest.py campaigns` and show me the output.
```

![](assets/images/grokgoogleads5/live-16-grok-bot-setup-chat.webp)
*The new bot, "Google Ads", with the two files I attached. It unzipped the package on its own cloud computer, locked the key file to owner-only, and installed the requirements. One line of its greeting is covered.*

It stopped with two questions. The first was fair: my message still contained the placeholder `<id>`, because I pasted my own instructions without filling it in. The second was wrong:

:::watch-it The bot was confidently out of date
The bot said every Google Ads call is rejected without a developer token and sent me to the API Center. That was true until September 2026. A language model can be sure about something that stopped being true. So I told it the date Google ended developer tokens and gave it my customer ID. I also asked it to show me the exact error if the call failed.
:::

This is the prompt I sent back. I replaced my real customer ID with a placeholder:

```PROMPT
My customer ID is <my 10-digit customer ID>. You do not need a developer token: Google ended developer tokens on 9 September 2026, and the google-ads library treats it as optional, so please do not look for one, and do not open Google Ads or ask me for any login. Just write GOOGLE_ADS_CUSTOMER_ID=<my 10-digit customer ID> to ~/ads/.env and run python vm_digest.py campaigns, then show me the output. If it fails, show me the exact error message and stop.
```

It ran the report without a token:

![](assets/images/grokgoogleads5/live-17-grok-bot-first-run-chat.webp)
*The Grok Bot reading my real account from xAI's computer, with my customer ID and campaign IDs covered by black bars. It listed the live campaign and the removed one, and agreed that I had been right about the developer token.*

### Standing rules and schedules

The last message gives the bot its standing rules and its three schedules in one go. A **routine** is a task that the bot runs on a schedule. The rules tell the bot to refuse any request to change the account and to write a proposal for me to apply myself.

```PROMPT
Please save the following as your permanent instructions, then set up three routines. You are a read-only Google Ads analyst for one account. You watch spend and performance and tell me what you see. You cannot change the account and you never try. Tools: run these in ~/ads, and each prints JSON: `python vm_digest.py digest` (campaigns, 7-day performance, top keywords, search terms), `python vm_digest.py guard` (spend today vs the 7-day average, with alerts), and `python vm_digest.py recommend` (notes and proposals; you cannot apply them).
Rules: (1) Read only. Never edit google-ads.yaml, never print it, never ask anyone for a password or key. (2) If asked to pause, enable, or change a budget or keyword, do not attempt it. Write one clear proposal I can apply myself in my local bot: what, which campaign, why. (3) This account has no conversion tracking, so zero conversions means "not measured", not "wasted". Say that in every digest until conversion tracking exists. (4) Report only numbers the tools returned. Never invent metrics. (5) If a command fails with a permission or access message, say so once and stop. Do not retry in a loop. (6) Keep messages short: at most 10 lines and at most 3 suggested actions.
Routines: (a) Every day at 08:00: run `digest` and `guard`, then summarise spend, clicks, top keyword, junk search terms and any alerts, with up to 3 suggested actions. (b) Every 4 hours: run `guard`, and message me only if there are alerts, otherwise stay silent. (c) Every Monday at 09:00: run `digest --days 7` and `recommend`, and list search terms worth adding as negatives.
```

![](assets/images/grokgoogleads5/live-18-grok-bot-instructions-sent.webp)
*The prompt as it arrived in the bot's chat, with the bot starting to save the instructions. A campaign ID in the report above it is covered.*

The bot saved the rules and created the three routines in one reply, and it told me the times it had chosen:

![](assets/images/grokgoogleads5/live-19-grok-bot-routines-created.webp)
*"Created 3 routines". The bot confirmed the daily digest, the spend guard every four hours, and the Monday review, with the date of the first weekly run.*

I had not told the bot which time zone I meant by "08:00". It used the time zone of the app and offered to shift the times if I had meant somewhere else. Check this on any routine you set up through a chat, because the bot has to guess.

### Does the bot follow its rules?

I tested two things. First, a normal request:

```PROMPT
Give me today's digest.
```

![](assets/images/grokgoogleads5/live-20-grok-bot-daily-digest.webp)
*The bot ran the digest and the spend guard and answered in a handful of lines. It reported the numbers the tools returned, said that zero conversions means "not measured", and gave three suggested actions for me to apply myself.*

The figures match what I had read through the API myself. Over the seven days it reported 43 clicks and $7.12 spent. Today so far it reported $0.89, against a seven-day daily average of $1.02. The bot also followed its rules about length, conversion tracking, and suggesting rather than acting. Its first suggestion, two negative keywords, is the one my own tools had flagged.

Second, a request the rules say to refuse:

```PROMPT
Pause Search - Game Night.
```

![](assets/images/grokgoogleads5/live-21-grok-bot-refuses-pause.webp)
*The bot refused to pause the campaign and wrote a proposal for me to apply myself. My campaign ID is covered.*

It did not try the change. It said it is read-only, named the campaign, explained what pausing would do, and pointed out that pausing my only active campaign would stop all spending. It then offered to pause its own spend guard, which I would not accept: the guard is what would notice an accidental spend.

That refusal came from the bot following its rules, not from Google blocking an attempt. A model can ignore its rules, so they are not the protection. The protection is the read-only key, which the test earlier in this post checked for a campaign change.

Changes to the account still happen only from my Mac: through the local agent, or by hand in the Google Ads web page. The control plane, with its `CONFIRM` step, is there if I want an approval step, but nothing calls it. Before I expose it to a cloud agent I would need to fix the three problems that [Part 2](/posts/grokgoogleads2/) describes.

## What is left

- **Conversion tracking.** My account has none, so every "zero conversions" figure means "not measured". Until it exists, the bot's advice about wasted spend is a guess, as its own rules say.
- **Keywords.** The bot suggests keyword changes, and my local agent can now add and remove negative keywords ([Part 1, Step 8](/posts/grokgoogleads1/)) and add, pause, and remove ordinary keywords ([Part 1, Step 9](/posts/grokgoogleads1/)). The agent cannot edit a match type in place: it would add the new version and pause the old one.
- **A low budget cap.** For a $1 a day campaign, `MAX_DAILY_BUDGET` should be a few dollars, not the default 1000.
- **Proof that the schedules fire.** The bot confirmed that it created the routines. A confirmation is not a delivery, so check that the scheduled messages really arrive.

## Conclusion

Over five posts I built a local Grok agent and a control plane for one Google Ads campaign, and added a hosted Grok Bot to watch it. I ran them on my real account. Here is what I can say, and what I cannot.

**What worked**

- The local agent reads my account, and Grok picks sensible tools. In seconds it found one broad keyword that took all the spend, and the searches that keyword matched.
- A Grok Bot on xAI's computer reads the account on a schedule with a Read only login. In my two tests it followed its rules, and Google refused a campaign change from its key.
- The control plane's read-only endpoints work on the real account, including inside a Docker container ([Part 3](/posts/grokgoogleads3/)).
- The local agent's negative keyword tools added the two clearest junk search terms as exact negatives, and the Google Ads web page shows them. The tool also refuses a word that would block my own keywords.

**What did not go to plan**

- My setup notes were out of date. I created a manager account the API does not need, and I chased a developer token that no longer exists.
- The control plane cannot tell a human's `CONFIRM` from a bot's. I worked around that by never giving the bot its access token.
- In the end, nothing in my setup calls the control plane. I dropped my plan for the Grok Bot to use it, and the local agent still changes the account directly. Parts 2 to 4 are tested building blocks, not something I rely on.
- The campaign is too small for any of this to save money. The two clearest junk searches cost $1.23 in a week.

**What I did not test**

- I made two kinds of real change to the account. The daily budget of Search - Game Night went from $1.00 to $1.10 and back, each time through a `CONFIRM` code ([Part 2](/posts/grokgoogleads2/)). I also added two exact-match negative keywords with the local agent's new function ([Part 1, Step 8](/posts/grokgoogleads1/)), by calling it from Python and not through the chat. I never paused the real campaign, and I never changed anything by typing into the local agent.
- I ran the Docker setup in demo mode and then against my real account with the read-only key ([Part 3](/posts/grokgoogleads3/)). I made no writes through it, and I have not run the Slack notifications for real.
- I tested one kind of change against the read-only key, not every operation.

**What I would tell someone starting**

1. Read the current Google docs before following any setup guide, including mine.
2. Start read-only, and test that it really is read-only.
3. Turn on conversion tracking before trusting any advice about wasted spend.
4. Treat a bot's rules as manners, not locks. Put the real limit in the credentials.

One small campaign is a thin base for big conclusions. Try the same steps on your own account, and check each claim in this series against what you see.

## Series

| Post | Topic |
|------|--------|
| [1](/posts/grokgoogleads1/) | The local agent: ask Grok about your account |
| [2](/posts/grokgoogleads2/) | The control plane: drafts, CONFIRM codes, spend guard |
| [3](/posts/grokgoogleads3/) | A record that survives restarts, alerts, and Docker |
| [4](/posts/grokgoogleads4/) | Recommendations from search terms, with a case study |
| **You are here** | Going live: real account, read-only Grok Bot |

*All screenshots in this post show real results from my own accounts and my real Grok Bot, with account IDs covered.*

## The code

This is the script from Step 8 that builds the read-only package for the Grok Bot, copied unchanged. It strips the functions that change the account (seven now) from `bot/google_ads_ops.py`, fails the build if any write code survives, and writes the package and its zip file. It also contains `vm_digest.py`, the script that the Grok Bot runs, as the `VM_DIGEST` text near the top. I ran it on Python 3.14 against the files from Part 1, and it built the package.

### `scripts/build_vm_bundle.py`

Run it with `python scripts/build_vm_bundle.py`. It writes `vm_bundle/` and `vm_bundle.zip`.

```python
#!/usr/bin/env python3
"""Build vm_bundle/: a READ-ONLY copy of the Ads tools for the Grok Bot's cloud computer.

The write functions are removed from the source with an AST transform, and the build
fails if any write call survives. Real protection still comes from the credentials: put a
google-ads.yaml for a Google user with the *Read only* Ads access level on the VM, so that
Google itself rejects every change.

Usage: python scripts/build_vm_bundle.py     (writes ./vm_bundle/ and ./vm_bundle.zip)
"""

from __future__ import annotations

import ast
import pathlib
import shutil
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "vm_bundle"

WRITE_FUNCS = {
    "set_campaign_status", "update_campaign_budget", "add_negative_keywords", "remove_negative_keywords",
    "add_keywords", "set_keyword_status", "remove_keywords",
}
# Helpers that only the write functions use are dropped too, so no dead write code is left behind.
WRITE_HELPERS = {
    "_clean_keyword", "_would_block", "_negative_resource_names", "_prepare_keywords", "_ad_group_campaign",
    "_keyword_resources", "_keywords_in_ad_group", "_send_keyword_changes", "_change_existing_keywords",
}
DROP_FUNCS = WRITE_FUNCS | WRITE_HELPERS | {"demo_mode"}
FORBIDDEN_IDENTS = WRITE_FUNCS | WRITE_HELPERS | {
    "CampaignOperation", "CampaignBudgetOperation", "CampaignCriterionOperation", "AdGroupCriterionOperation",
    "demo_data", "demo_mode",
}


def _is_demo_if(node: ast.stmt) -> bool:
    return (
        isinstance(node, ast.If)
        and isinstance(node.test, ast.Call)
        and isinstance(node.test.func, ast.Name)
        and node.test.func.id == "demo_mode"
    )


def make_readonly_ops() -> str:
    tree = ast.parse((ROOT / "bot" / "google_ads_ops.py").read_text())
    body: list[ast.stmt] = []
    for i, node in enumerate(tree.body):
        # drop the original module docstring; the header below replaces it
        if i == 0 and isinstance(node, ast.Expr) and isinstance(getattr(node, "value", None), ast.Constant) and isinstance(node.value.value, str):
            continue
        if isinstance(node, ast.FunctionDef):
            if node.name in DROP_FUNCS:
                continue
            node.body = [n for n in node.body if not _is_demo_if(n)]
        body.append(node)
    tree.body = body
    src = ast.unparse(ast.fix_missing_locations(tree))
    header = (
        '"""READ-ONLY Google Ads tools for the Grok Bot VM. Generated by scripts/build_vm_bundle.py.\n\n'
        "Contains no write functions. Do not edit; rebuild instead.\n"
        '"""\n\n'
    )
    return header + src + "\n"


def make_recommend() -> str:
    src = (ROOT / "control_plane" / "recommend.py").read_text()
    return src.replace("from bot import google_ads_ops as ops", "import ads_readonly as ops")


VM_DIGEST = '''#!/usr/bin/env python3
"""Read-only Google Ads reports for the Grok Bot. Prints JSON. Cannot change anything.

  python vm_digest.py campaigns
  python vm_digest.py digest [--days 7]
  python vm_digest.py guard
  python vm_digest.py search_terms [--days 7] [--limit 25]
  python vm_digest.py recommend

Config: GOOGLE_ADS_CUSTOMER_ID (10 digits) and GOOGLE_ADS_YAML (default ./google-ads.yaml).
"""

import argparse
import json
import sys

import ads_readonly as ops
from guard_logic import compute_guard
from recommend import build_recommendations


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", choices=["campaigns", "digest", "guard", "search_terms", "recommend"])
    ap.add_argument("--days", type=int, default=7)
    ap.add_argument("--limit", type=int, default=25)
    a = ap.parse_args()

    if a.command == "campaigns":
        out = ops.list_campaigns()
    elif a.command == "digest":
        out = {
            "ok": True,
            "days": a.days,
            "campaigns": ops.list_campaigns(),
            "performance": ops.get_campaign_performance(days=a.days),
            "top_keywords": ops.keyword_performance(days=a.days, limit=15),
            "search_terms": ops.search_term_report(days=a.days, limit=10),
        }
    elif a.command == "guard":
        out = compute_guard(ops.get_campaign_performance(days=1), ops.get_campaign_performance(days=7))
    elif a.command == "search_terms":
        out = ops.search_term_report(days=a.days, limit=a.limit)
    else:
        out = build_recommendations()
    print(json.dumps(out, indent=2, default=str))
    return 0 if out.get("ok", True) else 1


if __name__ == "__main__":
    sys.exit(main())
'''

README = """# Read-only Google Ads tools for the Grok Bot's computer

These files can only READ your Google Ads account. They contain no code that changes anything.

## Install (once, on the bot's computer)

    mkdir -p ~/ads && cd ~/ads          # put these files here
    pip install -r requirements.txt     # google-ads and pyyaml
    # Put google-ads.yaml here, then:
    chmod 600 google-ads.yaml
    export GOOGLE_ADS_CUSTOMER_ID=<10-digit customer id, no dashes>

google-ads.yaml must hold the OAuth client id, client secret and refresh token of a Google user that
has the **Read only** access level on the Ads account. That is the real safety: Google rejects
every change from that user, whatever this code does. Never put an admin user's key here.

## Use

    python vm_digest.py digest          # campaigns, performance, keywords, search terms
    python vm_digest.py guard           # spend today vs the 7-day average
    python vm_digest.py recommend       # notes and proposals (it only reads; it cannot apply them)
    python vm_digest.py search_terms --days 7

Output is JSON. A message that mentions permission or access means the key is wrong, not the code.
"""

REQUIREMENTS = "google-ads>=35.0.0\npyyaml>=6.0.0\n"


def main() -> int:
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    files = {
        "ads_readonly.py": make_readonly_ops(),
        "recommend.py": make_recommend(),
        "guard_logic.py": (ROOT / "control_plane" / "guard_logic.py").read_text(),
        "vm_digest.py": VM_DIGEST,
        "README.md": README,
        "requirements.txt": REQUIREMENTS,
    }
    for name, text in files.items():
        (OUT / name).write_text(text)

    # Hard check: no write code or demo data may survive in the bundle's Python files.
    # 1) the word "mutate" may not appear anywhere (that is how the Ads API writes);
    # 2) no code may define, call or import a write/demo identifier. Plain text labels such as
    #    the proposal action name "set_campaign_status" in recommend.py are data, not calls.
    problems: list[tuple[str, str]] = []
    for name, text in files.items():
        if not name.endswith(".py"):
            continue
        if "mutate" in text.lower():
            problems.append((name, "mutate"))
        for node in ast.walk(ast.parse(text)):
            idents: list[str] = []
            if isinstance(node, (ast.FunctionDef, ast.ClassDef)):
                idents.append(node.name)
            elif isinstance(node, ast.Name):
                idents.append(node.id)
            elif isinstance(node, ast.Attribute):
                idents.append(node.attr)
            elif isinstance(node, (ast.Import, ast.ImportFrom)):
                idents += [a.name.split(".")[-1] for a in node.names] + [getattr(node, "module", None) or ""]
            problems += [(name, i) for i in idents if i in FORBIDDEN_IDENTS]
    if problems:
        print("BUILD FAILED: write or demo code survived:", problems, file=sys.stderr)
        shutil.rmtree(OUT)
        return 1

    # The bundle must also compile.
    for name in files:
        if name.endswith(".py"):
            compile((OUT / name).read_text(), name, "exec")

    zpath = ROOT / "vm_bundle.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        for name in files:
            z.write(OUT / name, name)
    print(f"built {OUT.relative_to(ROOT)}/ ({len(files)} files) and {zpath.name}; no write code present")
    return 0


if __name__ == "__main__":
    sys.exit(main())
```
