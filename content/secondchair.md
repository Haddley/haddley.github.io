---
title: "SecondChair: Running Depositions and Cross-Examinations with Local AI"
description: "Using whisper.cpp and Ollama on my Mac to run a deposition or cross-examination session, with objections, inconsistency flags and a script that updates as answers arrive"
date: "2027-01-02"
categories: ["AI", "Python"]
image: "/assets/images/secondchair/posts-meta.svg"
tags: "ollama, whisper.cpp, local-llm, speech-to-text, claude-code, legal-tech"
hidden: false
slug: "secondchair"
---

I wanted an AI second chair for cross-examination, for use in real depositions and hearings, and to help when practising and preparing witnesses. I wanted it to listen, tell me when an answer did not match an earlier written statement, suggest objections, and change the list of questions as the answers came in.

I asked Claude Code to build it. The result is called SecondChair. It runs entirely on my M4 Mac with 32GB of memory, and no audio or documents leave the machine.

The examples are all based on one real case, Security National Bank v. Abbott Laboratories. Where a question, answer or objection is not quoted from the court's opinion, I made it up.

## Taking a deposition is an art

The skill is in the choices made while the witness is talking: which question to ask next, when to press, when to stay silent, and when to stop because the answer is already good enough. Two people can work from the same script and come away with very different transcripts.

What SecondChair can do is carry the things you would otherwise hold in your head or hunt for on the table, so that more of your attention is on the witness.

## Theory of the case

### The case

Security National Bank v. Abbott Laboratories was a product liability case in a United States federal court in Iowa. The bank sued as conservator for a child who suffered severe brain damage from bacterial meningitis as a newborn. The claim was that Abbott's powdered infant formula was the source of the bacteria, *Cronobacter sakazakii*. The court shortens the name to "C. sak", and so do some of the screenshots below.

**Abbott won.** The jury found in its favour on 17 January 2014. Nothing here says that the formula caused the illness. I use the case because the dispute is clear and the court recorded both sides of it.

The facts below come from [the court's ruling of 3 June 2013](http://business.cch.com/plsd/SecNatBankvAbbott.pdf), made before the trial.

| Point | What the ruling records | Page |
|---|---|---|
| Abbott on testing | Tests by two federal agencies found no *Cronobacter sakazakii* in the container used, or in other samples from the same lot | 13 |
| The claimant's answer | The bacteria may sit in clumps and clusters, and so can evade that kind of testing | 14 |
| The factory | The claimant relied on samples from non-product areas. Abbott said they were shown not to be Cronobacter | 15 |

Abbott disputed the claimant's answer. The court did not decide who was right. It held that the claimant's experts could be heard.

### The theory

A theory of the case is the short account that wins if the judge or jury accepts it. I write it before I write any question, in one sentence. What follows is my own exercise, from the claimant's side. I wrote the theory and questions below from the court's ruling. I have not seen how the real lawyers planned or asked their questions.

> Tests that found nothing do not show that the powder was free of the bacteria.

Suppose I am questioning a company witness who knows about testing. The theory tells me what I need. A question that does not serve it is a question to leave out. I do not ask the witness to agree that the formula made the child ill. That is the argument, and it belongs to the experts.

| What I need | Question | Answer I expect |
|---|---|---|
| Powdered formula can contain the bacteria | "Powdered infant formula can contain Cronobacter?" | Yes, perhaps with a qualification |
| Testing is done on samples | "A test examines a sample, not all of the powder?" | Yes |
| The bacteria may not be spread evenly | "Bacteria in powder are not necessarily spread evenly?" | Likely a hedge |
| A negative result speaks only for the sample | "A negative result tells you about the sample that was tested?" | Yes, and then I stop |

I leave out the factory samples. Abbott said they were not Cronobacter at all, and a question built on them invites an answer that damages my client's case. Unless I can prove what they were, I do not ask.

### How SecondChair helps me get it

- **Before.** Each question in the script carries its purpose, the answer I expect, the earlier statements, the prepared follow-ups and the documents I might show the witness.
- **During.** When the answer is not the one I expected, a card says so. When it conflicts with an earlier statement, the card quotes that statement.
- **Next.** The prepared follow-up for that answer moves up under the question, and the local model may add a suggestion of its own.

I also give SecondChair the theory and the facts I need. It ticks each fact when the witness admits it, and it asks the local model to suggest only questions that would get a missing one. The theory stays mine. SecondChair does not write it or test whether it is sound, and a suggestion can still be a poor question.

## What it looks like

SecondChair is one page in the browser. The numbers mark its five areas.

![The whole SecondChair page with five numbered areas: header, transcript, objections and inconsistencies, script, and typing box](assets/images/secondchair/ui-page.svg)

| Number | Area | What is there |
|---|---|---|
| 1 | Header | What I am doing, where I am, the microphone button and who is speaking |
| 2 | Transcript | Each line, labelled with who said it |
| 3 | Objections and inconsistencies | Cards, newest first: objections, contradictions, concessions and unexpected answers |
| 4 | Script | My theory, the facts I need and the questions. When I am the one being asked, it shows reminders instead |
| 5 | Typing box | Type a line and press Enter, if I am not using the microphone |

Under the header, a line warns that courts restrict recording. At the far right of the header, a short status shows when the model is still working.

### The header and the microphone

![The SecondChair header: two menus, a red Stop listening button and a button showing who is speaking](assets/images/secondchair/ui-header.svg)

From left to right:

- **The first menu** sets whether I am asking the questions or being asked them. The witness named in it comes from the case data: a line on my theory of the case page. [What it does](#what-it-does) shows how the two choices differ.
- **The second menu** sets a hearing or a deposition.
- **The microphone button** reads "● Start listening" until I click it. The browser asks for permission to use the microphone, and once it is allowed the button turns red and reads "■ Stop listening". Click it again to stop.
- **The speaker button** shows whose words are being recorded. Press Tab, or click it, when the other person starts to speak. The app cannot tell voices apart.

While it is listening, I just talk. A pause of about a second ends a line. The sound goes to a Whisper server on my own computer, and the words appear in the transcript. If the status reads "Microphone:" followed by a message, the browser could not use the microphone.

### The script column

This is the script column of the app, loaded with that outline: the theory, the four facts, and under each question the answer I expect, what the ruling records and what I would need to prepare. I have typed no answers. I will not put words in the mouth of a real witness.

![SecondChair showing the theory, four facts needed and four prepared questions for a company witness](assets/images/secondchair/ui-abbott.svg)

## A staged run

These are screenshots of the app working. To show what it does, I played a fictional company witness. These are fictional answers, and so is the earlier statement I gave that witness to contradict: "We test samples drawn from each lot. We do not test every tin."

### An answer gets me a fact

I ask whether powdered formula can contain the bacteria, and my witness agrees. The first fact is ticked. The local model suggests two questions aimed at facts I still need, marked with an orange edge. They go in directly under the answered question, so my second prepared question, about samples, moves below them.

![SecondChair with the first fact ticked and two AI suggested questions under the answered one](assets/images/secondchair/ui-staged-tick.svg)

### An answer I did not expect

I leave the suggestions for now and ask my second prepared question, whether a test examines a sample, not all of the powder. My witness says every tin is tested. One card says the answer was not the one expected. Another sets the answer beside the earlier statement. The card at the bottom is from the first answer.

![Cards showing an unexpected answer, a contradiction with an earlier statement, and an earlier concession](assets/images/secondchair/ui-staged-flags.svg)

### The next questions move up

The follow-up I prepared for a denial appears under the question, and the model adds suggestions of its own.

![SecondChair script with a prepared follow-up and an AI suggestion inserted under the question just answered](assets/images/secondchair/ui-staged-followups.svg)

### Asked and answered

Here I am the one being asked, at a hearing. The same question comes twice in different words. The model also added a page reference that says nothing about Columbus, which is why I read the source before relying on a card.

![An asked and answered objection card with its explanation open](assets/images/secondchair/ui-staged-asked.svg)

## At a deposition, on screen

When I am the one being asked, at a deposition, the cards are short and say whether to answer. Here are the objection cards for three questions I made up: "Did you test the powder and did you test the factory?", "What did your lawyer tell you to say about the testing?" and "You are a liar, are you not?" The newest card is at the top.

![SecondChair in the deposition setting, with three objection cards for a harassing question, a privileged question and a compound question](assets/images/secondchair/ui-deposition.svg)

## A real deposition: the witness repeats the objection

After the trial in the same case, Judge Mark Bennett wrote about the way one of Abbott's lawyers had defended depositions. The exchanges below are quoted from [his opinion of 28 July 2014](https://www.courtlistener.com/opinion/8786746/security-national-bank-v-abbott-laboratories/), reported at 299 F.R.D. 595. I call the lawyer "counsel", as the judge did. As a sanction, he ordered counsel to write and produce a training video for other lawyers at the firm.

After each exchange I show what SecondChair *might* have added had it been running. This is artistic licence: the app did not exist, and the added questions are mine rather than its output. I stop at the questions, because any answer I wrote for them would be invented testimony from a real person.

### A question about factory samples (page 604)

> **Question:** "Well, if there were high numbers of OAL, Eb samples in the factory, wouldn't that be a cause for concern about the microbiological quality of the finished product?"
>
> **Counsel:** "Object to the form of the question. It's a hypothetical; lacks facts."
>
> **Witness:** "Yeah, those are hypotheticals."
>
> ...
>
> **Question:** "Would that be a concern of yours?"
>
> **Counsel:** "Same objection."
>
> **Witness:** "Not going to answer."
>
> **Question:** "You're not going to answer?"
>
> **Witness:** "Yeah, I mean, it's speculation. It would be guessing."
>
> **Counsel:** "You don't have to guess."

The witness was asked about a risk, took up the lawyer's words ("hypothetical", then "speculation"), and never said whether it would be a concern.

**SecondChair might have added:**

- *Prepared:* "I am not asking you to guess. Would it concern you?"
- *Suggested:* "What are the factory samples taken to find out?"

### "If you know" (page 607)

> **Question:** "If it's high enough to kill bacteria, why does Abbott prior to that go through a process of pasteurization?"
>
> **Counsel:** "If you know, and you're not a production person so don't feel like you have to guess."
>
> **Witness:** "I don't know."

The judge wrote that telling a witness to answer "if you know" invites them "to dodge or qualify an otherwise clear question".

**SecondChair might have added:**

- *Prepared:* "Who at Abbott would know why?"
- *Suggested:* "Has anyone ever told you the reason?"
- *A caution:* "I don't know" may be worth keeping. Neither question invites the witness to change it.

### Where a test was done (page 608)

> **Question:** "My question is, was that a test -- do you know if that test was performed in Casa Grande or Columbus?"
>
> **Witness:** "I don't."
>
> **Counsel:** "Yes, you do. Read it."
>
> **Witness:** "Yes, the micro -- the batch records show finished micro testing were acceptable for the batch in question."

The answer changed, and it changed to one that helped the company. It also did not say where the test was done.

**SecondChair might have added:**

- *Prepared:* "My question was where. Casa Grande or Columbus?"
- *Suggested:* "What is the document you just read from?"

### What I take from it

- **If you are asking,** do not argue with the objection. Put the question again, in the same words, and wait for an answer to it.
- **If you are defending,** name the flaw in a few words ("Objection, form, compound") and stop. Judge Bennett held that anything which hints at an answer is coaching. He also warned that "form" on its own is improper, although he did not sanction counsel for that. Courts differ on this, and a few require the single word, so check the rule where you are.
- **The record is the evidence.** The examiner here did not ask only short leading questions. At a deposition the aim is to find out, and that includes asking about the factory samples I would leave out at a hearing.

The sanction did not stand. In 2015 the Court of Appeals for the Eighth Circuit [reversed it](https://caselaw.findlaw.com/court/us-8th-circuit/1711879.html), because it came long after the depositions and without proper notice of what it might be. The appeal court did not decide whether the conduct deserved a sanction.

## What it does

There are two modes, chosen from the first menu.

| | I am questioning the witness | I am being questioned |
|---|---|---|
| Script column | My theory, the facts I need and the questions | Reminders on how to answer |
| When a question is asked | It is matched to a question in the script. No objections are suggested | Objections are suggested, including "asked and answered" |
| When an answer is given | It is compared with the record. Facts are ticked and an unexpected answer is flagged | It is compared with the record, especially my own earlier statements |
| Follow-up questions | The ones I prepared, and the model's suggestions, move up under the question | None |

When I am being asked, there is also a setting for where I am: a hearing or a deposition. It changes how the objections are worded and whether I am told to answer.

This is how it might have looked at one moment in the Abbott depositions, described below. The question and answer are real. SecondChair did not exist then, and I wrote the added questions to show the idea.

![Animation: the witness does not answer a question about factory samples, and two illustrative follow-up questions are inserted under it](assets/images/secondchair/followups-motion.svg)

In a real deposition or hearing, it is for the person asking the questions, and only where recording is permitted. Court rules commonly restrict recording, so get permission first. A witness cannot take prompts while giving evidence, so when you are the one being asked, use it for practice only.

## The parts

| Part | Choice |
|---|---|
| Speech to text | `whisper-server` from whisper.cpp, `medium.en` model |
| Analysis | Ollama, `gemma4:12b` |
| Server | Python standard library only |
| Page | Plain HTML and JavaScript |

The browser records from the microphone, splits the audio at each pause, and sends a 16 kHz WAV file to the local server. I press Tab when the speaker changes, because the app cannot tell voices apart.

## Source code

These are shortened excerpts. Case details are removed and the examples are generic.

### Splitting speech at each pause (JavaScript)

The browser watches the volume. A quiet stretch of 0.8 seconds ends the line.

```javascript
node.onaudioprocess = e => {
  const d = new Float32Array(e.inputBuffer.getChannelData(0)), secs = d.length / 16000;
  const rms = Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length);
  const loud = rms > Math.max(0.01, floor * 3);
  if (!loud) floor = floor * 0.95 + rms * 0.05;   // follow the background noise
  if (loud) { speech += secs; quiet = 0; } else quiet += secs;
  chunks.push(d);
  if (!speech) { if (chunks.length > 4) chunks.shift(); return; }
  if (quiet > 0.8 || chunks.length * secs > 20) flush();
};
```

### Sending audio to Whisper (Python)

```python
def transcribe(wav):
    b = uuid.uuid4().hex
    parts = b"".join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
                     for k, v in (("response_format", "json"), ("temperature", "0")))
    body = (parts
            + f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="a.wav"\r\n'
              'Content-Type: audio/wav\r\n\r\n'.encode()
            + wav + f"\r\n--{b}--\r\n".encode())
    req = urllib.request.Request("http://127.0.0.1:8766/inference", body,
                                 {"Content-Type": f"multipart/form-data; boundary={b}"})
    with urllib.request.urlopen(req, timeout=120) as r:
        text = " ".join(json.load(r)["text"].split())
    # Whisper writes things like [Tapping] for noise
    return re.sub(r"\[[^\]]*\]|\([^)]*\)", "", text).strip()
```

### Objection rules (Python)

Each rule is a pattern, a ground and the words to say.

```python
RULES = [
 (r"\b(mediation|mediator|settlement|settl(e|ed|ing)\b(?! down)|without prejudice)",
  "Settlement / mediation privilege", "that asks about settlement negotiations or mediation."),
 (r"\bwhat (did|has) (?!you\b).{0,30}(tell|told|say|said)\b|\bsomeone (told|said)\b",
  "Hearsay", "that invites hearsay."),
 (r"\b(why do you think (she|he)|what was (she|he) thinking|would you guess)\b",
  "Speculation", "that calls for speculation."),
]

def check(question, earlier=()):
    q = question.lower().strip()
    out = [objection(ground, say) for pattern, ground, say in RULES if re.search(pattern, q)]
    if q.count("?") > 1 or re.search(r"\b(and|or) (did|do|were|was|have|had|are|is) you\b", q):
        out.append(objection("Compound question", "there is more than one question there."))
    if len(q) > 25 and any(difflib.SequenceMatcher(None, q, e.lower()).ratio() > 0.8 for e in earlier):
        out.append(objection("Repetitive", "that has been asked and answered."))
    return out
```

The `(?! down)` matters. Without it, "Did you settle down for the night?" raises a settlement objection.

### Asking the local model (Python)

Ollama accepts a JSON schema, which limits the shape of the reply.

```python
def ask_model(user, schema):
    body = {"model": "gemma4:12b", "stream": False, "think": False,
            "format": schema, "keep_alive": "60m",
            "options": {"temperature": 0, "num_ctx": 8192, "num_predict": 500},
            "messages": [{"role": "system", "content": SYSTEM},   # the record lives here
                         {"role": "user", "content": user}]}
    req = urllib.request.Request("http://127.0.0.1:11434/api/chat", json.dumps(body).encode(),
                                 {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        reply = json.load(r)["message"]["content"]
    return json.JSONDecoder().raw_decode(reply.strip())[0]
```

### Asked and answered (Python)

```python
user += ("\nEARLIER QUESTIONS AND ANSWERS:\n"
         + "\n".join(f'Q: {h["q"]} A: {h["a"]}' for h in history[-30:])
         + "\nIf this question seeks the same information as one already answered above, "
           "even in different words, set raise=true with ground 'asked and answered'.")
```

### Quoting from the record (Python)

The model returns `fact_id`. The code supplies the quote.

```python
res["flags"] = [{**x, **{k: BY_ID[x["fact_id"]][k] for k in ("cite", "text")}}
                for x in res["flags"] if x["fact_id"] in BY_ID]
```

### Testing with a computer voice (Python)

```python
def hear(self, sentence):
    wav = pathlib.Path(self.tmp.name) / "a.wav"
    subprocess.run(["say", "-o", str(wav), "--data-format=LEI16@16000", sentence], check=True)
    return self.post("/api/transcribe", wav.read_bytes())["text"]

def test_spoken_objection(self):
    text = self.hear("What did your lawyer tell you about the testing?")
    grounds = [o["ground"] for o in self.post("/api/objections", {"text": text})["objections"]]
    self.assertIn("Client legal privilege", grounds)
```

## Example objections

These chats are staged. The questions are mine, set in the Abbott case. Nobody asked them, and I give the witness no answers. In the first three, which are set at a hearing, each objection is the wording the app produced when I gave it that question.

### Hearsay and speculation

![Fireside chat: counsel and SecondChair discuss what you know and what you only heard](assets/images/secondchair/fireside-a.svg)

### Compound, and asked and answered

![Fireside chat: counsel and SecondChair discuss one question at a time, and only once](assets/images/secondchair/fireside-b.svg)

### Harassment, settlement, privilege and a question that is allowed

![Fireside chat: counsel and SecondChair discuss what is off limits, and what only feels unfair](assets/images/secondchair/fireside-c.svg)

### At a deposition

A deposition is different. These two examples follow [Rule 30 of the United States Federal Rules of Civil Procedure](https://www.law.cornell.edu/rules/frcp/rule_30). An objection is stated briefly and without suggesting an answer, it is recorded, and the questioning carries on. The witness usually still answers. Check the rules that apply to you.

SecondChair has a deposition setting, used when I am the one being asked. It words objections briefly and says whether to answer. These two chats are staged too. The short objections in them are the app's wording, which is written for a witness with no lawyer.

![Fireside chat: counsel and SecondChair discuss objecting to the form, and answering anyway](assets/images/secondchair/deposition-a.svg)

![Fireside chat: counsel and SecondChair discuss when not to answer](assets/images/secondchair/deposition-b.svg)

## Common objections

| Objection | Example question | What it means |
|---|---|---|
| Hearsay | "What did the plant manager tell you about the samples?" | Someone else's words are wanted, to prove that they are true |
| Speculation | "Would you guess the other lots were clean?" | You are asked to guess |
| Compound question | "Did you test the powder and did you test the factory?" | Two questions in one |
| Asked and answered | "So the powder was tested where?" | You have already answered it |
| Harassing or belittling | "You are a liar, are you not?" | The question attacks you instead of testing your evidence |
| Settlement or mediation | "Did Abbott offer to settle this claim?" | Efforts to settle are generally kept out of evidence |
| Privilege | "What did your lawyer tell you to say about the testing?" | Legal advice is protected |
| Tendency | "Has Abbott had other complaints about this bacteria?" | The aim is to show that you usually behave that way |

The names, the exceptions and the exact rules differ between courts. An objection can also be overruled. If it is, answer calmly and only what was asked.

## Quotes never come from the model

I keep the record of earlier statements on one page of my personal wiki, and a short script turns that page into a JSON file for SecondChair. Each entry has an identifier, a source and a paragraph number. The model returns only an identifier and a short note, and the quote on the screen is read from the file.

The model cannot invent a quotation. It can still pick the wrong paragraph, so I read the quote before I rely on it.

## Limits

Some objections are spotted by simple rules and appear at once. Others need the local model and take several seconds. Silence from the app does not mean that no objection exists.

## References

- [whisper.cpp](https://github.com/ggml-org/whisper.cpp)
- [Ollama](https://ollama.com)
