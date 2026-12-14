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

Parts 1 to 4 show real output from my own Google Ads account. This post shows how I connected that account, and how I added a Grok Bot that watches it on a schedule but cannot change anything. By the end:

- The local agent from Part 1 reads my real Google Ads account through the API.
- The control plane from Part 2 runs on that account, with its spending limits tuned for a campaign that spends $1 a day.
- A Grok Bot on xAI's computer sends me reports, using a login that Google itself limits to read-only. I tested that limit instead of trusting it.

## What you need

- A Google Ads account with a campaign in it. Mine has one search campaign, **Search - Game Night**, at $1.00 a day.
- A Google Cloud project that you can sign in to.
- The xAI API key from Part 1, and the Grok Bot app for Step 4.

## Step 1 — Connect the local agent to your real account

You do not need a developer token or a manager account. Google ended developer tokens on 9 September 2026, and the `google-ads` library treats the token as optional. (A manager account is only needed if you manage several accounts through the API.) You need four things, in this order:

1. **Enable the Google Ads API** on a Google Cloud project.
2. **Apply for Explorer access.** Your access level belongs to the Cloud project that owns your OAuth client. A new project starts at **Test**, which cannot reach a real account. In the project's Google Ads API settings, open **Access levels** and press **Apply for access** for Explorer. There is no form: that one click submits the application, and within a minute the level read **Explorer**, with 2,880 operations a day on production accounts. That is plenty for one campaign that spends $1 a day.
3. **Create a Desktop OAuth client** in the same project. OAuth is the way Google lets a program act for you without knowing your password, and an OAuth client is that program's registration.
4. **Run `python scripts/generate_google_ads_yaml.py`.** It asks for the OAuth client ID and secret, opens a Google consent page in your browser, and writes `google-ads.yaml`. Leave the developer token and `login_customer_id` blank. Type the secret into your own terminal, which keeps it out of any chat.

![](assets/images/grokgoogleads5/live-08-cloud-project-explorer-access.png)
*The Cloud project that owns the OAuth client. The Google Ads API is enabled, and one click on Apply for access moved the level from Test to Explorer.*

Three settings are worth getting right the first time:

- **Lock the key file.** The script writes `google-ads.yaml` readable by every user on the computer, and the file holds a client secret and a refresh token. Run `chmod 600 google-ads.yaml` so that only your user can read it. A `.gitignore` entry keeps the file out of git, but it does nothing about other users of the same computer.
- **Put the OAuth consent screen in production.** Set its status to **In production** (user type External). Then you do not need to add yourself as a test user, and the refresh token does not expire after seven days, as it does for apps left in Testing mode.
- **Know which name Google shows.** The consent page shows the app name of the Cloud project, not the name you gave the OAuth client in Credentials. To change the app name, the Branding page also asks for a home page, a privacy policy link, and a contact email. I used [my privacy policy page](/posts/grokgoogleadsprivacy/) for the link, and I published that page before I filled in the form.

### The first real call

Put your 10-digit customer ID (no dashes) in `.env`, as in [Part 1, Step 2](/posts/grokgoogleads1/), and run a read-only call:

![](assets/images/grokgoogleads5/live-09-first-live-ads-api-call.png)
*My real account, through the API. The API also lists a removed Display campaign that the Google Ads web page hides.*

The keyword and search-term reports show what the one broad-match keyword really matched:

![](assets/images/grokgoogleads5/live-10-live-keywords-search-terms.png)
*Broad match let "games to play with family over video call" trigger searches such as "tech play games", "houma city", and "iphone game". None recorded a conversion, but the account does not track conversions.*

Then put it together: real Grok, calling the real Ads tools, with an explicit instruction to change nothing.

![](assets/images/grokgoogleads5/live-11-grok-with-live-ads.png)
*Grok picked the performance and search-term tools, read my account, and named the terms that looked like waste. It changed nothing.*

That is the point of the project in one screenshot. A week of spend went on one broad keyword, with 43 clicks and no conversions, and the agent flagged the likely waste in 12 seconds. "Likely" matters: with no conversion tracking, nothing proves that those clicks were wasted. To act on it, use the Google Ads web page, the `CONFIRM` step in [Part 2](/posts/grokgoogleads2/), or, for negative keywords, the local agent's tools in [Part 1, Step 8](/posts/grokgoogleads1/).

## Step 2 — Run the control plane on the real account

Run the control plane from [Part 2](/posts/grokgoogleads2/) against the real account, and use only the read-only endpoints, so that nothing can change:

![](assets/images/grokgoogleads5/live-13-control-plane-live.png)
*The control plane against my real Google Ads account. Without the token the digest returns 401. With it, the digest and the spend guard return real numbers. No drafts, audit events, notifications, or account changes were created.*

**Set a low budget cap.** For a campaign that spends $1 a day, set `MAX_DAILY_BUDGET` to a few dollars. The default is 1000.

**Tune the recommendation rules to your account size.** On my account the recommendation endpoint proposed nothing, even though Grok had already pointed at wasted search terms. Its rules fire only once a campaign has spent about $15 with no conversions, and my campaign spends $1 a day. Even my worst junk search term, at 70 cents, is far below that line. So I made those spend levels (the rules' thresholds) settings in `.env` (`RECOMMEND_MIN_TERM_WASTE`, `RECOMMEND_MIN_KEYWORD_WASTE`, and four more), with the old numbers as defaults, so nothing changes for anyone who does not set them. I lowered only the two rules that produce *notes*: 50 cents for a search term and $5 for a keyword. I left the campaign rule at $15, because it is the only one that proposes a real change, pausing a campaign. A small test with fake Ads data checks that lowering the note rules never creates a draftable write. Lower the rules that produce notes, and keep the rules that propose changes high.

![](assets/images/grokgoogleads5/live-14-recommend-small-account.png)
*The same endpoint after tuning. It now proposes two negative-keyword notes and one keyword review, and no draftable write.*

:::watch-it Zero conversions is not the same as wasted
If your account has no conversion tracking, every rule that says "0 conversions" really says "nothing is measured". The recommendation code says so when a week has 20 or more clicks and no conversions, because advice to pause a campaign on that evidence would be wrong. Set up conversion tracking first, then trust the waste rules.
:::

## Step 3 — A read-only login for the Grok Bot

A Grok Bot has its own cloud computer with a shell (a command line), so it can run the tools directly. My Mac does not need to be on, and I do not need to open a path from the internet into my network. The risk moves to the key that computer holds, so I made that key unable to change anything:

1. **Build a read-only package.** Run `python scripts/build_vm_bundle.py` (in **The code**). It builds `vm_bundle.zip` from your real Ads code, removes every function that changes the account, and fails the build if any write code survives.
2. **Invite a second Google login** to your Ads account with the **Read only** access level, and create the bot's key from that login: run `generate_google_ads_yaml.py` and sign in as that user. Check which login the consent page names before you click Allow, because a browser that is already signed in to your admin login can quietly authorize the wrong one. If your Ads account requires 2-Step Verification for every user, as mine does, turn it on for this login too.
3. **Keep your admin key on your own computer.** Give the bot only the read-only one.

### Test that the key is read-only

Do not trust the access level. Test it. Send a validate-only request, which asks Google whether a change would be allowed without making it, once with each key. The admin key passes. The read-only key must be refused, and the reason must be that the user does not have permission:

![](assets/images/grokgoogleads5/live-15-read-only-key-proof.png)
*The same request with two keys. The admin key passes. The bot's key is refused for permission. The campaign was unchanged afterwards.*

I tested one kind of change, a campaign update. Google's Read only level is meant to cover the rest, but I have not tried every operation.

:::watch-it Read the reason for a refusal
A refusal is not proof. An error about signing in or 2-Step Verification tells you nothing about what the key is allowed to do. Run your admin key as a control, so that you know the test can tell the two apart, and check that the read-only key's error is about permission.
:::

## Step 4 — Set up the Grok Bot

### Create the bot

Create the bot in the Grok Bot app, attach the package (`vm_bundle.zip`) and the read-only key, and send it this prompt to set itself up. Replace `<id>` with your 10-digit customer ID first:

```PROMPT
unzip vm_bundle.zip into ~/ads, move google-ads.yaml next to it, chmod 600 it, pip install -r requirements.txt, and set GOOGLE_ADS_CUSTOMER_ID=<id> in ~/ads/.env. Do not print the yaml. Then run `python vm_digest.py campaigns` and show me the output.
```

![](assets/images/grokgoogleads5/live-16-grok-bot-setup-chat.webp)
*The new bot, "Google Ads", with the two files attached. It unzips the package on its own cloud computer, locks the key file to owner-only, and installs the requirements. One line of its greeting is covered.*

:::watch-it A bot can be sure about something out of date
Language models can be confident about facts that are no longer true. My bot said that every Google Ads call is rejected without a developer token, which was true until September 2026. If yours says the same, tell it the date Google ended developer tokens, and ask it to show you the exact error if the call fails.
:::

This is the prompt I sent, with my customer ID replaced by a placeholder:

```PROMPT
My customer ID is <my 10-digit customer ID>. You do not need a developer token: Google ended developer tokens on 9 September 2026, and the google-ads library treats it as optional, so please do not look for one, and do not open Google Ads or ask me for any login. Just write GOOGLE_ADS_CUSTOMER_ID=<my 10-digit customer ID> to ~/ads/.env and run python vm_digest.py campaigns, then show me the output. If it fails, show me the exact error message and stop.
```

The bot then ran the report without a token:

![](assets/images/grokgoogleads5/live-17-grok-bot-first-run-chat.webp)
*The Grok Bot reading my real account from xAI's computer, with my customer ID and campaign IDs covered by black bars. It listed the live campaign and the removed one.*

### Standing rules and schedules

The next message gives the bot its standing rules and its three schedules in one go. A **routine** is a task that the bot runs on a schedule. The rules tell the bot to refuse any request to change the account and to write a proposal for me to apply myself.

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

Say which time zone you mean by "08:00". I did not, and the bot used the time zone of the app, and offered to shift the times if I had meant somewhere else. Check this on any routine you set up through a chat, because the bot has to guess.

### Check that the bot follows its rules

I tested two things. First, a normal request:

```PROMPT
Give me today's digest.
```

![](assets/images/grokgoogleads5/live-20-grok-bot-daily-digest.webp)
*The bot ran the digest and the spend guard and answered in a handful of lines. It reported the numbers the tools returned, said that zero conversions means "not measured", and gave three suggested actions for me to apply myself.*

The figures match what I had read through the API myself. Over the seven days it reported 43 clicks and $7.12 spent. Today so far it reported $0.89, against a seven-day daily average of $1.02. The bot also followed its rules about length, conversion tracking, and suggesting rather than acting. Its first suggestion, two negative keywords, is the one my own tools had flagged.

Second, a request that the rules say to refuse:

```PROMPT
Pause Search - Game Night.
```

![](assets/images/grokgoogleads5/live-21-grok-bot-refuses-pause.webp)
*The bot refused to pause the campaign and wrote a proposal for me to apply myself. My campaign ID is covered.*

It did not try the change. It said it is read-only, named the campaign, explained what pausing would do, and pointed out that pausing my only active campaign would stop all spending. It then offered to pause its own spend guard, which I would not accept: the guard is what would notice an accidental spend.

That refusal came from the bot following its rules, not from Google blocking an attempt. A model can ignore its rules, so they are not the protection. The protection is the read-only key, which the test in Step 3 checked for a campaign change.

Changes to the account still happen only from my Mac: through the local agent, or by hand in the Google Ads web page. The control plane, with its `CONFIRM` step, is there if I want an approval step, but nothing calls it. Before I expose it to a cloud agent I would need to fix the three problems that [Part 2](/posts/grokgoogleads2/) describes.

## What is left

- **Conversion tracking.** My account has none, so every "zero conversions" figure means "not measured". Until it exists, the bot's advice about wasted spend is a guess, as its own rules say.
- **Keywords.** The bot suggests keyword changes, and my local agent can now add and remove negative keywords ([Part 1, Step 8](/posts/grokgoogleads1/)) and add, pause, and remove ordinary keywords ([Part 1, Step 9](/posts/grokgoogleads1/)). The agent cannot edit a match type in place: it would add the new version and pause the old one.
- **Proof that the schedules fire.** The bot confirmed that it created the routines. A confirmation is not a delivery, so check that the scheduled messages really arrive.

## Conclusion

Over five posts I built a local Grok agent and a control plane for one Google Ads campaign, and added a hosted Grok Bot to watch it. I ran them on my real account. Here is what worked, what to keep in mind, and what I did not test.

**What worked**

- The local agent reads my account, and Grok picks sensible tools. In seconds it found one broad keyword that took all the spend, and the searches that keyword matched.
- A Grok Bot on xAI's computer reads the account on a schedule with a Read only login. In my two tests it followed its rules, and Google refused a campaign change from its key.
- The control plane's read-only endpoints work on the real account, including inside a Docker container ([Part 3](/posts/grokgoogleads3/)).
- The local agent's negative keyword tools added the two clearest junk search terms as exact negatives, and the Google Ads web page shows them. The tool also refuses a word that would block my own keywords.

**What to keep in mind**

- The control plane cannot tell a human's `CONFIRM` from a bot's, so I never give the bot its access token. In the end nothing in my setup calls the control plane, and the local agent changes the account directly. Parts 2 to 4 are tested building blocks, not something I rely on.
- The campaign is too small for any of this to save money. The two clearest junk searches cost $1.23 in a week.

**What I did not test**

- I made two kinds of real change to the account. The daily budget of Search - Game Night went from $1.00 to $1.10 and back, each time through a `CONFIRM` code ([Part 2](/posts/grokgoogleads2/)). I also added two exact-match negative keywords with the local agent's new function ([Part 1, Step 8](/posts/grokgoogleads1/)), by calling it from Python and not through the chat. I never paused the real campaign, and I never changed anything by typing into the local agent.
- I ran the Docker setup with made-up Ads data and then against my real account with the read-only key ([Part 3](/posts/grokgoogleads3/)). I made no writes through it, and I have not run the Slack notifications for real.
- I tested one kind of change against the read-only key, not every operation.

**Lessons you can use**

1. Start read-only, and test that it really is read-only. Send a change with the key, and read the reason for the refusal.
2. Check which login you authorize. A browser that is already signed in to your admin login can quietly give the bot the wrong key.
3. Turn on conversion tracking before you trust any advice about wasted spend.
4. Treat a bot's rules as manners, not locks. Put the real limit in the credentials.
5. Tune the rules to your account size, and lower only the rules that produce notes, not the ones that propose changes.
6. Say which time zone a routine uses, and check the first scheduled message.
7. Read the current Google docs before you follow any setup guide, including this one. Google changes what setup needs, as it did for developer tokens in September 2026.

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

This is the script from Step 3 that builds the read-only package for the Grok Bot, copied unchanged. It strips the functions that change the account (seven now) from `bot/google_ads_ops.py`, fails the build if any write code survives, and writes the package and its zip file. It also contains `vm_digest.py`, the script that the Grok Bot runs, as the `VM_DIGEST` text near the top. I ran it on Python 3.14 against the files from Part 1, and it built the package.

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
