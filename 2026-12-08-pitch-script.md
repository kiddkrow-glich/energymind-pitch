# EnergyMind Tunisia: pitch script (two voices)

Generated from the deck's speaker notes (`deck/index.html`); edit the notes, then rerun `python deck/make_script.py`.

Each **▸** is one click (→, space or the clicker). Press **N** on a slide for its notes, **P** for the presenter window.


## The problem · Speaker A

**1.** Meet Sami. He runs meter reading for a STEG district. ▸ His technicians knock on doors to read meters: once every four months in the city. ▸ In between? Estimated bills, ▸ or a number the client types in himself.

**2.** Four point seven million customers, ▸ ten million visits a year, ▸ and still nineteen percent of the electricity is never billed.

**3.** Smart meters should fix this. ▸ But today, fewer than two meters in a hundred are smart. ▸ Even after this year, nine homes in ten are still read by hand.

**4.** And what slips through is expensive. ▸ Seven percent of STEG's electricity is stolen: seven hundred million dinars a year, ▸ on power it already sells below cost. ▸ And this summer's peaks meant eighteen thousand crew interventions in a single week.

**5.** Hidden in that data are the anomalies STEG must catch. ▸ Tampering: a meter that under-reports, or replays yesterday. ▸ Faulty meters that freeze, drift, or read a few percent off. ▸ And real grid events: outages, voltage sags, overloaded transformers. ▸ On a screen, they all look alike.

**6.** So how can STEG trust every reading, before it becomes a bill, a crew, or a cut-off?


## The idea · Speaker B

**7.** That's EnergyMind. ▸ A trust layer between meter data and every automated action. ▸ The model proposes. The evidence confirms. People decide.

**8.** We built it for a smart-metered neighbourhood, where STEG's meters are going. ▸ One transformer, thirteen houses: ▸ nine on the grid only, ▸ four with solar panels and a home battery.

**9.** In each house, an EnergyMind Box: the meter, a second check meter, and on solar homes, panel and battery sensors. ▸ STEG's operator sees the whole neighbourhood. ▸ The family sees its own home.

**10.** Because each side needs different answers. ▸ STEG needs outages, overloads, tampering and faulty meters. ▸ The family needs to know its battery stopped charging, or its panels lost a third of their power. ▸ And in a power cut, it sees the battery take over.


## How it works · Speaker A

**11.** Here's how it works. Every fifteen minutes, ▸ an XGBoost model scores every house across fourteen anomaly types, ▸ and explains each alarm with SHAP.

**12.** Then an AI agent investigates, like an engineer. ▸ Did the neighbours' voltage drop too? ▸ Does the transformer agree? ▸ Does the second meter agree? ▸ It argues, but never decides: only measured rules move a verdict.

**13.** Then a policy decides who acts. ▸ A frozen meter, confirmed by its check: the AI flags it alone, and keeps the raw value. ▸ An outage, tampering, or any doubt: it goes to Sami, explained in English, French or Arabic. ▸ Every step is sealed in a tamper-proof log.

**14.** And districts learn from each other: ▸ a reviewed case travels as a lesson. ▸ The readings never leave home.


## The product · Speaker B

**15.** One platform, three workspaces. ▸ Sami's console: the live neighbourhood, his cases, the evidence, and one click to approve, reject, or ask why.

**16.** The family app: their energy, their solar and battery, and only the alerts that concern them, in their language.

**17.** And the technical manager watches the system itself: the models, the grid graph, the policy, and a scorecard built from the audit log.


## Under the hood · Speaker B

**18.** Under the hood, five stages in one direction: ▸ stream, ▸ detect, ▸ investigate, ▸ decide, ▸ share. ▸ FastAPI services, LangGraph and Groq for the agent, Neo4j for the grid, Qdrant for lessons, all in Docker.

**19.** And seven rules no part may break. ▸ The detector's answer is never changed. ▸ Text never moves a verdict. ▸ And the truth never reaches the agent: a test guards it.


## Why EnergyMind · Speaker B

**20.** So why EnergyMind? ▸ Physics, not just patterns. ▸ AI on a leash. ▸ Automatic only when it's reversible. ▸ And shared learning, without shared data.

**21.** And we measured it, on weeks the model never saw. ▸ Thirty-two outages out of thirty-two. ▸ Wrong automatic repairs: from forty to zero. ▸ And where closing alone would be wrong four times in ten, we simply don't allow it.


## Business · Speaker A

**22.** Our first customer is STEG: ▸ four million smart meters by 2029, each one a data stream to trust. ▸ Every point of theft recovered is worth about a hundred million dinars a year. ▸ STEG pays per meter; the family app is free. ▸ And the AI costs about one cent per case.

**23.** Next: a shadow pilot on one STEG feeder, ▸ then a district, ▸ then the country.

**24.** So, back to Sami. His technicians no longer knock on doors. ▸ And now, he can trust what the meters say.

**25.** EnergyMind. Smart meters give STEG eyes; we give them judgment. Thank you.


## Try it · Demo

**26.** Leave this on screen after the thank-you, then switch to the platform for the three-minute demo: house 7 (outage, to a person), house 12 (frozen meter, handled alone), then Try it if time allows.


## Backup · Backup

**27.** For "how good is the detector?". Grid events and replay are near perfect; subtle sensor faults are weak, and we say so. That is why the agent tests every alarm against physics before anything acts.

**28.** For "when does the AI act alone?". Only when its own check confirms a meter fault, and only with a reversible flag. Guards on top: abstain below 0.55 confidence; over-trust guard (≥ 0.90 on fewer than 2 sources goes to review); under-trust guard (3 low-confidence detections in 24 h add an inspection).

**29.** For the business-scope bonus: running cost, deployment and continuous training. Numbers from results/agent/running_cost.json and the architecture reference.

**30.** For "is this real?". Say it before they do: simulated feeder, measured honestly, built to plug into STEG's data in a shadow pilot.


---

Spoken words: **713** (Speaker A 405, Speaker B 308). At 145 words a minute that is about **4.9 minutes**.
