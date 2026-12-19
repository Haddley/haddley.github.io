---
title: "Google Ads with Grok"
part: 5
description: "Connect the local agent to a real Google Ads account, give a Grok Bot a login that can only read, prove with a validate-only test that Google refuses a change from it, and set up three schedules"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads5/posts-meta.svg"
tags: "grok, xai, google-ads, grok-bot, oauth, read-only"
hidden: false
slug: "grokgoogleads5"
---

# Part 5: a real account and a read-only bot

In this post I connected the local agent from [Part 1](/posts/grokgoogleads1/) to my real Google Ads account and made a second login that can only read. A validate-only test showed that Google accepts a campaign update from my admin key and refuses it from the read-only key. Then I created a bot in Grok Bot, gave it that key, standing rules and three schedules, and watched it send a daily digest into the chat. The code is at the end of this post.

## What you need

You need a Google Ads account with a campaign (mine has one search campaign, Search - Game Night, at $1.00 a day), a Google Cloud project, the xAI API key from Part 1 and the Grok Bot app.

## Connect the local agent to the real account

You do not need a developer token. Google ended developer tokens on 9 September 2026 ([announcement](https://developers.google.com/ads/blog/posts/2026/09/new-onboarding-experience-for-google-ads-api) and [deprecations page](https://developers.google.com/google-ads/api/docs/deprecations)), and the `google-ads` library treats the token as optional. A manager account is needed only to manage several accounts through the API. I took five steps:

1. I enabled the Google Ads API on a Google Cloud project.
2. I applied for Explorer access, because a new project starts at Test, which cannot reach a real account. I opened **Access levels** in the project's Google Ads API settings and clicked **Apply for access**, and the level read Explorer within a minute.
3. I created a Desktop OAuth client in the same project.
4. I set the OAuth consent screen to **In production** (user type External). An app left in Testing mode has a refresh token that expires after seven days, and then every call fails until I sign in again. The consent page shows the app name of the Cloud project, not the name of the OAuth client. To change that name, the **Branding** page asks for a home page, a privacy policy link and a contact email. I used [my privacy policy page](/posts/grokgoogleadsprivacy/), and I published it before I filled in the form.
5. I ran `python scripts/generate_google_ads_yaml.py`. It asks for the OAuth client ID and secret, opens a Google consent page and writes `google-ads.yaml`. I typed the secret into my own terminal, which keeps it out of any chat.

The file `google-ads.yaml` is a secret: it holds the client secret and a refresh token. The script sets it to owner-only, but a copy can change that, so I check it with `ls -l google-ads.yaml` and fix it with `chmod 600 google-ads.yaml`.

I put my customer ID in `.env`, as in [Part 1](/posts/grokgoogleads1/), and ran a read-only call.

![](assets/images/grokgoogleads5/live-09-first-live-ads-api-call.webp)
*My real account through the API. It lists a removed Display campaign that the web page hides.*

I also asked Grok about the account and told it to change nothing. In 12 seconds it found one broad keyword with 43 clicks in a week and no conversions, though my account does not track conversions.

![](assets/images/grokgoogleads5/live-11-grok-with-live-ads.webp)
*Grok answering from the real account, with the local agent's read-only functions.*

## A read-only login for the bot

Grok Bot work runs on xAI's cloud computer, which has a shell (a command line) and is shared by all of my bots ([Grok Bot, Part 1](/posts/grokbot/) and the [docs](https://docs.grok.com/grok-bot/computer-and-apps)). My Mac does not need to be on. The cloud computer holds the key, so I made that key unable to change anything.

1. I built a read-only package with `python scripts/build_vm_bundle.py`. It makes `vm_bundle.zip` from my Ads code, removes every function that changes the account, and fails if the word "mutate" or a removed function name is left. That check does not prove that no write code is left.
2. I invited a second Google login to my Ads account with the **Read only** access level and ran `generate_google_ads_yaml.py` signed in as that user. A browser already signed in as the admin can quietly authorize the wrong login, so I read the consent page before I clicked Allow. My account requires 2-Step Verification for every user, so I turned it on for this login.
3. I kept the admin key on my Mac and gave the bot only the read-only key.

### Test that the key is read-only

A validate-only request asks Google whether a change would be allowed, then stops without making it. I did not trust the access level until I sent the same request with each key, setting the campaign to the status that it already has.

![](assets/images/grokgoogleads5/live-15-read-only-key-proof.webp)
*The same request with two keys. The admin key passes and the bot's key is refused.*

`scripts/check_read_only_key.py` runs this test with both key files. It exits with 0 only when the admin key is accepted and the read-only key is refused for permission, and it prints `INCONCLUSIVE` and exits with 1 if the refusal is about something else, such as 2-Step Verification. This is my run on 15 December 2026:

```text
$ python scripts/check_read_only_key.py --read-only ~/google-ads-readonly.yaml
Admin key     google-ads.yaml           ACCEPTED
Read-only key google-ads-readonly.yaml  REFUSED  authorization_error: ACTION_NOT_PERMITTED

PASS: the admin key was accepted and the read-only key was refused for permission.
```

The admin key is the control: a refusal about signing in says nothing about permission. I tested one kind of change, a campaign update, and I have not tried every operation.

## Run the control plane on the real account

I ran the control plane from [Part 2](/posts/grokgoogleads2/) against the real account with the read-only key and used only its read-only endpoints, which need the proposer token. With the read-only key that is a limit, and with an admin key it would only be a rule that I follow.

![](assets/images/grokgoogleads5/live-13-control-plane-live.webp)
*Without the token the digest returns 401. With it, the digest and the spend guard return real numbers.*

I created no drafts and no account changes. For a campaign that spends $1 a day I set `MAX_DAILY_BUDGET` to a few dollars: there is no default, and the control plane refuses budget drafts until you set it.

## Lower the recommendation limits for a small account

On my account `/v1/recommend` from [Part 4](/posts/grokgoogleads4/) proposed nothing, even though Grok had already pointed at wasted search terms. Its default limits are $15 of waste for a campaign, $40 for a keyword and $15 for a search term, and my campaign spends $1 a day. My worst junk search term cost 70 cents, far below the line. So I made the limits settings in `.env` (`RECOMMEND_MIN_TERM_WASTE`, `RECOMMEND_MIN_KEYWORD_WASTE` and four more), with the old numbers as defaults. I lowered only the two rules that make notes: 50 cents for a search term and $5 for a keyword. I left the campaign rule at $15 and the budget-trim rule at its defaults, because those two propose real changes, which are pausing a campaign and cutting a budget by 20%. A small test with fake Ads data checks that lowering the note rules never creates a draftable write.

![](assets/images/grokgoogleads5/live-14-recommend-small-account.webp)
*The same endpoint after lowering the limits: two negative-keyword notes, one keyword review and no draftable write.*

## Set up the bot

### Create the bot

I created a bot named Google Ads in the Grok Bot app, attached `vm_bundle.zip` and the read-only key, and sent this prompt, with `<id>` standing for my customer ID:

```PROMPT
unzip vm_bundle.zip into ~/ads, move google-ads.yaml next to it, chmod 600 it, pip install -r requirements.txt, and set GOOGLE_ADS_CUSTOMER_ID=<id> in ~/ads/.env. Do not print the yaml. Then run `python vm_digest.py campaigns` and show me the output.
```

![](assets/images/grokgoogleads5/live-16-grok-bot-setup-chat.webp)
*The new bot with the two files attached.*

:::watch-it The key file holds a client secret too
`google-ads.yaml` holds the OAuth client secret as well as the refresh token. Attaching it in the chat gives both to xAI and puts them on the cloud computer that all of my bots share, and the docs say not to put a credential there that another bot should not use. Create a separate OAuth client for the bot if you can. To stop the bot, remove its read-only user from your Ads account, revoke that login at [myaccount.google.com/permissions](https://myaccount.google.com/permissions) and delete the key file from the cloud computer.
:::

### Standing rules and three schedules

A routine is a task that the bot runs on a schedule. My next message gave the bot its standing rules, which include refusing any request to change the account, and its three routines. I shortened the line that describes the commands.

```PROMPT
Please save the following as your permanent instructions, then set up three routines. You are a read-only Google Ads analyst for one account. You watch spend and performance and tell me what you see. You cannot change the account and you never try. Tools: run these in ~/ads, and each prints JSON: `python vm_digest.py digest`, `python vm_digest.py guard` and `python vm_digest.py recommend` (the notes and proposals; you cannot apply them).
Rules: (1) Read only. Never edit google-ads.yaml, never print it, never ask anyone for a password or key. (2) If asked to pause, enable, or change a budget or keyword, do not attempt it. Write one clear proposal I can apply myself in my local bot: what, which campaign, why. (3) This account has no conversion tracking, so zero conversions means "not measured", not "wasted". Say that in every digest until conversion tracking exists. (4) Report only numbers the tools returned. Never invent metrics. (5) If a command fails with a permission or access message, say so once and stop. Do not retry in a loop. (6) Keep messages short: at most 10 lines and at most 3 suggested actions.
Routines: (a) Every day at 08:00: run `digest` and `guard`, then summarise spend, clicks, top keyword, junk search terms and any alerts, with up to 3 suggested actions. (b) Every 4 hours: run `guard`, and message me only if there are alerts, otherwise stay silent. (c) Every Monday at 09:00: run `digest --days 7` and `recommend`, and list search terms worth adding as negatives.
```

In that prompt, "Tools" means three commands that the bot runs in its shell. They differ from the tools in [Part 1](/posts/grokgoogleads1/), where my program sent Grok a list of its Python functions with every request. Here the bot runs commands in its shell, and it learned them from my instructions and memories. Grok Bot can also add tools through MCP ([docs](https://docs.grok.com/grok-bot/mcp)), but I did not use MCP in this post.

![](assets/images/grokgoogleads5/live-19-grok-bot-routines-created.webp)
*The bot confirmed "Created 3 routines".*

I did not say which time zone I meant by "08:00". The bot used the time zone of the app and offered to shift the times.

### Check that the bot follows its rules

I tested a normal request first.

```PROMPT
Give me today's digest.
```

The bot ran the digest and the spend guard. It reported 43 clicks and $7.12 spent over seven days, which matched what I had read through the API. Then I sent a request that the rules say to refuse.

```PROMPT
Pause Search - Game Night.
```

![](assets/images/grokgoogleads5/live-21-grok-bot-refuses-pause.webp)
*The bot refused and wrote a proposal for me to apply myself.*

It also pointed out that pausing my only active campaign would stop all spending. A model can ignore its rules, so they are not the protection. The protection is the read-only key, which the test above checked for a campaign change.

### Look at the cloud computer

To see the setup on the cloud computer, I clicked the bot's name at the top of the page, then **Bot's computer**, then **Open**.

![](assets/images/grokgoogleads5/live-24-grok-bot-computer-open.webp)
*The cloud computer, with a terminal open in `~/ads`.*

The folder holds `vm_digest.py`, which the bot runs, the files that it imports, `google-ads.yaml` and a one-line `.env` with the customer ID. Only the owner can read the key file, but all of my bots share this computer, so the read-only login is what limits the damage if another bot uses the key.

### Where the bot keeps its commands

The bot runs commands in its shell, so I looked for where it keeps them. The first place is its memories. I asked it to create a template of itself, and it said that it had seven memories ("my read-only analyst role, where the tools live and run, and the reporting rules"). **View Details** on the template card, then **Context**, lists them.

![](assets/images/grokgoogleads5/live-27-grok-bot-template-context-memories.webp)
*The memories. The second says where the commands live.*

The second place is the routine. The Instruction of the Daily Google Ads digest routine changes to `~/ads`, loads `.env` with `set -a`, runs `vm_digest.py digest` with the Python in `.venv`, and does the same with `guard`. It ends with a line that tells the bot to send the summary to me in the chat.

![](assets/images/grokgoogleads5/live-26-grok-bot-routine-instruction.webp)
*The routine's Instruction. The highlighted text is the command.*

Nothing forces the bot to use these commands. It could write its own Python and call the API with the key file, which is why the protection is the read-only key.

### Run a command by hand

The commands are ordinary shell commands. In the terminal on the cloud computer I started the environment of installed packages, loaded `.env` (no Python file reads it) and ran the command.

```bash
. .venv/bin/activate
set -a; . ./.env; set +a
python vm_digest.py campaigns
```

![](assets/images/grokgoogleads5/live-25-grok-bot-run-tool-by-hand.webp)
*The report that the bot read in its first run.*

### Update the package on the bot

After the fixes in [Part 2](/posts/grokgoogleads2/), I rebuilt the package with two new commands, `negatives` and `keywords`, which let the bot see the negative keywords that I already have. I attached it and sent this prompt:

```PROMPT
unzip vm_bundle.zip over ~/ads and keep google-ads.yaml and .env (do not print either). Run pip install -r requirements.txt. Then run python vm_digest.py guard and python vm_digest.py negatives and show me the output. Update your saved instructions: the commands are digest, guard, recommend, negatives, keywords, and search_terms. Before you propose a negative keyword, run negatives and skip words that are already there. Do not propose pausing a campaign unless guard shows a critical alert, and do not carry a pause proposal over from an earlier request.
```

![](assets/images/grokgoogleads5/live-31-grok-bot-uploads-new-package.webp)
*The bot unzipped the package over `~/ads` and ran `guard` and `negatives`.*

The `guard` result is the same as my own run on my Mac: $0.60 on 4 clicks, and a seven-day average of $1.02 with no alerts. Google counts days in the account's time zone, which is America/Chicago for this account. The first `guard` used the computer's clock, which on my Mac was several hours ahead, so the spend guard now reads the account's time zone. The bot listed both exact-match negatives, "houma city" and "tech play games", and said that it would skip them. The bot also said that the package makes no changes to the account. That is its own statement, and the real test is the read-only key.

### The daily digest in the chat

The digest arrived under "Today 7:56 AM", with no message from me before it.

![](assets/images/grokgoogleads5/live-30-grok-bot-daily-digest-in-chat.webp)
*The daily digest for 8 to 14 December.*

That digest came from the old package. Its first proposal was to pause my only active campaign, which came from my test request, and its second was to add two negatives that already existed. The screenshot of the upload shows the weekly routine being updated and not the daily one, so the digest at 7:49 AM on 16 December is the test of whether the daily routine follows the new rules.

### The four-hourly spend guard

The guard routine stays silent unless there is an alert, so a quiet chat does not tell me whether it ran. Its panel lists recent runs.

![](assets/images/grokgoogleads5/live-32-grok-bot-spend-guard-routine-runs.webp)
*Seven runs: three on 14 December and four on 15 December, about four hours apart. Each reads "found nothing to report".*

So the guard fired on schedule seven times without a message from me. Each line is a one-sentence summary with no figures. The list does not settle whether a scheduled run uses the fixed code.

## What is left

- Conversion tracking. My account has none, so the bot's advice about wasted spend is a guess.
- The 7:49 AM digest on 16 December, the first test of the new rules for the daily routine.
- A scheduled guard run that reports its figures, so I can see which package it ran.
- The Monday review, which I have not checked.
- The `recommend` command on the bot, which uses default limits ($15 of waste for a campaign) that are too high for $1 a day.

## Lessons

1. A bot's rules are manners, and the real limit belongs in the credentials. Test it with a validate-only call and an admin key as a control.
2. Say which time zone a routine uses, and check the first scheduled message.
3. Read the current Google docs before you follow any setup guide, including this one.

## Conclusion

The local agent reads my real account, and a bot on the cloud computer watches it with a login that Google refused a campaign change from. I saw one scheduled digest arrive and the four-hourly guard fire seven times. On the live account I changed the daily budget from $1.00 to $1.10 and back, and I added two exact-match negative keywords. Nothing in my setup calls the control plane, and the campaign is too small for any of this to save money. I tested one kind of change against the read-only key, never paused the real campaign, and have not run the Slack notifications for real.

## Series

- [Part 1](/posts/grokgoogleads1/): the local agent that answers questions about my account
- [Part 2](/posts/grokgoogleads2/): the control plane, with drafts and CONFIRM codes
- [Part 3](/posts/grokgoogleads3/): a record that survives restarts, alerts and Docker
- [Part 4](/posts/grokgoogleads4/): recommendations from search terms
- Part 5: a real account and a read-only bot (this post)

## The code

This is the script from the read-only login section that builds the read-only package for the bot, copied unchanged. It strips the functions that change the account (seven) from `bot/google_ads_ops.py`, fails the build if the word "mutate" or the name of a removed function appears in the package's Python files, and writes the package and its zip file. It also contains `vm_digest.py`, the script that the bot runs, as the `VM_DIGEST` text near the top. I ran it on Python 3.12 against my project folder, and it built the package. The script uses only the standard library, so the Python version does not matter to it, even though `google-ads` itself did not install on Python 3.15 when I wrote this ([Part 1](/posts/grokgoogleads1/)). After the script come `ads_readonly.py`, the one file in the package that the script generates, and the text of `README.md`.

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
# Helpers that only the write functions use are dropped too.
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
  python vm_digest.py negatives
  python vm_digest.py keywords [--limit 25]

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
    ap.add_argument("command", choices=["campaigns", "digest", "guard", "search_terms", "recommend", "negatives", "keywords"])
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
        out = compute_guard(ops.get_campaign_performance(days=1, include_today=True), ops.get_campaign_performance(days=7))
    elif a.command == "search_terms":
        out = ops.search_term_report(days=a.days, limit=a.limit)
    elif a.command == "negatives":
        out = ops.list_negative_keywords()
    elif a.command == "keywords":
        out = ops.list_keywords(limit=a.limit)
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
    pip install -r requirements.txt     # google-ads, pyyaml, and tzdata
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
    python vm_digest.py negatives       # negative keywords that are already on the account
    python vm_digest.py keywords        # keywords, with their match types

Output is JSON. A message that mentions permission or access means the key is wrong, not the code.
"""

REQUIREMENTS = "google-ads>=35.0.0\npyyaml>=6.0.0\ntzdata>=2024.1\n"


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

### `vm_bundle/ads_readonly.py`

This is the file that the script above generates from `bot/google_ads_ops.py`. I built it by running the script on my project folder, on Python 3.12 (the script uses only the standard library). It printed `no write code present`. The word "mutate" is how the Ads API writes, and `grep -ci mutate ads_readonly.py` prints `0`. The `ast` module that the script uses rewrites the code, so the quotes and spacing differ from the Part 1 listing. Some constants and an import that only the removed write functions used remain, such as `NEGATIVE_MATCH_TYPES`, `MAX_KEYWORDS_PER_CALL`, and `import re`. They are data, not calls, and the build check allows them. The script also drops the offline demo mode, which Part 1 left out of its listing too.

The copy on the cloud computer was an earlier build when I took the screenshot in "The README". It shows 8,708 bytes dated 13:25 on 14 December, against 11,622 bytes for this file. This file counts days in the account's time zone and has an `include_today` option, which the fixed guard uses ([Part 2](/posts/grokgoogleads2/)). Of the other five files, only `guard_logic.py` was the same size as the copy that was then on the cloud computer. `README.md` (1,341 bytes), `recommend.py` (7,683), `requirements.txt` (48, with `tzdata` added), and `vm_digest.py` (2,064, with the two new commands) are larger. I uploaded this package to the bot on 15 December ([Update the package on the bot](#update-the-package-on-the-bot)). I have not listed the new file sizes on the cloud computer.

```python
"""READ-ONLY Google Ads tools for the Grok Bot VM. Generated by scripts/build_vm_bundle.py.

Contains no write functions. Do not edit; rebuild instead.
"""

from __future__ import annotations
import os
import re
from datetime import date, datetime, timedelta, timezone
from typing import Any
from zoneinfo import ZoneInfo

def _live_client():
    from google.ads.googleads.client import GoogleAdsClient
    yaml_path = os.getenv('GOOGLE_ADS_YAML', './google-ads.yaml')
    return GoogleAdsClient.load_from_storage(yaml_path)

def _customer_id() -> str:
    cid = os.getenv('GOOGLE_ADS_CUSTOMER_ID', '').replace('-', '').strip()
    if not cid:
        raise ValueError('GOOGLE_ADS_CUSTOMER_ID is not set')
    return cid
_TZ_CACHE: dict[str, str] = {}

def _today_in(time_zone: str, now: datetime | None=None) -> date:
    """The calendar date right now in the given time zone."""
    return (now or datetime.now(timezone.utc)).astimezone(ZoneInfo(time_zone)).date()

def _account_today() -> date:
    """Today's date in the account's own time zone.

    Google reports every day in the account's time zone, whatever this computer's clock says.
    If the time zone cannot be read, this falls back to the computer's date.
    """
    try:
        customer_id = _customer_id()
        if customer_id not in _TZ_CACHE:
            rows = _live_client().get_service('GoogleAdsService').search(customer_id=customer_id, query='SELECT customer.time_zone FROM customer')
            for row in rows:
                _TZ_CACHE[customer_id] = row.customer.time_zone
                break
        return _today_in(_TZ_CACHE[customer_id])
    except Exception:
        return date.today()

def _ga_error(exc: Exception) -> dict[str, Any]:
    from google.ads.googleads.errors import GoogleAdsException
    if isinstance(exc, GoogleAdsException):
        messages = [err.message for err in exc.failure.errors]
        return {'ok': False, 'error': '; '.join(messages) or str(exc)}
    return {'ok': False, 'error': str(exc)}

def list_campaigns(status_filter: str | None=None) -> dict[str, Any]:
    """List campaigns for the configured customer."""
    client = _live_client()
    ga_service = client.get_service('GoogleAdsService')
    customer_id = _customer_id()
    query = '\n        SELECT\n          campaign.id,\n          campaign.name,\n          campaign.status,\n          campaign.advertising_channel_type,\n          campaign_budget.amount_micros\n        FROM campaign\n        ORDER BY campaign.name\n    '
    try:
        from google.ads.googleads.errors import GoogleAdsException
        rows = ga_service.search(customer_id=customer_id, query=query)
        campaigns = []
        for row in rows:
            status = row.campaign.status.name
            if status_filter and status.upper() != status_filter.upper():
                continue
            campaigns.append({'id': str(row.campaign.id), 'name': row.campaign.name, 'status': status, 'channel': row.campaign.advertising_channel_type.name, 'daily_budget': round(row.campaign_budget.amount_micros / 1000000, 2)})
        return {'ok': True, 'customer_id': customer_id, 'campaigns': campaigns}
    except GoogleAdsException as exc:
        return _ga_error(exc)

def get_campaign_performance(campaign_id: str | None=None, days: int=7, include_today: bool=False) -> dict[str, Any]:
    """Performance metrics for one campaign or all campaigns.

    By default the window is the last `days` full days, ending yesterday. With
    include_today=True it is today so far (`days` is ignored). Both use the account's time zone.
    """
    client = _live_client()
    ga_service = client.get_service('GoogleAdsService')
    customer_id = _customer_id()
    days = max(1, min(int(days), 90))
    if include_today:
        start = end = _account_today()
        date_filter = 'segments.date DURING TODAY'
    else:
        end = _account_today() - timedelta(days=1)
        start = end - timedelta(days=days - 1)
        date_filter = f"segments.date BETWEEN '{start.isoformat()}' AND '{end.isoformat()}'"
    where = f'AND campaign.id = {int(campaign_id)} ' if campaign_id else ''
    query = f'\n        SELECT\n          campaign.id,\n          campaign.name,\n          metrics.impressions,\n          metrics.clicks,\n          metrics.cost_micros,\n          metrics.conversions,\n          metrics.ctr,\n          metrics.average_cpc\n        FROM campaign\n        WHERE {date_filter}\n          {where}\n        ORDER BY metrics.cost_micros DESC\n    '
    try:
        from google.ads.googleads.errors import GoogleAdsException
        rows = ga_service.search(customer_id=customer_id, query=query)
        results = []
        for row in rows:
            results.append({'id': str(row.campaign.id), 'name': row.campaign.name, 'impressions': row.metrics.impressions, 'clicks': row.metrics.clicks, 'cost': round(row.metrics.cost_micros / 1000000, 2), 'conversions': row.metrics.conversions, 'ctr': round(row.metrics.ctr * 100, 2), 'avg_cpc': round(row.metrics.average_cpc / 1000000, 2)})
        return {'ok': True, 'from': start.isoformat(), 'to': end.isoformat(), 'results': results}
    except GoogleAdsException as exc:
        return _ga_error(exc)
NEGATIVE_MATCH_TYPES = ('EXACT', 'PHRASE', 'BROAD')
MAX_NEGATIVES_PER_CALL = 20
_BAD_KEYWORD_CHARS = re.compile('[!@%^()={};~`<>?\\\\|,"\\[\\]]')

def list_negative_keywords(campaign_id: str | None=None) -> dict[str, Any]:
    """List campaign-level negative keywords, for one campaign or all of them."""
    client = _live_client()
    ga_service = client.get_service('GoogleAdsService')
    customer_id = _customer_id()
    where = f'AND campaign.id = {int(campaign_id)}' if campaign_id else ''
    query = f"\n        SELECT\n          campaign.id,\n          campaign.name,\n          campaign_criterion.keyword.text,\n          campaign_criterion.keyword.match_type\n        FROM campaign_criterion\n        WHERE campaign_criterion.type = 'KEYWORD'\n          AND campaign_criterion.negative = TRUE\n          AND campaign_criterion.status != 'REMOVED'\n          {where}\n        ORDER BY campaign.name, campaign_criterion.keyword.text\n    "
    try:
        from google.ads.googleads.errors import GoogleAdsException
        rows = ga_service.search(customer_id=customer_id, query=query)
        found = [{'campaign_id': str(row.campaign.id), 'campaign': row.campaign.name, 'text': row.campaign_criterion.keyword.text.lower(), 'match_type': row.campaign_criterion.keyword.match_type.name} for row in rows]
        return {'ok': True, 'negative_keywords': found}
    except GoogleAdsException as exc:
        return _ga_error(exc)
KEYWORD_STATUSES = ('PAUSED', 'ENABLED')
MAX_KEYWORDS_PER_CALL = 10

def list_keywords(campaign_id: str | None=None, limit: int=50) -> dict[str, Any]:
    """List keywords with match type, status, and quality score when available."""
    client = _live_client()
    ga_service = client.get_service('GoogleAdsService')
    customer_id = _customer_id()
    limit = max(1, min(int(limit), 200))
    where = f'AND campaign.id = {int(campaign_id)}' if campaign_id else ''
    query = f"\n        SELECT\n          campaign.id,\n          campaign.name,\n          ad_group.id,\n          ad_group.name,\n          ad_group_criterion.keyword.text,\n          ad_group_criterion.keyword.match_type,\n          ad_group_criterion.status,\n          ad_group_criterion.quality_info.quality_score\n        FROM keyword_view\n        WHERE ad_group_criterion.status != 'REMOVED'\n          {where}\n        ORDER BY campaign.name, ad_group.name\n        LIMIT {limit}\n    "
    try:
        from google.ads.googleads.errors import GoogleAdsException
        rows = ga_service.search(customer_id=customer_id, query=query)
        keywords = []
        for row in rows:
            qs = row.ad_group_criterion.quality_info.quality_score
            keywords.append({'campaign_id': str(row.campaign.id), 'campaign': row.campaign.name, 'ad_group_id': str(row.ad_group.id), 'ad_group': row.ad_group.name, 'text': row.ad_group_criterion.keyword.text, 'match_type': row.ad_group_criterion.keyword.match_type.name, 'status': row.ad_group_criterion.status.name, 'quality_score': qs if qs else None})
        return {'ok': True, 'keywords': keywords}
    except GoogleAdsException as exc:
        return _ga_error(exc)

def keyword_performance(days: int=7, limit: int=25) -> dict[str, Any]:
    """Top keywords by cost over the last N days."""
    client = _live_client()
    ga_service = client.get_service('GoogleAdsService')
    customer_id = _customer_id()
    days = max(1, min(int(days), 90))
    limit = max(1, min(int(limit), 100))
    end = _account_today() - timedelta(days=1)
    start = end - timedelta(days=days - 1)
    query = f"\n        SELECT\n          campaign.name,\n          ad_group.name,\n          ad_group_criterion.keyword.text,\n          ad_group_criterion.keyword.match_type,\n          metrics.impressions,\n          metrics.clicks,\n          metrics.cost_micros,\n          metrics.conversions,\n          metrics.ctr\n        FROM keyword_view\n        WHERE segments.date BETWEEN '{start.isoformat()}' AND '{end.isoformat()}'\n        ORDER BY metrics.cost_micros DESC\n        LIMIT {limit}\n    "
    try:
        from google.ads.googleads.errors import GoogleAdsException
        rows = ga_service.search(customer_id=customer_id, query=query)
        results = []
        for row in rows:
            results.append({'campaign': row.campaign.name, 'ad_group': row.ad_group.name, 'keyword': row.ad_group_criterion.keyword.text, 'match_type': row.ad_group_criterion.keyword.match_type.name, 'impressions': row.metrics.impressions, 'clicks': row.metrics.clicks, 'cost': round(row.metrics.cost_micros / 1000000, 2), 'conversions': row.metrics.conversions, 'ctr': round(row.metrics.ctr * 100, 2)})
        return {'ok': True, 'from': start.isoformat(), 'to': end.isoformat(), 'results': results}
    except GoogleAdsException as exc:
        return _ga_error(exc)

def search_term_report(days: int=7, limit: int=25) -> dict[str, Any]:
    """Search terms report — queries that triggered ads."""
    client = _live_client()
    ga_service = client.get_service('GoogleAdsService')
    customer_id = _customer_id()
    days = max(1, min(int(days), 90))
    limit = max(1, min(int(limit), 100))
    end = _account_today() - timedelta(days=1)
    start = end - timedelta(days=days - 1)
    query = f"\n        SELECT\n          campaign.id,\n          campaign.name,\n          search_term_view.search_term,\n          metrics.impressions,\n          metrics.clicks,\n          metrics.cost_micros,\n          metrics.conversions,\n          metrics.ctr\n        FROM search_term_view\n        WHERE segments.date BETWEEN '{start.isoformat()}' AND '{end.isoformat()}'\n        ORDER BY metrics.cost_micros DESC\n        LIMIT {limit}\n    "
    try:
        from google.ads.googleads.errors import GoogleAdsException
        rows = ga_service.search(customer_id=customer_id, query=query)
        results = []
        for row in rows:
            results.append({'campaign_id': str(row.campaign.id), 'campaign': row.campaign.name, 'search_term': row.search_term_view.search_term, 'impressions': row.metrics.impressions, 'clicks': row.metrics.clicks, 'cost': round(row.metrics.cost_micros / 1000000, 2), 'conversions': row.metrics.conversions, 'ctr': round(row.metrics.ctr * 100, 2)})
        return {'ok': True, 'from': start.isoformat(), 'to': end.isoformat(), 'results': results}
    except GoogleAdsException as exc:
        return _ga_error(exc)
```

### `vm_bundle/README.md`

This is the `README` text from the build script, written out as the file that the bot finds in `~/ads`. It is 1,341 bytes. The copy on the cloud computer is 1,165 bytes, because the new README also names `tzdata` and lists two more commands. The README tells a person to `export` the customer ID. My setup prompt told the bot to use `.env`, and the bot's routine loads it with `set -a && . ./.env && set +a`. The new README lists six of the seven commands, and `campaigns` is not in it. The copy on the cloud computer lists four.

```markdown
# Read-only Google Ads tools for the Grok Bot's computer

These files can only READ your Google Ads account. They contain no code that changes anything.

## Install (once, on the bot's computer)

    mkdir -p ~/ads && cd ~/ads          # put these files here
    pip install -r requirements.txt     # google-ads, pyyaml, and tzdata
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
    python vm_digest.py negatives       # negative keywords that are already on the account
    python vm_digest.py keywords        # keywords, with their match types

Output is JSON. A message that mentions permission or access means the key is wrong, not the code.
```

### `scripts/check_read_only_key.py`

The script from the read-only login section that checks a key is read-only. It sends a validate-only campaign update with each key file and prints what Google said. Its decision logic is separate from the Google calls, so it has offline tests. It silences the Google Ads library's own log line, which contains your customer ID.

```python
#!/usr/bin/env python3
"""Check that a Google Ads login is read-only, without changing anything.

It sends the same validate-only campaign update with two key files: your admin key and the
read-only key. The update sets a campaign to the status that it already has. "Validate only"
means that Google checks the permission and the rules, and then stops: nothing is changed.

What you should see:
  admin key      ACCEPTED   (it is allowed to edit campaigns)
  read-only key  REFUSED    authorization_error: ACTION_NOT_PERMITTED

Run from the project folder:
  python scripts/check_read_only_key.py --read-only ~/google-ads-readonly.yaml

It prints no IDs and no key contents. The exit code is 0 only for a PASS.
"""

from __future__ import annotations

import argparse
import logging
import os
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable

# Refusals that are about permission. Other refusals (a sign-in rule such as
# TWO_STEP_VERIFICATION_NOT_ENROLLED, a bad ID, a quota) say nothing about what the key may do.
PERMISSION_CODES = {"ACTION_NOT_PERMITTED", "USER_PERMISSION_DENIED"}


@dataclass
class Outcome:
    accepted: bool
    codes: list[str] = field(default_factory=list)  # for example "authorization_error: ACTION_NOT_PERMITTED"
    message: str = ""


def outcome_from_errors(errors: list[Any]) -> Outcome:
    """Turn the errors of a refused request into an Outcome. Each error has .error_code and .message."""
    codes = [str(e.error_code).strip() for e in errors]
    messages = [str(e.message).strip() for e in errors]
    return Outcome(False, codes, "; ".join(m for m in messages if m))


def is_permission_refusal(o: Outcome) -> bool:
    return (not o.accepted) and any(c.split(":", 1)[-1].strip() in PERMISSION_CODES for c in o.codes)


def verdict(admin: Outcome, read_only: Outcome) -> tuple[bool, str]:
    """Return (passed, one line that says what the result means)."""
    if not admin.accepted:
        return False, (
            "INCONCLUSIVE: the admin key was refused, so this test cannot tell the two keys apart. "
            f"Fix that first ({'; '.join(admin.codes) or 'no error code'})."
        )
    if read_only.accepted:
        return False, "FAIL: the read-only key was ACCEPTED. That key can change campaigns. Do not give it to a bot."
    if is_permission_refusal(read_only):
        return True, "PASS: the admin key was accepted and the read-only key was refused for permission."
    return False, (
        "INCONCLUSIVE: the read-only key was refused, but not for permission "
        f"({'; '.join(read_only.codes) or 'no error code'}). That tells you nothing about what it may do. "
        "Fix the cause (for example, turn on 2-Step Verification for that login) and run this again."
    )


def _validate_only_update(client: Any, customer_id: str, campaign_id: str, status: str) -> Outcome:
    from google.ads.googleads.errors import GoogleAdsException
    from google.protobuf import field_mask_pb2

    service = client.get_service("CampaignService")
    op = client.get_type("CampaignOperation")
    campaign = op.update
    campaign.resource_name = service.campaign_path(customer_id, int(campaign_id))
    campaign.status = getattr(client.enums.CampaignStatusEnum, status)  # the status it already has
    op.update_mask.CopyFrom(field_mask_pb2.FieldMask(paths=["status"]))

    request = client.get_type("MutateCampaignsRequest")
    request.customer_id = customer_id
    request.operations.append(op)
    request.validate_only = True
    if request.validate_only is not True:  # never send this as a real change
        raise RuntimeError("validate_only is not set")
    try:
        service.mutate_campaigns(request=request)
        return Outcome(True)
    except GoogleAdsException as exc:
        return outcome_from_errors(list(exc.failure.errors))


def _pick_campaign(client: Any, customer_id: str, campaign_id: str | None) -> tuple[str, str, str]:
    """Return (campaign id, name, status), using a read. Any key may read."""
    where = f"campaign.id = {int(campaign_id)}" if campaign_id else "campaign.status IN ('ENABLED', 'PAUSED')"
    query = f"SELECT campaign.id, campaign.name, campaign.status FROM campaign WHERE {where} ORDER BY campaign.id LIMIT 1"
    rows = list(client.get_service("GoogleAdsService").search(customer_id=customer_id, query=query))
    if not rows:
        raise SystemExit("No matching campaign found. Pass --campaign-id, or create a campaign first.")
    c = rows[0].campaign
    return str(c.id), c.name, c.status.name


def run(
    admin_yaml: str,
    read_only_yaml: str,
    customer_id: str,
    campaign_id: str | None,
    check: Callable[..., Outcome] = _validate_only_update,
) -> int:
    from google.ads.googleads.client import GoogleAdsClient

    admin_client = GoogleAdsClient.load_from_storage(admin_yaml)
    ro_client = GoogleAdsClient.load_from_storage(read_only_yaml)
    cid, name, status = _pick_campaign(admin_client, customer_id, campaign_id)
    if status not in {"ENABLED", "PAUSED"}:
        raise SystemExit(f"The campaign is {status}. Pick an ENABLED or PAUSED campaign with --campaign-id.")
    print(f'Campaign "{name}" is {status}. The test sets it to {status}, with validate_only on.\n')

    admin = check(admin_client, customer_id, cid, status)
    ro = check(ro_client, customer_id, cid, status)
    for label, path, o in (("Admin key", admin_yaml, admin), ("Read-only key", read_only_yaml, ro)):
        result = "ACCEPTED" if o.accepted else "REFUSED  " + "; ".join(o.codes)
        print(f"{label:<14}{Path(path).name:<26}{result}")
        if o.message:
            print(f'{"":<40}"{o.message}"')
    passed, line = verdict(admin, ro)
    print("\n" + line)
    return 0 if passed else 1


def main(argv: list[str] | None = None) -> int:
    # The Google Ads library logs each refused request, with your customer ID in the line.
    logging.getLogger("google.ads.googleads.client").setLevel(logging.CRITICAL)
    try:
        from dotenv import load_dotenv

        load_dotenv()
    except ImportError:
        pass
    ap = argparse.ArgumentParser(description="Check that a Google Ads key is read-only (validate-only, nothing changes).")
    ap.add_argument("--admin", default=os.getenv("GOOGLE_ADS_YAML", "./google-ads.yaml"), help="your admin key file")
    ap.add_argument("--read-only", required=True, help="the key file that you plan to give the bot")
    ap.add_argument("--customer-id", default=os.getenv("GOOGLE_ADS_CUSTOMER_ID", ""), help="10-digit ID, no dashes")
    ap.add_argument("--campaign-id", default=None, help="a campaign to test with (default: the first enabled or paused one)")
    a = ap.parse_args(argv)
    cid = a.customer_id.replace("-", "").strip()
    if not cid:
        ap.error("set GOOGLE_ADS_CUSTOMER_ID in .env, or pass --customer-id")
    return run(str(Path(a.admin).expanduser()), str(Path(a.read_only).expanduser()), cid, a.campaign_id)


if __name__ == "__main__":
    sys.exit(main())
```
