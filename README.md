# ☕ Byte & Brew

**Your daily cup of tech & AI news, summarised by AI and served fresh.**

🌐 **Live:** [byte-and-brew.web.app](https://byte-and-brew.web.app)

Byte & Brew is a fully automated Tech & AI news website. A robot reads 8 trusted news sources three times a day, filters out the noise, and uses Gemini AI to turn each story into a calm one or two sentence summary. Every Sunday, the week's biggest news becomes **The Weekly Brew**, emailed to subscribers. Readers can also **ask the Brew questions** and get answers built only from stories the site has covered, with sources.

It runs entirely on **free plans**: no servers to manage, and not a single cent spent.

![Byte & Brew homepage](docs/screenshots/home.png)

---

## ✨ Features

| | |
|---|---|
| 📰 **Live daily news** | Collected 3× a day from TechCrunch, The Verge, Ars Technica, MIT Technology Review, Hacker News, CNBC and Wired |
| 🤖 **AI summaries** | Gemini rewrites each story in its own words, picks a topic and scores its importance |
| 🧹 **Smart filtering** | Blocks coupon and shopping posts, social media links and rumours, and skips duplicate stories with a focused AI check |
| ⭐ **Top story** | The most important story of the last 24 hours is featured automatically |
| 📬 **The Weekly Brew** | An AI-written weekly issue: drafted on Saturday, emailed every Sunday |
| 💬 **Ask the Brew** | A chat that answers questions using only Byte & Brew stories, always with sources |
| 👤 **Reader accounts** | Google sign-in, saved stories, followed topics and a personal **My Brew** page |
| 🛠️ **Admin dashboard** | Pin, hide or edit stories, edit and publish weekly issues, see subscriber stats |
| 📱 **Responsive** | Designed for phone, tablet and desktop |

<p>
  <img src="docs/screenshots/ask.png" alt="Ask the Brew" width="49%" />
  <img src="docs/screenshots/my-brew.png" alt="My Brew page" width="49%" />
</p>
<p align="center">
  <img src="docs/screenshots/mobile.png" alt="Mobile view" width="30%" />
</p>

---

## ⚙️ How it works

```mermaid
flowchart LR
    A["8 news RSS feeds"] -- "3x a day" --> B["News robot (GitHub Actions)"]
    B -- "filter and summarise" --> C["Gemini AI"]
    C --> D[("Firestore")]
    D --> E["Website (Firebase Hosting)"]
    D -- "Saturday" --> F["Weekly draft robot"]
    F --> G["Gemini AI"]
    G --> D
    D -- "Sunday" --> H["Email robot (Gmail)"]
    H --> I["Subscribers"]
    E -- "question" --> J["Ask the Brew API (Vercel)"]
    J --> D
    J --> K["Gemini AI"]
```

1. **Collect:** a scheduled GitHub Action reads 8 RSS feeds at 7am, 1pm and 7pm (Malaysia time).
2. **Filter:** hard rules remove social media links and shopping/coupon posts before any AI is used.
3. **Summarise:** Gemini picks the real tech news, rewrites titles and summaries, and scores importance.
4. **De-duplicate:** a second, focused Gemini call skips stories that repeat news already on the site.
5. **Serve:** stories are saved to Firestore and appear on the website instantly.
6. **Weekly:** on Saturday night Gemini drafts the weekly issue, and on Sunday morning it is published and emailed.

---

## 🧰 Tech stack

| Area | Tools |
|---|---|
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, React Router |
| **Backend** | Firebase Firestore, Firebase Auth (Google sign-in), Firebase Hosting |
| **AI** | Google Gemini (`@google/genai`), structured JSON output, retries and model fallback |
| **Automation** | GitHub Actions (scheduled robots), Node.js scripts with `tsx` |
| **API** | Vercel serverless function (Ask the Brew) |
| **Email** | Nodemailer + Gmail, with one-click unsubscribe |
| **Design** | Figma (original mockups), Fraunces + Inter fonts |

---

## 🔒 Security

- **Firestore security rules**: anyone can read news, only admins can edit it, and each reader can only see and change **their own** saved stories and topics.
- **Admin access** uses Firebase custom claims, not a hidden page.
- **Secrets** (Gemini key, Firebase service account, Gmail app password) live only in GitHub Secrets and Vercel environment variables, never in the code.
- **Ask the Brew** has rate limits (10 questions per person per day, 300 in total), only accepts requests from this website, stores IP addresses only as one-way hashes, and is protected against prompt injection.

---

## 📁 Project structure

```
byte-and-brew/
├── src/                    # The website (React)
│   ├── components/         # Header, StoryCard, SaveButton, admin panels…
│   ├── pages/              # Home, Weekly, Archive, Ask, My Brew, Admin, About…
│   └── lib/                # Firebase setup, data hooks, user data
├── scripts/                # The robots (Node.js)
│   ├── collect-news.ts     # Daily news robot
│   ├── write-weekly.ts     # Saturday weekly draft
│   ├── send-weekly.ts      # Sunday email
│   ├── send-welcome.ts     # Welcome emails
│   └── lib/                # Gemini, Firebase admin, feeds, filters, de-duplication, email
├── api/ask.ts              # Ask the Brew API (Vercel)
├── .github/workflows/      # Robot schedules
└── firestore.rules         # Database security rules
```

---

## 🚀 Run it locally

```bash
git clone https://github.com/arunraghavan-codewithme/byte-and-brew.git
cd byte-and-brew
npm install
```

Create a `.env.local` file in the project folder:

```bash
# Website (Firebase web config)
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_ASK_API_URL=...

# Robots only (never exposed to the website)
GEMINI_API_KEY=...
GEMINI_MODEL=...
GEMINI_FALLBACK_MODEL=...
GMAIL_USER=...
GMAIL_APP_PASSWORD=...
```

For the robots, also add a Firebase service account key as `service-account.json` (it's git-ignored).

```bash
npm run dev                          # start the website
npx tsx scripts/collect-news.ts      # run the news robot once
npx tsx scripts/test-ask.ts "What happened with AI this week?"
```

---

## 🗺️ What I learned

- Building a full product end to end: design → frontend → database → AI → automation → email → deployment
- Writing reliable AI pipelines: structured outputs, retries, model fallbacks and keeping AI honest with sources
- Securing a real app: Firestore rules, custom claims, rate limiting and keeping secrets out of code
- Running everything for free with scheduled GitHub Actions and serverless functions

---

## 👋 About me

Hi, I'm **Arun**, a software engineering student at Universiti Sains Malaysia (USM). I built Byte & Brew step by step as a personal project to learn by shipping something real.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-arunraghavan05-0A66C2?logo=linkedin)](https://www.linkedin.com/in/arunraghavan05)

If you like it, a ⭐ on this repo would make my day ☕