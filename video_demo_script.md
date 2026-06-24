# Video Demo Script: Redrob AI Candidate Match & Intelligence Platform

This script is designed for a **2.5 to 3-minute screen-share walkthrough** of your hackathon submission. Follow the visual cues to match what's on your screen with what you say.

---

## 🎙️ Section 1: Introduction & Problem Statement
* **Duration**: 0:00 - 0:30 (30 seconds)
* **Visuals**: Open the browser showing the landing tab of the dashboard at your live GitHub Pages URL: `https://sb01022006.github.io/Candidate_Ranker_DashBoad_India_Runs/`. Hover your mouse over the header and title.

> **What to Say**:
> "Hi everyone, I'm Syamantak, representing Team **CodeMasters**. Today, I'm excited to present our submission for the Redrob Data & AI Challenge: the **Redrob AI Candidate Discovery & Ranking Platform**.
> 
> Recruiters go through hundreds of profiles and still often miss the right person—not because the talent isn't there, but because traditional keyword filters can't see what actually matters. 
> 
> To solve this, we built an AI system that ranks candidates the way a great recruiter would—not by matching keywords, but by actually understanding who fits the role. Our multi-dimensional offline pipeline analyzes the full picture—evaluating career history, verified skills, and platform engagement—while filtering out suspicious profiles or 'honeypots' with 100% precision."

---

## 🎙️ Section 2: The Interactive Web Dashboard
* **Duration**: 0:30 - 1:15 (45 seconds)
* **Visuals**: Scroll down the main Dashboard tab to show the global statistics (100k pool, 65 honeypots blocked, 100 shortlist size). Hover over the "Experience Distribution" chart and the "Top Talent Locations" progress bars.

> **What to Say**:
> "Let's start with our interactive web dashboard, hosted live on GitHub Pages. The interface uses a clean, modern glassmorphic theme. 
> 
> Here on the main screen, we can see the global candidate pool metrics. Our backend successfully processed the entire pool of **100,000 candidates** and instantly isolated **65 honeypots** with impossible timelines. 
> 
> Below that, recruiters can see at a glance the overall experience distribution of the pool—highlighting our target 5-to-9 years experience sweet-spot—alongside the talent location breakdown across Tier-1 cities in India."

---

## 🎙️ Section 3: Shortlist Explorer & Deep Profile Match
* **Duration**: 1:15 - 2:00 (45 seconds)
* **Visuals**: Click on the **"Top 100 Matches"** tab. Use the search bar to type a name or skill, use the filters dropdowns, and click on the rank 1 candidate (Aarav Agarwal) to load his detailed profile. Scroll through the profile details, pointing out the match score, reasoning text, behavioral signals bars, and verified timeline.

> **What to Say**:
> "If we transition to the **Top 100 Matches** tab, we can browse the final ranked shortlist. Recruiters can search by name, current company, or city, and filter by target experience brackets and relocation willingness.
> 
> Selecting a candidate loads their complete profile. On the right, our system displays a scaled **Match Score** and a **Factual Match Reasoning** justification. The reasoning is generated dynamically from actual profile facts, completely preventing LLM hallucinations.
> 
> Recruiters can review the candidate's **Behavioral Signals Envelope**—which includes profile completeness, recruiter response rate, and active history—followed by their verified skills inventory and full career timeline."

---

## 🎙️ Section 4: Backend Pipeline & Performance
* **Duration**: 2:00 - 2:40 (40 seconds)
* **Visuals**: Switch your screen to your code editor or terminal. Open the `ranker.py` script briefly, then run the validation script in terminal:
  `python3 validate_submission.py team_perfect.csv`
  Show the output "Submission is valid."

> **What to Say**:
> "Now let's talk about the engine under the hood. To ensure production scalability, our backend ranker is built in pure Python with zero external API dependencies, allowing it to run fully offline.
> 
> Our scoring engine combines a Heuristic Core (evaluating experience, location, and technical stack fit) with a **Behavioral Multiplier Envelope** and a **Keyword-Stuffer Penalty**. It also screens out timeline collisions and zero-duration skill frauds.
> 
> In terms of benchmarks, our CPU-only script processes all **100,000 profiles in just 12.8 seconds** using only **~220 MB of RAM**, making it extremely light and fast. As you can see in the terminal, our final output `team_perfect.csv` is validated and 100% compliant."

---

## 🎙️ Section 5: Outro & Submission Assets
* **Duration**: 2:40 - 3:00 (20 seconds)
* **Visuals**: Switch back to the browser. Click the **"Submissions"** button in the top-right header to show the submissions modal containing the GitHub repo URL and status.

> **What to Say**:
> "To wrap up, clicking on the **Submissions** tab in the header displays our finalized hackathon metadata—including our contact details, GitHub repository link, and direct CSV download. 
> 
> We have delivered a complete, working, and reproducible AI matching solution that bridges the gap between what a job description says and what a candidate actually brings to the table. Thank you!"
