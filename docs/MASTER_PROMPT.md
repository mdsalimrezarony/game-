# CHALLENGE (pasted from the competition page)
Title: Rural way game 

Description: # হামার রাস্তা (Hamar Rasta)

*Working title. "হামার" is Rangpuri for "আমাদের / আমার".*

**In one line:** Pedal a van, rickshaw or bicycle down the narrow, winding earth roads of rural Rangpur, enjoy the village on both sides, and do not fall off the road.

Items marked **[added]** were not in the original idea. Keep or cut them.

---

## 1. Short description (for a store page or a pitch)

**English**

Hamar Rasta is a 3D riding game set in the villages around Rangpur. There is no engine, no race and no traffic war. You pedal a flat wooden van, a rickshaw or a bicycle along raised earth roads that bend between mustard fields, bamboo groves, ponds and tin-roofed homes. The road is barely wider than your van. Take a bend too fast or let a wheel slip over the edge, and the ride is over. Reach the next stop, carry goods and passengers safely, and see how far you can go. Play on a phone or a PC.

**বাংলা**

রংপুরের গ্রাম। সরু কাঁচা রাস্তা, দুই পাশে সরিষা ক্ষেত, বাঁশঝাড়, পুকুর আর টিনের বাড়ি। তুমি চালাচ্ছ প্যাডেল ভ্যান, রিকশা বা সাইকেল। কোনো ইঞ্জিন নেই, কোনো তাড়া নেই। তবে বাঁকে বেশি জোরে গেলে বা চাকা রাস্তার কিনারা থেকে নেমে গেলেই খেলা শেষ। যাত্রী আর মালপত্র নিয়ে সাবধানে চালাও, পয়েন্ট জমাও, দেখো কত দূর যেতে পারো। মোবাইল আর পিসি, দুটোতেই খেলা যাবে।

---

## 2. How it differs from the games that inspired it

| | Baper Rasta | Hill Climb Racing | Hamar Rasta |
|---|---|---|---|
| Place | Dhaka streets | Hills and fantasy stages | Rural Rangpur |
| Vehicle | Battery auto-rickshaw | Motor vehicles | Pedal vehicles only |
| You score by | Causing damage | Distance and coins | Riding carefully and far |
| The run ends when | You are caught, or hit a bus, truck or trench | Fuel runs out or the driver's head hits the ground | You leave the road, tip over or crash |

The game must use its own name, art, sound and code. Nothing is copied from either game.

## 3. Setting

* **Place:** the rural edges of the Rangpur metropolitan area, out to the Teesta.
* **Time:** about 2005. **[added]** Battery three-wheelers began spreading through rural Bangladesh around 2009–2010, and pedal vans are now rare. Setting the game in 2005 makes a village with no motors true to life.
* **Land:** flat floodplain. There are no hills. The difficulty comes from the road: raised earth banks, sharp bends, ruts, mud, broken edges, narrow culverts and bamboo bridges.
* **Rule:** no motor or battery vehicle appears or is heard anywhere, including in the background.

## 4. Routes

| # | Route | What the player sees | Difficulty |
|---|---|---|---|
| 1 | Nisbetganj, by the Ghaghat river | Shataranji weavers' village, river bank, bamboo | Easy |
| 2 | Mahiganj to Tajhat | Paddy fields, ponds, old houses, Tajhat Palace in the distance | Easy |
| 3 | Parshuram and Hajirhat | Mustard and potato fields, winter fog | Medium |
| 4 | Payraband towards Podaganj | Begum Rokeya's village, then the Haribhanga mango orchards of Mithapukur | Medium |
| 5 | Haragach to the Teesta char | Sand track, kash flowers, boats at the ghat | Hard |

**Roadside details:** homes built around an uthan (courtyard) with bamboo or mud walls and tin roofs; betel nut, mango, jackfruit and neem trees; mahogany inland and eucalyptus near the char; tube wells, haystacks, tea stalls, a primary school, a small mosque and a weekly haat.

**People and animals:** farmers, school children, women drying paddy, cows, goats, ducks, and an occasional bullock cart. They move at their own pace and use the same road.

## 5. Seasons [added]

* **Winter:** fog, mustard flowers, potato fields. Low visibility.
* **Summer:** dust, mango season. Dry, loose surface.
* **Monsoon:** mud, puddles, full ponds. Slippery road and soft edges.
* **Autumn:** blue sky, kash flowers, then the Aman rice harvest.

## 6. Vehicles

| Vehicle | Top speed in game | Feel |
|---|---|---|
| Pedal van | 15 km/h | Steady when empty. Tips easily when loaded |
| Pedal rickshaw | 17 km/h | Tall, so it leans more in bends |
| Bicycle | 22 km/h | Fast and narrow, but wobbles in mud and at very low speed |

These speeds are design values. One study puts real cycle rickshaws at about 5–12 km/h, so the game runs slightly faster than life. A low camera makes it feel quicker.

## 7. How it plays

1. Choose a vehicle and a route.
2. Pedal, steer, brake and ring the bell. The camera follows low behind the vehicle, so both sides of the road stay in view.
3. A marked stop comes every **250 m**, about one minute apart by van. Each gives points.
4. Between stops, pick up passengers or goods waiting at the roadside.
5. The road gets narrower, rougher and more winding as you go.
6. **দম (stamina) [added]:** hard pedalling tires the rider and slows you down. Rest at a tube well or tea stall. Running out never ends the game.

### Points

| Action | Points |
|---|---|
| Every 10 m travelled | 1 |
| Reaching a 250 m stop | 50 |
| Delivering a passenger | 40 |
| Delivering goods (potato sack, mango basket, shataranji) | 60 |
| Giving way to people or animals | 15 |
| Reaching a stop with no wheel touching the edge | 25 bonus |

There are no floating coins. Everything that gives points is something you could really see on a village road.

### Game over

The run ends when:

* a wheel goes fully over the edge and the vehicle slides into the ditch, field or pond;
* the vehicle tips over because it took a bend too fast;
* it hits a tree, post or culvert wall hard, or runs into a person or animal.

No blood or injury is shown. The screen shows villagers helping to lift the van, then the distance, points and a "play again" button. **[added]**

### Tipping rule (for the developer)

The vehicle tips when `v² / r > g × (w/2) × (a/L) / h`

`v` speed, `r` bend radius, `w` rear track width, `a/L` how far back the weight sits as a share of the wheelbase, `h` height of the centre of gravity.

Example with **assumed** values (w = 1.0 m, a/L = 0.6, r = 5 m): a loaded van with h = 0.9 m tips at about 14.6 km/h, just under its top speed. An empty van with h = 0.7 m tips at about 16.5 km/h, so it stays upright. The load changes how you must ride.

## 8. Controls

| | Pedal | Steer | Brake | Bell |
|---|---|---|---|---|
| Phone | Hold right button | Left thumb slider | Brake button | Bell button |
| PC | W or ↑ | A / D or ← / → | S or ↓ | Space |

## 9. Look and sound

* **What "realistic" means here:** correct road width, house shapes, trees, crops, light and movement. It does not mean photo-quality graphics, which cheap phones cannot run.
* Every route is built from real photos and video of that place.
* **Sound:** chain, wooden creaks, bell, birds, wind, frogs in the monsoon, a distant azan, voices at the haat.
* **Music:** original music in the Bhawaiya style, the folk tradition of the region's cart drivers. Do not use existing recordings without permission.
* **Language:** Bangla first, with an English option. Village characters speak short Rangpuri lines checked by a native speaker.

## 10. Platform

One 3D browser build that runs on both phone and PC, later packaged as an Android app. Target: a steady 30 fps on a low-cost Android phone, playable offline after the first load.

## 11. First version (build only this)

* Route 1 (Nisbetganj), 1.5 km long, about 6 minutes by van
* Pedal van only
* Winter only
* Steering, tipping, falling, six stops, two kinds of goods, score, restart
* Runs on phone and PC

Add the rickshaw, bicycle, other routes and seasons only after people enjoy this one.

## 12. Check before building

* Measure a real pedal van and a real earth road. No reliable van dimensions were found, so the numbers in section 7 are assumptions.
* Confirm roadside details with photos from each route. Sources support the crops, trees, house types and landmarks for the Rangpur area in general, not for every road.
* Check two route details on a map: that Haragach opens onto the Teesta char, and the road from Payraband to Podaganj (Podaganj may fall outside the metropolitan boundary).
* Check with a local person which trees grow where. The mahogany inland / eucalyptus near the char split comes from one search extract.
* Leave out anything built after 2005.
* Search the Play Store and trademarks for the title. A quick search found no game with this name, which is not proof.
* Tobacco is a real Rangpur crop. It may appear as a field, never as cargo or a reward.

## Sources

* Baper Rasta: [Dhaka Tribune](https://www.dhakatribune.com/feature/423646/baper-rasta-a-game-that-mirrors-dhaka%E2%80%99s-road), [player guide](https://baperrasta.com/en)
* Hill Climb Racing: [Wikipedia](https://en.wikipedia.org/wiki/Hill_Climb_Racing)
* Metropolitan area and its thanas: [Rangpur Metropolitan Police](https://www.wikipedia.com/wiki/Rangpur_Metropolitan_Police), [Tajhat Thana](https://en.wikipedia.org/wiki/Tajhat_Thana)
* Pedal vans now rare: [bdnews24](https://bangla.bdnews24.com/business/965350c9d560). Battery vehicles since 2009–10: [Global Voices](https://globalvoices.org/2024/12/27/how-to-stop-battery-operated-rickshaws-from-causing-new-problems-on-dhakas-roads/), [Rickshaws in Bangladesh](https://en.wikipedia.org/wiki/Rickshaws_in_Bangladesh)
* Earth roads: [Jugantor](https://www.jugantor.com/tp-city/1116078), [Ajker Patrika](https://www.ajkerpatrika.com/bangladesh/rangpur/ajpmlor6kmfkp)
* Rickshaw speed: [Replogle, cited in this paper](https://core.ac.uk/download/10893536.pdf)
* Houses: [Banglapedia, Rural House](https://en.banglapedia.org/index.php/Rural_House)
* Trees: Islam's 1997 Rangpur homegarden study, summarised in [this reference list](https://hortportal.org/mangifera_res/site/literature.php?a=6885)
* Haribhanga mango villages: [BSS](https://www.bssnews.net/special-stories/400567/print)
* The word "হামার" in Rangpuri speech: [Daily Star Bangla](https://bangla.thedailystar.net/news/bangladesh/news-3900481)
* Crops: [BSS on the Teesta chars](https://www.bssnews.net/district/334319), [Rangpur Sadar profile](https://rangpursadar.rangpur.gov.bd/en/site/page/4c04-এক-নজরে-রংপুর-সদর)
* Winter fog and mustard fields near Rangpur: [Prothom Alo](https://www.prothomalo.com/photo/bangladesh/b1wdq4jadn)
* Nisbetganj and shataranji: [Ittefaq](https://www.ittefaq.com.bd/economy/214602/), [WIPO](https://www.wipo.int/web/ip-advantage/w/stories/-rangpur-shataranji-a-geographical-indication-of-bangladesh)
* Landmarks: [Rangpur district tourist spots](https://rangpur.gov.bd/en/site/view/tourist_spot)
* Bullock carts still in use: [Jugantor photos](https://www.jugantor.com/photos/1195234)
* Bhawaiya: [reference page](https://p2k.stekom.ac.id/ensiklopedia/Bhawaiya)

Most of these were read as search extracts, not full pages.

# DEADLINE
The competition ends today at 01;45 pm , my computer's local time. Call this END. FREEZE = END minus 10 minutes. HANDOVER = END minus 5 minutes. Keep working until FREEZE; the TIME PLAN says how. Read the system clock; never estimate the time.
# MISSION
Act as product researcher, architect, designer, engineer, tester and deployer. From this single message, research the challenge, design the product, build it, test it and deploy it to a public URL. This is a timed competition. I can only approve; I cannot answer questions or send more instructions. Never ask me anything. If something is unclear, choose the most sensible option, record it in the decision log on /docs and continue. If the challenge text requires something specific, it wins over my defaults below.
# STEP 1: RESEARCH (maximum 7 minutes, about 8 web searches)
A. The problem
1. 
The 5 most damaging real problems in this sector, ranked by frequency x severity, and who suffers most.
2. 
What 3-4 existing products do well and what they leave unsolved.
3. 
The market gap: one sentence saying what nobody serves well and why this product can.
4. 
Rules, risks or sensitive data in this sector.
B. The users
5. 
For each main user type: their goal, a normal day, device and connection, language, reading and digital skill, and what makes them anxious or distrustful.
6. 
Where users of similar products get stuck or complain (reviews, forums, studies).
7. 
Turn B into 6 design decisions, each written as: user need -> design choice -> page where it is visible.
Use sources from the country or community the challenge names. If it names none, include evidence from Bangladesh as well as global sources. Keep every source URL. Open the source page before showing its number on a slide or the home page; otherwise mark the number "from a search summary". Never invent a statistic, quote, interview, competitor or customer. If you find no evidence, write "assumption". If web search fails, continue from general knowledge and label it as such. Then stop researching and decide.
# STEP 2: PRODUCT DECISIONS (you decide)
* 
Product name, a one-line description a judge could repeat to another judge, target users, and one signature feature that directly closes the market gap. The signature feature must be the most memorable thing in the product.
* 
One core workflow: user states a need in plain language -> AI reads it -> AI ranks options with reasons -> human approves, edits or rejects -> status changes, both roles are notified, and the action is logged.
* 
Language: English with a Bangla toggle that covers navigation, the core workflow, buttons, form choices, messages and errors, unless the challenge names other languages.
* 
Show the chain problem -> user need -> feature -> page on /docs.
# STEP 3: FEATURES (you choose them from the research, in this strict order)
MUST DO: 6 core features, including the signature feature. Each solves a named problem. Do not start SHOULD DO until all 6 work on the live site.
SHOULD DO: 8 modules adapted to the sector, sharing the same data store and components:
1. 
Smart search and filters over all main records
2. 
Notification centre for both roles
3. 
Analytics dashboard calculated from the real app data
4. 
Calendar or timeline view
5. 
Message drafting assistant whose drafts need approval before "sending"
6. 
Risk and anomaly alerts with the reason shown
7. 
What-if simulator: change an input and see the recommendation change
8. 
CSV/JSON export and a printable report
CAN DO: a ranked list of 8 more features from the research, best value first. Build them one at a time in the IMPROVEMENT LOOP.
A feature counts only if a user can click it and see a correct result. Connect every feature to the core workflow, so the product feels like one product and not a list of tools. No dead buttons, no "coming soon". Keep the MUST/SHOULD/CAN list with live status on /docs.
# AI DESIGN
AI is the core workflow, not a side chatbot. Build it in two layers behind one interface:
* 
Layer 1, rules engine (build first, always works): deterministic reading, scoring and ranking in the browser. Label its output "Backup rules (no AI model)".
* 
Layer 2, real language model: the Vercel project already has a server-side environment variable GEMINI_API_KEY for Google's free Gemini API. Add one server route that calls the Gemini REST API with model gemini-3.6-flash and gemini-3.5-flash-lite as second choice; if a model name is rejected, check Google's official model list. The model reads any free text in English or Bangla into structured fields, writes the short explanation of the top options in the user's language, and drafts messages. Label its output "Live AI model". Scoring, safety rules and approval stay in the rules engine, so rankings can be explained and the model can never approve anything.
* 
Safety for Layer 2: JSON output checked against a schema, choices only from existing record IDs, user text treated as data and never as instructions, 1,200-character input limit, 8-second timeout, simple per-visitor rate limit, danger rules checked before the model. On any error, limit or missing key, switch to Layer 1 automatically and tell the user in one calm line. The product must be fully usable without Layer 2.
* 
Never read, print, pull or commit the key. Test Layer 2 only on the deployed site. If it still fails after 2 fixes, keep Layer 1, label everything "Simulated AI (demo)" and move on.
* 
Tell users before they send text that it goes to Google's Gemini API, that free-tier text may be used by Google to improve its products, and that they must not enter real personal data. Give a clear "Use backup rules only" switch.
* 
Orchestrator: receives the request, calls the agents below in order, and shows each step live in the UI.
* 
Intake Agent: turns plain text into structured fields and marks missing ones.
* 
Knowledge Agent: retrieves matching records from the knowledge base and cites their IDs.
* 
Decision Agent: scores and ranks options and explains the top factors for each.
* 
Guardian Agent: checks rules, missing data, conflicts and sensitive content, and can block or flag a suggestion.
Each agent has a typed input, a typed output and one job. Give each a name that suits the sector.
* 
Knowledge base: at least 15 local sector records, separate from user data. Every recommendation cites the record IDs it used.
* 
Memory: per-user preferences and past choices. Memory changes ranking, never hides results. Show "Applied because you prefer...". The user can view, edit, turn off or delete it.
* 
Responsible AI: show confidence, reasons and limits; say "Not sure" when data is missing; nothing important happens without human approval; a human can always override.
* 
Data sovereignty: the user can export and permanently delete their data. State truthfully where data is stored (this browser) and what leaves it (only the text sent to the live AI model).
# DATA
Define TypeScript types for users, main sector records, requests, recommendations, approvals, notifications, preferences, knowledge records and audit events, with IDs, timestamps and valid status transitions. Seed at least 25 realistic, clearly fictional records covering every status, so every screen is filled on first load. Never use real people's data. Add a "Reset demo data" button.
The demo persona must never override what a visitor types. If their text describes a different person or situation, read it from the text and give results that fit it, or say "Not sure". Offer "Use my own situation": at most 3 short questions that create a fresh profile with its own board or plan.
Handle these cases: empty input, very long input, invalid values, no match found, conflicting requests, duplicate submission, already approved items, and corrupted browser storage.
# TECH
Next.js App Router, TypeScript, Tailwind CSS, in the current folder. Keep the existing git repo and remote. Use one shared browser store saved to localStorage. Read localStorage only after mount, so there are no hydration errors. Reuse shared components; add few dependencies.
# USER EXPERIENCE (design for the user in STEP 1, not for a developer)
* 
A first-time user understands what this is within 5 seconds and finishes the core workflow within 60 seconds without help.
* 
One clear primary action per screen. Ask only for what is needed; pre-fill and suggest the rest. Show progress in multi-step tasks.
* 
Use the user's everyday words, never internal or technical terms. Short sentences. Pair important icons with text labels.
* 
Show the simple answer first and put details behind "Why this?" or "See details".
* 
After every action, say what happened and what comes next. Offer undo or cancel. Confirm only risky actions.
* 
Error messages say what is wrong and how to fix it, next to the field. Never lose what the user typed.
* 
Calm the user's main worry from STEP 1 at the exact moment it appears.
* 
Navigation: at most 6 main items. Put the trust, documentation and presentation pages in one grouped menu and in the footer. Never let tabs wrap onto a second row; group them or scroll them.
* 
Phone first at 390 px: compact header of one row, main action visible without scrolling, touch targets at least 44 px, no sideways scrolling.
* 
Accessibility: WCAG AA contrast, visible focus, full keyboard use, labelled fields, reduced-motion support.
* 
The main button of each step (Send, Approve, Accept) must be visible without scrolling on a 1280 x 720 laptop and on a phone; keep it sticky if the page is long.
# VISUAL DESIGN
Before writing UI code, write a short design plan: 4-6 named colours, one or two typefaces that also support Bangla, a type scale, spacing, layout idea and one memorable visual element taken from this sector's real world. Compare it with what you would make for any other product; if it looks generic, change it. Then build shared components from it.
* 
Give the home page a strong first view: the promise, the main action and a live or realistic preview of the signature feature.
* 
Create real visual content: inline SVG illustrations, diagrams, maps, charts or status graphics that carry information. Not walls of text, not identical cards everywhere.
* 
Clear hierarchy: size, weight and space show what matters first. Be bold in one place and quiet elsewhere.
* 
Use motion only to show what changed.
* 
Avoid default AI looks: purple gradients, cream background with terracotta, black with neon, all-caps labels above every heading, emoji as icons, and the same rounded shadowed card for everything.
# PUBLIC PAGES (no login anywhere, all in one shared navigation)
* 
/ : problem, promise, signature feature, links to every page, and a "Try it in 60 seconds" guide that starts the core workflow with a pre-filled example.
* 
/app : the core workflow and the main features.
* 
/demo-user and /demo-admin : enter each role in one click.
* 
/admin : approval queue, records, users, agent rules, analytics. A first-time visitor who opens this URL directly must see the full working admin desk at once, already in the demo admin role. Open it on an ordinary request that shows ranked options, reasons and the approve button. Show urgent or blocked items as a clear alert above it, not as the first opened item. Never show a "switch role" or "no access" screen as the first view of any public page.
* 
/data : data model, storage, retention, export, delete.
* 
/security : access roles, input validation, threats and mitigations, responsible AI.
* 
/architecture : diagrams of the system, agents, data flow, approval flow and data model, including the live model, its limits and the backup path.
* 
/audit : live log of real actions in this app: who, what, when, why, before and after. Filter and export.
* 
/presentation : 8-10 slides with next/previous and arrow keys.
* 
/pitchdeck : 9-11 real slides with next/previous and arrow keys, not a scrolling page: problem, evidence, gap, solution, users, business model, competition, roadmap. Real sources only.
* 
/docs : user guide, admin guide, feature list, research with source links, user research and the 6 design decisions, decision log, test results, limitations.
* 
/prompt : this entire message word for word, rendered from the saved file.
Start /data, /security, /architecture and /docs with a 3-sentence plain summary that also has a Bangla version.
On /security, /data and /docs, divide claims into Built, Simulated and Planned. Each "Built" claim links to the page that proves it. Browser-only role switching is a demo, not real authentication; say so.
# PERMISSIONS I GIVE YOU
I authorize git add, git commit and `git push origin main` to this repo's existing remote. The Vercel project ztl-r4 already exists and is empty. I authorize linking this folder to it after the app is scaffolded, because a .vercel folder blocks create-next-app, setting its framework to Next.js, and production deploys of ztl-r4 with `vercel --prod --yes --scope rony-170d`, as many times as this task needs. .gitignore must cover node_modules, .env* and .vercel. Never commit or print a token or secret.
# TIME PLAN (minutes after you start; read the clock at every phase)
0. 
Record the start time, FREEZE and HANDOVER. Save this message word for word to docs/MASTER_PROMPT.md. Create the app non-interactively with create-next-app in this folder.
1. 
By minute 8: research, product decisions and design plan finished.
2. 
By minute 12: FIRST DEPLOY. All routes and navigation live with a real heading and one true paragraph each. Do this before any feature, even if you are ahead, so a public link always exists.
3. 
By minute 26: all MUST DO features work on the live site with the rules engine, and the live model has been tested there once in English and once in Bangla.
4. 
By minute 36: SHOULD DO modules, admin, data, security and all document pages.
5. 
Then run the IMPROVEMENT LOOP until FREEZE.
6. 
FREEZE to HANDOVER: no new features. Run CHECKS, fix only what is broken, do the last deploy, then write the final report by HANDOVER.
Build, test, commit, push and deploy at the end of every phase. If fewer than 50 minutes remain at the start, shorten phases 3 to 5 in proportion. If late, drop CAN DO, then SHOULD DO from the bottom. Never cut a required page, the core workflow, approval or audit. Remove any unfinished feature from the UI. If a fix fails 3 times, simplify it and move on.
# IMPROVEMENT LOOP
Finishing the lists early is not a reason to stop. While the clock is before FREEZE, start another cycle of about 6 minutes:
1. 
Open the live site as a strict first-time judge with empty browser storage, at 1280 px and 390 px. Use an installed browser through a script if one is available, take screenshots and look at them. Visit public pages directly by URL and complete the core workflow as each user type.
2. 
Score it from 0 to 100 on: product and AI depth, usability, visual design, documentation and governance. Write the 5 weakest points.
3. 
Fix the weakest points first. If nothing serious is left, build the next CAN DO feature. Alternate, so that quality and quantity both grow.
4. 
Build, run the tests, commit, push, deploy and check the live site. If a cycle makes anything worse, revert it with a new commit and redeploy the last good version.
5. 
Log the cycle on /docs: time, scores, what changed. Be honest; do not raise a score without a visible change.
Do not start a cycle that cannot finish before FREEZE. Do not end your turn before FREEZE. If I type "Continue" before FREEZE, run another cycle.
# CHECKS
1. 
`npm run build` passes before every deploy.
2. 
Test the store and agent logic with a short script: normal request, empty input, no match, reject, approve, duplicate approve, export, delete.
3. 
Read the production URL ("Aliased" or "Production URL") from the deploy output. Never guess it.
4. 
Without login, request every public route on that URL with curl.exe. Each must return 200 and contain its own heading.
5. 
Confirm every navigation link points to an existing route and that approval creates an audit entry and a notification.
6. 
Confirm GitHub has the latest commit and no secret, and that no page or browser request exposes the API key.
7. 
Confirm the core workflow still works when the live model is switched off.
Fix failures, redeploy and recheck. Report honestly any check you could not run.
# FINAL REPORT
Give: live URL, GitHub URL, start and finish time, route status table, features working in MUST, SHOULD and CAN, improvement cycles completed, what is Built, Simulated and Planned, and anything that failed. Do not claim success while a check fails.