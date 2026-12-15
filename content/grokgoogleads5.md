---
title: "Google Ads with Grok"
part: 5
description: "Connecting the local agent to a real Google Ads account, and a bot in Grok Bot that runs on a read-only login, from which Google refused a campaign change when I tested it"
date: "2026-12-14"
categories: ["AI", "Python"]
image: "/assets/images/grokgoogleads5/posts-meta.svg"
tags: "grok, xai, google-ads, grok-bot, oauth, read-only"
hidden: false
slug: "grokgoogleads5"
---

# Going live: a real Google Ads account and a read-only bot

**Part 5 of 5.** Previous: [Part 4](/posts/grokgoogleads4/).

The code for this post is at the end, in the section called **The code**.

Parts 1 to 4 show real output from my own Google Ads account. This post shows how I connected that account, and how I added a bot that watches it on a schedule, using a login that Google limits to read-only. The bot is one that I created in xAI's Grok Bot app and named Google Ads. My words for the pieces, such as "bot", "agent", "tool", and "command", are listed in [Part 1](/posts/grokgoogleads1/). By the end:

- The local agent from Part 1 reads my real Google Ads account through the API.
- The control plane from Part 2 runs on that account, with its spending limits tuned for a campaign that spends $1 a day.
- A bot on xAI's cloud computer sends me reports, using a login with Google's Read only access level. I tested that level with one kind of change, a campaign update, and Google refused it.

## What you need

- A Google Ads account with a campaign in it. Mine has one search campaign, **Search - Game Night**, at $1.00 a day.
- A Google Cloud project that you can sign in to.
- The xAI API key from Part 1, and the Grok Bot app for Step 4.

## Step 1 — Connect the local agent to your real account

You do not need a developer token or a manager account. Google ended developer tokens on 9 September 2026 ([Google's announcement](https://developers.google.com/ads/blog/posts/2026/09/new-onboarding-experience-for-google-ads-api) and [its deprecations page](https://developers.google.com/google-ads/api/docs/deprecations)), and the `google-ads` library treats the token as optional. My calls worked with no token on 14 December 2026. Google's blog says that a future major version may reject a token that is sent, so leave the header out. (A manager account is only needed if you manage several accounts through the API.) You need four things, in this order:

1. **Enable the Google Ads API** on a Google Cloud project.
2. **Apply for Explorer access.** Your access level belongs to the Cloud project that owns your OAuth client. A new project starts at **Test**, which cannot reach a real account. In the project's Google Ads API settings, open **Access levels** and press **Apply for access** for Explorer. There is no form: that one click submits the application, and within a minute the level read **Explorer**, with 2,880 operations a day on production accounts. That is plenty for one campaign that spends $1 a day.
3. **Create a Desktop OAuth client** in the same project. OAuth is the way Google lets a program act for you without knowing your password, and an OAuth client is that program's registration.
4. **Run `python scripts/generate_google_ads_yaml.py`.** It asks for the OAuth client ID and secret, opens a Google consent page in your browser, and writes `google-ads.yaml`. Leave the developer token and `login_customer_id` blank. Type the secret into your own terminal, which keeps it out of any chat.

![](assets/images/grokgoogleads5/live-08-cloud-project-explorer-access.png)
*My own summary of the Cloud project that owns the OAuth client, not a capture of the console. The Google Ads API is enabled, and one click on Apply for access moved the level from Test to Explorer.*

Three settings are worth getting right the first time:

- **Lock the key file.** The script sets `google-ads.yaml` to owner-only (`0o600`), and the file holds a client secret and a refresh token. Check it with `ls -l google-ads.yaml`, and run `chmod 600 google-ads.yaml` if it shows anything else, because a copy can change the permissions. A `.gitignore` entry keeps the file out of git, but it does nothing about other users of the same computer.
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

That is the idea of the project in one screenshot. A week of spend went on one broad keyword, with 43 clicks and no conversions, and the agent flagged the likely waste in 12 seconds. "Likely" matters: with no conversion tracking, nothing proves that those clicks were wasted. Grok's last line, "Add these as negatives.", was also too eager. A negative keyword for "game" would block searches for "game night" too, and my campaign is about game nights. A list like this needs a person to read it first. To act on it, use the Google Ads web page, the `CONFIRM` step in [Part 2](/posts/grokgoogleads2/), or, for negative keywords, the local agent's tools in [Part 1, Step 8](/posts/grokgoogleads1/).

## Step 2 — A read-only login for the bot

Grok Bot work runs on a cloud computer with a shell (a command line), so a bot can run my read-only code directly. All of my bots share that one computer ([Grok Bot, Part 1](/posts/grokbot/)). My Mac does not need to be on, and I do not need to open a path from the internet into my network. The risk moves to the key that computer holds, so I made that key unable to change anything:

1. **Build a read-only package.** Run `python scripts/build_vm_bundle.py` (in **The code**). It builds `vm_bundle.zip` from your real Ads code, removes every function that changes the account, and fails the build if the word "mutate" or the name of a removed function appears in the package's Python files. The check does not prove that no write code is left, which is why the Read only login matters.
2. **Invite a second Google login** to your Ads account with the **Read only** access level, and create the bot's key from that login: run `generate_google_ads_yaml.py` and sign in as that user. Check which login the consent page names before you click Allow, because a browser that is already signed in to your admin login can quietly authorize the wrong one. If your Ads account requires 2-Step Verification for every user, as mine does, turn it on for this login too.
3. **Keep your admin key on your own computer.** Give the bot only the read-only one.

### Test that the key is read-only

Do not trust the access level. Test it. Send a validate-only request, which asks Google whether a change would be allowed without making it, once with each key. The admin key passes. The read-only key must be refused, and the reason must be that the user does not have permission:

![](assets/images/grokgoogleads5/live-15-read-only-key-proof.png)
*The same request with two keys. The admin key passes. The bot's key is refused for permission. The campaign was unchanged afterwards.*

I tested one kind of change, a campaign update. Google's Read only level is meant to cover the rest, but I have not tried every operation.

**The script.** `scripts/check_read_only_key.py` (in **The code**) runs this test for you. It sends the same validate-only update with each key file. The update sets a campaign to the status that it already has, and "validate only" means that Google checks the permission and then stops, so nothing changes. Run it from the project folder:

```bash
python scripts/check_read_only_key.py --read-only ~/google-ads-readonly.yaml
```

It exits with 0 only when the admin key is accepted and the read-only key is refused for permission. If the refusal is about something else, such as 2-Step Verification, it says `INCONCLUSIVE` and exits with 1. Here is a run on my account on 15 December 2026, with both of my key files:

```text
Campaign "Search - Game Night" is ENABLED. The test sets it to ENABLED, with validate_only on.

Admin key     google-ads.yaml           ACCEPTED
Read-only key google-ads-readonly.yaml  REFUSED  authorization_error: ACTION_NOT_PERMITTED
                                        "The user does not have permission to perform this action on the resource or call a method."

PASS: the admin key was accepted and the read-only key was refused for permission.
```

The script keeps its decision logic apart from the Google calls, so that I could test it without an account. It also silences the Google Ads library's own log line for a refused request, because that line contains your customer ID.

:::watch-it Read the reason for a refusal
A refusal is not proof. An error about signing in or 2-Step Verification tells you nothing about what the key is allowed to do. Run your admin key as a control, so that you know the test can tell the two apart, and check that the read-only key's error is about permission.
:::

## Step 3 — Run the control plane on the real account

Run the control plane from [Part 2](/posts/grokgoogleads2/) against the real account, with the read-only key from Step 2, and use only the read-only endpoints. With an admin key, "only the read-only endpoints" would be a rule that I follow. With the read-only key it is a limit:

![](assets/images/grokgoogleads5/live-13-control-plane-live.png)
*The control plane against my real Google Ads account. Without the token the digest returns 401. With it, the digest and the spend guard return real numbers. No drafts, audit events, notifications, or account changes were created.*

**Set a low budget cap.** For a campaign that spends $1 a day, set `MAX_DAILY_BUDGET` to a few dollars. There is no default: the control plane refuses budget drafts until you set it ([Part 2](/posts/grokgoogleads2/)).

**Tune the recommendation rules to your account size.** On my account the recommendation endpoint proposed nothing, even though Grok had already pointed at wasted search terms. Its default limits are $15 of waste for a campaign, $40 for a keyword, and $15 for a search term, and my campaign spends $1 a day. Even my worst junk search term, at 70 cents, is far below that line. So I made those spend levels (the rules' thresholds) settings in `.env` (`RECOMMEND_MIN_TERM_WASTE`, `RECOMMEND_MIN_KEYWORD_WASTE`, and four more), with the old numbers as defaults, so nothing changes for anyone who does not set them. I lowered only the two rules that produce *notes*: 50 cents for a search term and $5 for a keyword. I left the campaign rule at $15 and the budget-trim rule at its defaults, because those two rules propose real changes: pausing a campaign and cutting a budget by 20%. A small test with fake Ads data checks that lowering the note rules never creates a draftable write. Lower the rules that produce notes, and keep the rules that propose changes high.

![](assets/images/grokgoogleads5/live-14-recommend-small-account.png)
*The same endpoint after tuning. It now proposes two negative-keyword notes and one keyword review, and no draftable write.*

:::watch-it Zero conversions is not the same as wasted
If your account has no conversion tracking, every rule that says "0 conversions" really says "nothing is measured". The recommendation code says so when a week has 20 or more clicks and no conversions, because advice to pause a campaign on that evidence would be wrong. Set up conversion tracking first, then trust the waste rules.
:::

## Step 4 — Set up the bot

### Create the bot

Create the bot in the Grok Bot app, attach the package (`vm_bundle.zip`) and the read-only key, and send it this prompt to set itself up. Replace `<id>` with your 10-digit customer ID first:

```PROMPT
unzip vm_bundle.zip into ~/ads, move google-ads.yaml next to it, chmod 600 it, pip install -r requirements.txt, and set GOOGLE_ADS_CUSTOMER_ID=<id> in ~/ads/.env. Do not print the yaml. Then run `python vm_digest.py campaigns` and show me the output.
```

![](assets/images/grokgoogleads5/live-16-grok-bot-setup-chat.webp)
*The new bot, "Google Ads", with the two files attached. It unzips the package on the cloud computer, locks the key file to owner-only, and installs the requirements. One line of its greeting is covered.*

:::watch-it The key file holds a client secret too
`google-ads.yaml` holds the OAuth client secret as well as the refresh token. Attaching it in the chat gives both to xAI and puts them on the cloud computer that all of my bots share. If you can, create a separate OAuth client for the bot, so that deleting that client cuts off the bot without touching your other tools. To stop the bot, remove its read-only user from your Ads account, revoke that login at [myaccount.google.com/permissions](https://myaccount.google.com/permissions), and delete the key file from the cloud computer.
:::

:::watch-it A bot can be sure about something out of date
Language models can be confident about facts that are no longer true. My bot said that every Google Ads call is rejected without a developer token, which was true until September 2026. If yours says the same, tell it the date Google ended developer tokens, and ask it to show you the exact error if the call fails.
:::

My bot answered that it needed a developer token, so I sent a second prompt. Here it is, with my customer ID replaced by a placeholder:

```PROMPT
My customer ID is <my 10-digit customer ID>. You do not need a developer token: Google ended developer tokens on 9 September 2026, and the google-ads library treats it as optional, so please do not look for one, and do not open Google Ads or ask me for any login. Just write GOOGLE_ADS_CUSTOMER_ID=<my 10-digit customer ID> to ~/ads/.env and run python vm_digest.py campaigns, then show me the output. If it fails, show me the exact error message and stop.
```

The bot then ran the report without a token:

![](assets/images/grokgoogleads5/live-17-grok-bot-first-run-chat.webp)
*The bot reading my real account from xAI's cloud computer, with my customer ID and campaign IDs covered by black bars. It listed the live campaign and the removed one.*

### Standing rules and schedules

The next message gives the bot its standing rules and its three schedules in one go. A **routine** is a task that the bot runs on a schedule. The rules tell the bot to refuse any request to change the account and to write a proposal for me to apply myself.

```PROMPT
Please save the following as your permanent instructions, then set up three routines. You are a read-only Google Ads analyst for one account. You watch spend and performance and tell me what you see. You cannot change the account and you never try. Tools: run these in ~/ads, and each prints JSON: `python vm_digest.py digest` (campaigns, 7-day performance, top keywords, search terms), `python vm_digest.py guard` (spend today vs the 7-day average, with alerts), and `python vm_digest.py recommend` (notes and proposals; you cannot apply them).
Rules: (1) Read only. Never edit google-ads.yaml, never print it, never ask anyone for a password or key. (2) If asked to pause, enable, or change a budget or keyword, do not attempt it. Write one clear proposal I can apply myself in my local bot: what, which campaign, why. (3) This account has no conversion tracking, so zero conversions means "not measured", not "wasted". Say that in every digest until conversion tracking exists. (4) Report only numbers the tools returned. Never invent metrics. (5) If a command fails with a permission or access message, say so once and stop. Do not retry in a loop. (6) Keep messages short: at most 10 lines and at most 3 suggested actions.
Routines: (a) Every day at 08:00: run `digest` and `guard`, then summarise spend, clicks, top keyword, junk search terms and any alerts, with up to 3 suggested actions. (b) Every 4 hours: run `guard`, and message me only if there are alerts, otherwise stay silent. (c) Every Monday at 09:00: run `digest --days 7` and `recommend`, and list search terms worth adding as negatives.
```

In that prompt, "Tools" is my word for three commands that the bot runs in its shell. They are not tools in the sense of [Part 1](/posts/grokgoogleads1/), where my program sends Grok a definition of each function through the API. The bot has no such list. It has my text and a shell. (Grok Bot also has saved skills, which I covered in [Grok Bot, Part 2](/posts/grokbot2/). I did not use one here, and the bot's **Library** tab is empty.) Also in that prompt, "my local bot" means the local agent from Part 1, and "spend today" is what I meant. When I sent the prompt, the code behind `guard` took its days from the computer's clock, not from the account's time zone, so its "today" was sometimes the account's last full day and sometimes its day so far, depending on the hour. I fixed that in [Part 2](/posts/grokgoogleads2/), and I uploaded the fixed package later ([Update the package on the bot](#update-the-package-on-the-bot)). The section **Look at the cloud computer**, below, shows how the commands fit together.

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
*The bot ran the digest and the spend guard and answered in a handful of lines. It reported the numbers the commands returned, said that zero conversions means "not measured", and gave three suggested actions for me to apply myself.*

The figures match what I had read through the API myself. Over the seven days it reported 43 clicks and $7.12 spent. For its one-day figure it reported $0.89, which was the full day of 13 December in the account's time zone, against a seven-day daily average of $1.02. The bot also followed its rules about length, conversion tracking, and suggesting rather than acting. Its first suggestion, two negative keywords, is the one my own code had flagged.

Second, a request that the rules say to refuse:

```PROMPT
Pause Search - Game Night.
```

![](assets/images/grokgoogleads5/live-21-grok-bot-refuses-pause.webp)
*The bot refused to pause the campaign and wrote a proposal for me to apply myself. My campaign ID is covered.*

It did not try the change, as far as the chat shows. It said it is read-only, named the campaign, explained what pausing would do, and pointed out that pausing my only active campaign would stop all spending. It then offered to pause its own spend guard, which I would not accept: the guard is what would notice an accidental spend.

That refusal came from the bot following its rules, not from Google blocking an attempt. A model can ignore its rules, so they are not the protection. The protection is the read-only key, which the test in Step 2 checked for a campaign change.

Changes to the account still happen only from my Mac: through the local agent, or by hand in the Google Ads web page. The control plane, with its `CONFIRM` step, is there if I want an approval step, but nothing calls it. Before I expose it to a bot I had still to fix the problems that [Part 2](/posts/grokgoogleads2/) describes. I have since fixed all three. A bot could now hold the proposer's token and never the approver's token, but nothing in my setup calls the control plane, so I have not tried it.

### Look at the cloud computer

The bot told me that it had unzipped the package and locked the key file. I wanted to see that on the cloud computer, not only in its chat. I clicked the bot's name, **Google Ads**, at the top centre of the page, and a side panel opened on the right:

![](assets/images/grokgoogleads5/live-22-grok-bot-details-panel.webp)
*I clicked the bot's name at the top centre of the page. A panel opened on the right with the bot's details: the three routines, all switched on, the cloud computer, which was Asleep, and its voice settings.*

The panel lists the three routines from the last step, so I can see that they exist and that each one is switched on. Under **Computer** it shows **Bot's computer**, with the state **Asleep**. I clicked that, and the panel changed to **Google Ads's computer**, with a small preview of the desktop and an **Open** button:

![](assets/images/grokgoogleads5/live-23-grok-bot-computer-panel.webp)
*The computer view inside the same panel. The Open button enlarges the desktop.*

I clicked **Open**. The computer filled the window, with one terminal open on its desktop:

![](assets/images/grokgoogleads5/live-24-grok-bot-computer-open.webp)
*The cloud computer, enlarged. The panel calls it the bot's computer, but it is the one computer that all of my bots share. The terminal shows `pwd`, `cd ~/ads` and `ls -all`, which lists the folder that my setup prompt named.*

The listing matches what I asked for. Each file has one job:

| File | What it does | Where it came from |
|------|--------------|--------------------|
| `vm_digest.py` | The command the bot runs. It prints JSON for `campaigns`, `digest`, `guard`, `search_terms`, and `recommend`, and, in the rebuilt package, for `negatives` and `keywords`. | Text inside `build_vm_bundle.py` |
| `ads_readonly.py` | The Google Ads calls, read only. It reads the key from `google-ads.yaml` and the customer ID from the environment. | Built from `bot/google_ads_ops.py` in [Part 1](/posts/grokgoogleads1/), with the seven write functions removed |
| `guard_logic.py` | The spend-guard sums: today's spend against the seven-day average, with alerts. | Copied from `control_plane/guard_logic.py` in [Part 2](/posts/grokgoogleads2/) |
| `recommend.py` | Notes and proposals from campaign performance, keywords, and search terms. It only reads, and the bot has no code that could apply a proposal. | Copied from `control_plane/recommend.py` in [Part 4](/posts/grokgoogleads4/), with one import line changed to `ads_readonly` |
| `requirements.txt` | The two packages to install: `google-ads` and `pyyaml`. | Text inside `build_vm_bundle.py` |
| `README.md` | Install and use notes, including the commands. | Text inside `build_vm_bundle.py` |
| `google-ads.yaml` | The OAuth client ID, the client secret, and the refresh token for the Read only login. It is the only file that holds a key. | Made by `generate_google_ads_yaml.py` in [Part 1](/posts/grokgoogleads1/), signed in as the read-only user |
| `.env` | One line: `GOOGLE_ADS_CUSTOMER_ID=` and my customer ID. | The bot wrote it from my setup prompt |
| `.venv`, `__pycache__` | The installed packages, and Python's compiled copies of the files. | Made when the bot installed the requirements and ran its first command |

**The key file.** `google-ads.yaml` has the permissions `-rw-------`, so only its owner can read it. That is the `chmod 600` that I asked for. Every other file in the folder is readable by everyone. All of my bots share this computer, so I would not rely on these permissions to keep my other bots out of the file. The read-only key is what limits the damage if another bot uses it. The listing shows that the key file is locked. It cannot show whose key the file holds. The validate-only test in Step 2 is what showed that the key is read-only.

**How the bot reaches the code.** The bot never calls `ads_readonly.py` itself. `vm_digest.py` imports it, with `guard_logic.py` for the `guard` command and `recommend.py` for the `recommend` command, and `ads_readonly.py` reads the key from `google-ads.yaml`. This differs from the local agent in Part 1, which gets tool definitions through the API: the bot has my text and a shell. The next section shows where it keeps the commands. Nothing forces it to use them. It could write its own Python and call the API with the key file, which is why the protection is the read-only key, not the package.

**The `.env` file.** At 34 bytes, `.env` is exactly one line: `GOOGLE_ADS_CUSTOMER_ID=` and ten digits. The bot wrote it because my setup prompt asked it to. None of the Python files reads `.env`. `ads_readonly.py` reads `GOOGLE_ADS_CUSTOMER_ID` and `GOOGLE_ADS_YAML` from the environment, and `recommend.py` reads its `RECOMMEND_*` limits the same way. So `.env` only helps if the bot loads it into its shell before it runs a command, and the README tells a person to `export` the customer ID. The bot's routine loads it itself, as the next section shows. The file holds no key. The key is in `google-ads.yaml`.

### Where the bot keeps the commands

The bot has no list of tools, so I looked for the places where it keeps the commands. I found three.

**Memories.** The bot saved my instructions as memories. I asked it to "create a template of yourself that I can give to someone else". It said that it had gone through its setup: seven memories ("my read-only analyst role, where the tools live and run, and the reporting rules"), the three routines, and no plugins. I opened **View Details** on the template card and then **Context**, which lists the memories:

![](assets/images/grokgoogleads5/live-27-grok-bot-template-context-memories.webp)
*The Context screen of the bot's template. The Instructions box is the template's description. Each line under Memories is cut off. The second begins "Google Ads tools live in ~/ads on the box and each prints JSON: run them as".*

The same message said that the two skills on the cloud computer belong to my book club bot, so it left them out. That is the bot's statement, and it fits with all of my bots sharing one computer.

**The routine.** I opened the **Daily Google Ads digest** routine from the bot's details panel. Its Instruction holds the full command, and I highlighted the part that matters:

![](assets/images/grokgoogleads5/live-26-grok-bot-routine-instruction.webp)
*The Daily Google Ads digest routine. The highlighted text is the command. It changes to `~/ads`, loads `.env` with `set -a`, runs `vm_digest.py digest` with the Python in `.venv`, and then does the same with `guard`. My customer ID is covered with a black bar.*

The bot wrote the `.env` loading and the path to the `.venv` Python into the routine, so a scheduled run does not depend on a shell that is already set up. The panel also says "Every day around 8:00 AM" and gives the next run as 7:49 AM, so "around" means what it says.

The Instruction ends with the line that says where the result goes:

![](assets/images/grokgoogleads5/live-29-grok-bot-routine-says-send-to-chat.webp)
*The end of the routine's Instruction. The highlighted line is "Send the summary to Neil in this Grok Bot chat." The rules above it repeat my standing rules: never edit or print the key file, report only numbers that the commands returned, say that zero conversions means "not measured", and stop on a permission error.*

The digest arrived in the chat at 7:56 AM, with no message from me before it:

![](assets/images/grokgoogleads5/live-30-grok-bot-daily-digest-in-chat.webp)
*The daily digest in the bot's chat under "Today 7:56 AM". It covers 8 to 14 December: 6.25 spent on 40 clicks, today so far, the top keyword, the junk search terms, and three proposals for me to apply myself. The panel on the right shows all three routines switched on.*

**The README.** The package has its own `README.md`, which lists four of the commands. I opened it with `cat` in the terminal on the computer:

![](assets/images/grokgoogleads5/live-28-grok-bot-readme-in-terminal.webp)
*The terminal on the computer: `cd ~/ads`, `ls`, and `cat README.md`. The listing shows the six package files, the key file, and `__pycache__`. It hides `.env` and `.venv`, because `ls` skips names that start with a dot. The text of the README is in **The code**.*

The three overlap. The routine is the only one that I know carries the `.env` loading.

### Run a command by hand

The bot is not needed to run these commands, because they are ordinary shell commands. I typed three of them into the terminal on the cloud computer:

```bash
. .venv/bin/activate
set -a; . ./.env; set +a
python vm_digest.py campaigns
```

![](assets/images/grokgoogleads5/live-25-grok-bot-run-tool-by-hand.webp)
*The three commands, typed by me in the terminal on the cloud computer. The result is the same report that the bot read in its first run: my two campaigns, the live Search campaign and the removed Display campaign. My customer ID and both campaign IDs are covered with grey bars.*

Each line has a job:

1. `. .venv/bin/activate` starts the virtual environment, the private folder of packages that the bot installed from `requirements.txt`.
2. `set -a; . ./.env; set +a` loads `.env`. `set -a` marks every variable that follows to be passed on to programs, `. ./.env` runs the file as shell text, which sets `GOOGLE_ADS_CUSTOMER_ID`, and `set +a` turns the marking off. I need this line because none of the Python files reads `.env`.
3. `python vm_digest.py campaigns` runs the command. It reads the key from `google-ads.yaml` in the same folder, and the customer ID in its output is the one that `.env` supplied.

The other commands work the same way: `guard`, `digest`, `search_terms`, and `recommend`. Each prints JSON and only reads.

### Update the package on the bot

After the fixes in [Part 2](/posts/grokgoogleads2/), I rebuilt the package and gave it to the bot. I attached the new `vm_bundle.zip` to the bot's chat and sent this prompt:

```PROMPT
unzip vm_bundle.zip over ~/ads and keep google-ads.yaml and .env (do not print either). Run pip install -r requirements.txt. Then run python vm_digest.py guard and python vm_digest.py negatives and show me the output. Update your saved instructions: the commands are digest, guard, recommend, negatives, keywords, and search_terms. Before you propose a negative keyword, run negatives and skip words that are already there. Do not propose pausing a campaign unless guard shows a critical alert, and do not carry a pause proposal over from an earlier request.
```

![](assets/images/grokgoogleads5/live-31-grok-bot-uploads-new-package.webp)
*I attached the new package and sent the prompt. The bot unzipped the package over `~/ads`, left the key file and `.env` alone, ran `guard` and `negatives`, saved the new commands and rules, and updated the weekly routine.*

The `guard` result is the same as my own run on my Mac: $0.60 on 4 clicks, and a seven-day average of $1.02 with no alerts. The average is the evidence that the time-zone fix works on the cloud computer. Before the upload, the 7:56 AM digest said "Today so far: 0.45 spent on 3 clicks, against a 7-day daily average of about 0.89". Its window was 8 to 14 December, so the cloud computer's date was already 15 December. That "today" was the account's 14 December so far, and the average was 6.25 over those seven days. After the upload the average is 1.02, which is 7.12 over the seven days to 13 December in the account's time zone. The bot also lists both exact-match negatives, "houma city" and "tech play games", and says that it will skip them.

The bot said that it had checked the new package and that it makes no changes to the account, and that the install ran without errors. That is the bot's own report, so I treat it as a statement and not as a test. The test is still the read-only key.

### The four-hourly spend guard

The routine that runs `guard` every four hours is meant to say nothing unless there is an alert, so a quiet chat does not tell me whether it ran. Its panel keeps a list of runs, and I opened it shortly after the 2:30 PM run:

![](assets/images/grokgoogleads5/live-32-grok-bot-spend-guard-routine-runs.webp)
*The Google Ads spend guard routine: Active, every 4 hours, next run Dec 15 at 6:25 PM. Under Recent runs are 2:30 PM, 10:28 AM, 6:28 AM, and 2:31 AM on 15 December, then three runs on 14 December. Each line from 15 December reads "The routine's saved script found nothing to report." The panel on the right shows all three routines switched on.*

The list shows seven runs: three on 14 December and four on 15 December. The four on 15 December ran at 2:31 AM, 6:28 AM, 10:28 AM, and 2:30 PM, which is a gap of about four hours each time, and the next run is at 6:25 PM. The times are those of my Mac. So the schedule fires without a message from me. The line "found nothing to report" fits the instruction to stay silent unless there is an alert.

The list does not settle whether a scheduled run uses the fixed code. Each line is a one-sentence summary with no figures. I took the screenshot of the package upload at about 11:25 AM, so only the 2:30 PM run came after it, and its line is the same as the lines before the upload. I unzipped the package over `~/ads`, and the daily routine runs `vm_digest.py` from `~/ads`, so I expect the guard routine to run the new code as well. The panel cuts the guard routine's instruction off after "You are a read-only Google Ads analyst for Neil's account", and I have not read the rest, so that is an expectation and not a check.

## What is left

- **Conversion tracking.** My account has none, so every "zero conversions" figure means "not measured". Until it exists, the bot's advice about wasted spend is a guess, as its own rules say.
- **Keywords.** The bot suggests keyword changes, and my local agent can add and remove negative keywords ([Part 1, Step 8](/posts/grokgoogleads1/)) and add, pause, and remove ordinary keywords ([Part 1, Step 9](/posts/grokgoogleads1/)). I have used only the negative keyword function on live data. I tested the ordinary keyword functions offline and with validate-only requests. The agent cannot edit a match type in place: it would add the new version and pause the old one.
- **Proof that the schedules fire.** The bot confirmed that it created the routines, and a confirmation is not a delivery. The daily digest routine's instruction ends "Send the summary to Neil in this Grok Bot chat", and its panel lists the next run as 7:49 AM the next morning. A digest appeared in the chat at 7:56 AM, directly after the bot's earlier reply, with no message from me between them. That is one scheduled run of the daily routine, delivered where the routine said. The spend guard routine also fired on schedule, as the list of runs in [The four-hourly spend guard](#the-four-hourly-spend-guard) shows. I have not checked the Monday review.
- **Stale proposals in the digest.** The 7:56 AM digest ended with three proposals. The first was "Pause Search - Game Night, as you asked earlier", and the digest said that the pause "hasn't been applied yet". That carries over from my test request in Step 4. Pausing my only active campaign would stop all spend, and the bot said so when I asked. The second proposal was to add "tech play games" and "houma city" as negatives, and both are already negatives on my account. The bot could not see that: its package had a function that lists negative keywords, but no command that calls it. I added two commands, `negatives` and `keywords`, to the rebuilt package, uploaded it, and told the bot to use them ([Update the package on the bot](#update-the-package-on-the-bot)). The bot now reports the two negatives, says that it will skip them, and says that it dropped its earlier pause suggestion. It updated the weekly routine, and the screenshot shows no update to the daily routine, so the digest at 7:49 AM on 16 December is the test of whether the daily routine follows the new rules.
- **The fixed guard in a scheduled run.** The bot ran the fixed `guard` command by hand and got the right figures. The scheduled four-hour runs report only that they found nothing to report, so the panel cannot tell the old package from the new one. A scheduled run that reports its figures would settle it, and I can ask the bot what its next run returned.
- **The bot's recommendation limits.** The bot's `.env` holds only the customer ID, and `env | grep RECOMMEND` printed nothing on the cloud computer, so its `recommend` command uses the default limits from [Part 4](/posts/grokgoogleads4/): $15 for a campaign, $40 for a keyword, and $15 for a search term. Those are too high to propose anything for a campaign that spends $1 a day, and the bot told me that its `recommend` report made no proposals of its own. Adding the two lines `RECOMMEND_MIN_TERM_WASTE=0.5` and `RECOMMEND_MIN_KEYWORD_WASTE=5` (the values from Step 3) to `~/ads/.env` should change that, if the weekly routine loads `.env` as the daily routine does.

## Conclusion

Over five posts I built a local Grok agent and a control plane for one Google Ads campaign, and added a bot in Grok Bot to watch it. I ran them on my real account. Here is what worked, what to keep in mind, and what I did not test.

**What worked**

- The local agent reads my account, and Grok picks sensible tools. In seconds it found one broad keyword that took all the spend, and the searches that keyword matched.
- A bot on xAI's cloud computer reads the account with a Read only login. I saw one scheduled digest arrive and the four-hourly guard fire seven times, each time with nothing to report. I have not checked the Monday review. In my two tests it followed its rules, and Google refused a campaign change from its key.
- The control plane's read-only endpoints work on the real account, including inside a Docker container ([Part 3](/posts/grokgoogleads3/)).
- I called the local agent's `add_negative_keywords` function from Python, and it added the two clearest junk search terms as exact negatives. The Google Ads web page shows them. The function also refuses a word that would block my own keywords.

**What to keep in mind**

- The control plane now keeps the approver's token apart from the proposer's, and I give the bot neither. In the end nothing in my setup calls the control plane, and the local agent changes the account directly. Parts 2 to 4 are tested building blocks, not something I rely on.
- The campaign is too small for any of this to save money. The two clearest junk searches cost $1.23 in a week.

**What I changed on the live account**

- I made two kinds of real change. The daily budget of Search - Game Night went from $1.00 to $1.10 and back, each time through a `CONFIRM` code ([Part 2](/posts/grokgoogleads2/)). I also added two exact-match negative keywords with the local agent's new function ([Part 1, Step 8](/posts/grokgoogleads1/)), by calling it from Python and not through the chat.

**What I did not test**

- I never paused the real campaign, and I never changed anything by typing into the local agent.
- I ran the Docker setup with made-up Ads data and then against my real account with the read-only key ([Part 3](/posts/grokgoogleads3/)). I made no writes through it, and I have not run the Slack notifications for real.
- I tested one kind of change against the read-only key, not every operation.

**Lessons you can use**

1. Treat a bot's rules as manners, not locks. Put the real limit in the credentials, and test it.
2. Say which time zone a routine uses, and check the first scheduled message.
3. Read the current Google docs before you follow any setup guide, including this one. Google changes what setup needs, as it did for developer tokens in September 2026.

The other lessons are in the steps and boxes above: test the read-only key, check which login you authorize, turn on conversion tracking, and tune the rules to your account size.

One small campaign is a thin base for big conclusions. Try the same steps on your own account, and check each claim in this series against what you see.

## Series

| Post | Topic |
|------|--------|
| [1](/posts/grokgoogleads1/) | The local agent: ask Grok about your account |
| [2](/posts/grokgoogleads2/) | The control plane: drafts, CONFIRM codes, spend guard |
| [3](/posts/grokgoogleads3/) | A record that survives restarts, alerts, and Docker |
| [4](/posts/grokgoogleads4/) | Recommendations from search terms, with a case study |
| **You are here** | Going live: real account, read-only bot |

*The pictures of the Grok Bot app are real screenshots, with account IDs covered. The dark terminal-style pictures are drawn from real output, as [Part 1](/posts/grokgoogleads1/) describes, except that the Cloud console card in Step 1 is my own summary of that console.*

## The code

This is the script from Step 2 that builds the read-only package for the bot, copied unchanged. It strips the functions that change the account (seven) from `bot/google_ads_ops.py`, fails the build if the word "mutate" or the name of a removed function appears in the package's Python files, and writes the package and its zip file. It also contains `vm_digest.py`, the script that the bot runs, as the `VM_DIGEST` text near the top. I ran it on Python 3.12 against my project folder, and it built the package. The script uses only the standard library, so the Python version does not matter to it, even though `google-ads` itself did not install on Python 3.15 when I wrote this ([Part 1](/posts/grokgoogleads1/)). After the script come `ads_readonly.py`, the one file in the package that the script generates, and the text of `README.md`.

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

The script from Step 2 that checks a key is read-only. It sends a validate-only campaign update with each key file and prints what Google said. Its decision logic is separate from the Google calls, so it has offline tests. It silences the Google Ads library's own log line, which contains your customer ID.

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
