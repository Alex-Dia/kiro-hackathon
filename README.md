# Challenge: the Take Ownership web shop in 90 minutes with Kiro

![Take Ownership Build Challenge, 90 minutes with Kiro, Watch & Build Party Ho Chi Minh City](assets/cover.jpg)

Take Ownership is a shop that sells refurbished laptops, phones and tablets. In this challenge you use **Kiro** with the **AgentWorks** workflow to build their web shop, in **at most 90 minutes**. Clone this repo and build in it.

Đọc bằng tiếng Việt: [`README.vi.md`](README.vi.md). The documents in `docs/` and `.kiro/steering/` are in English only.

## What's in this repo

| Path | What it holds |
|---|---|
| [`docs/requirements.md`](docs/requirements.md) | The requirements: the problem, what to build, the rules, the success criteria |
| [`docs/TECH_STACK.md`](docs/TECH_STACK.md) | The required stack and the four `npm` commands |
| [`docs/BRAND.md`](docs/BRAND.md) | Take Ownership's colors, fonts and tone |
| [`seed/seed-products.json`](seed/seed-products.json) | 10 sample devices, used as they are |
| [`seed/images/`](seed/images/) | The device photos and their credits in `CREDITS.md` |
| [`.kiro/steering/`](.kiro/steering/) | Ready-made steering: `product.md`, `tech.md`, `structure.md`. Use them as they are, or edit them |

## Before the clock starts

Finish this before the start time; setup doesn't count toward the 90 minutes. On Windows, run the commands below in PowerShell.

### 1. Install the tools

1. **Git**: check with `git --version`. If you don't have it:
   - Windows: `winget install --id Git.Git -e --source winget`
   - Mac: run `git --version` and accept the offer to install the Command Line Tools, which include Git. Click **Install**.
2. **Node.js**: check with `node --version`. You need v24 or later. If not:
   - Windows: `winget install OpenJS.NodeJS.LTS`
   - Mac: download the LTS installer from https://nodejs.org and run it
3. **uv** (it fetches Python 3.12 when needed):
   - Windows: `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`
   - Mac and Linux: `curl -LsSf https://astral.sh/uv/install.sh | sh`
4. **Google Chrome**: the end-to-end test runs in Chrome. If you don't have it, install it from https://www.google.com/chrome

### 2. Install Kiro

1. Download Kiro from https://kiro.dev/downloads for your system (Mac Apple Silicon or Intel, Windows, Linux) and install it like any app. On Linux, Kiro needs glibc 2.39 or later.
2. Open Kiro and sign in with Google, GitHub, AWS Builder ID or your organization's identity. Sign-in finishes in the browser.
3. If Kiro offers to import your VS Code settings, choose either way.
4. Open a terminal in Kiro from the **Terminal** menu with **New Terminal**, and check:

   ```
   git --version
   node --version
   npm --version
   uv --version
   ```

   On Windows, if `npm --version` says running scripts is disabled, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` and try again.

### 3. Clone this repo and add AgentWorks

[AgentWorks](https://github.com/the-khiem7/AgentWorks) is a `.kiro/` folder of steering and rules that makes Kiro work through a request like a delivery team: it asks, specifies, plans and designs before it codes, and keeps every artifact in `agentworks-docs/`.

```
git clone https://github.com/kenzy-tran/take-ownership-challenge.git take-ownership
git clone https://github.com/the-khiem7/AgentWorks.git agentworks
```

Copy AgentWorks' `.kiro/` into your project. The steering already in `take-ownership/.kiro/steering/` stays.

- Mac and Linux: `cp -R agentworks/.kiro/. take-ownership/.kiro/`
- Windows: `Copy-Item -Recurse -Force agentworks\.kiro\* take-ownership\.kiro\`

Create an empty **public** repo on GitHub, point your clone at it and push:

```
cd take-ownership
git remote set-url origin https://github.com/<you>/take-ownership.git
git add .
git commit -m "Setup: AgentWorks"
git push -u origin main
```

In Kiro, choose **File**, **Open Folder**, pick `take-ownership` (not `agentworks`), and trust the folder when asked.

If you've never used AgentWorks, try it on a tiny request in another folder first, to get used to its questions and approvals.

## Rules

1. The organizers record the start and end times. Only commits between them count.
2. Build in your clone of this repo, with AgentWorks added as in the setup. Don't edit `docs/` or `seed/`.
3. Use Kiro with AgentWorks, and commit `.kiro/` and `agentworks-docs/`.
4. Use the stack and the four commands in `docs/TECH_STACK.md`. Commit often: at least 5 commits during the session, no squashing.
5. Write `SUBMISSION.md` at the repo root: the URL that opens the app, the extras you built, what isn't finished, and any extra setup step.
6. Push to your **public** GitHub repo, then submit through the organizers' form: your name, email and repo link. If you submit more than once, the last one counts.

## Suggested approach: AgentWorks in 90 minutes

AgentWorks runs two phases, **Define** and **Deliver**, and waits for your approval after each stage. To fit in 90 minutes, keep it lean and answer quickly.

| Minutes | AgentWorks stages | You | Commit |
|---|---|---|---|
| 0 - 15 | Workspace Scan, Requirements Analysis, Delivery Planning | Answer its questions with a letter, choose **Lean**, leave addons off, skip optional stages | `Define: requirements and plan` |
| 15 - 25 | Solution Design or Functional Design, if it proposes one | Check the data model and API fit `docs/TECH_STACK.md` | `Define: design` |
| 25 - 70 | Implementation | Approve the plan, then let it build: store, cart, checkout, then admin | `Build: <what you finished>` after each working part |
| 70 - 82 | Build and Verify | Run `npm test`, try the app against the success criteria | `Test: <what you fixed>` |
| 82 - 90 | | Extras if there's time, `SUBMISSION.md`, push | `Deploy: submission` |

### Suggested prompts

Paste them into Kiro's chat and adjust them as you like.

**Start.**

```text
Build the Take Ownership web shop described in docs/requirements.md,
with the stack in docs/TECH_STACK.md, the brand in docs/BRAND.md and the
sample data in seed/seed-products.json.

We have 90 minutes in total, so:
- use the Lean level of detail and leave the addons off,
- run only the stages this needs, as one unit of work,
- build the required part first and leave "Extras, if there's time" out of scope.
```

**At Delivery Planning**, if it plans more than you have time for:

```text
Skip User Stories, Non-Functional Requirements and Infrastructure Design.
The stack is already fixed in docs/TECH_STACK.md.
```

**At Implementation.**

```text
Order the plan as: project skeleton with all four npm commands working, home page,
product page, cart, checkout, admin products, admin orders.
Write the pytest tests for shipping and stock with the code they test.
```

**At Build and Verify.**

```text
Run npm test and fix failures until everything passes.
Then go through each success criterion in docs/requirements.md
and tell me whether it's met, and why not if it isn't.
```

**At the end.**

```text
Write SUBMISSION.md at the repo root with: the URL that opens the app,
the extras built, what isn't finished, and any extra setup step.
```

If time runs short, put success criteria 1, 3, 4 and 5 first.

## Scoring

**Required part: 100 points, pass at 60.**

| Group | Points |
|---|---|
| Runs with `npm install`, `npm run dev`, `npm run seed` | 10 |
| Store: photos, grade, battery, search, filters, product page | 25 |
| Cart and checkout, with the money and stock rules right | 30 |
| Admin: add and edit products, order list | 15 |
| Data kept, tests pass, no console errors, interface follows the brand | 10 |
| AgentWorks artifacts and commit history | 10 |

If the app can't run, only the tests, the AgentWorks artifacts and the commits are scored, up to 13 points.

**Extras: up to 20 bonus points.**

| Feature | Points |
|---|---|
| Sort products by price or by battery | +2 |
| The cart survives a browser refresh | +2 |
| Checkout rejects an invalid phone number (must be exactly 10 digits starting with `0`) or an invalid email, with an error | +2 |
| Delete a product in admin, with confirmation first | +2 |
| Change an order's status in admin | +2 |
| A cancelled order puts its items back in stock | +2 |
| Customers look up their orders by phone number | +3 |
| Admin overview: revenue, number of orders, devices running low | +3 |
| A feature of your own that works | +2 |

Total = required part + bonus. Passing depends on the required part only.

## Credits

The device photos come from Wikimedia Commons, each under its own license listed in [`seed/images/CREDITS.md`](seed/images/CREDITS.md). The cover image is AI-generated. AgentWorks is by its own authors at https://github.com/the-khiem7/AgentWorks.
