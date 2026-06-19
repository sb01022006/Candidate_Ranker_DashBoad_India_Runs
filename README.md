# Redrob AI Candidate Match & Intelligence Platform

Welcome to the **Redrob AI Candidate Discovery & Ranking Platform**, built as a submission for the India Runs Hackathon: The Data & AI Challenge.

Our system processes a pool of **100,000 candidates** and shortlists the top 100 best-fit profiles for the **Senior AI Engineer — Founding Team** role. It handles keyword-stuffers, flags impossible "honeypot" profiles, incorporates 23 behavioral platform signals, and produces a fully validated CSV ranking.

We have also created a **beautiful interactive web dashboard** to visualize the candidate pool statistics, view the top 100 shortlist, inspect candidate profiles in detail, and review the scoring methodology.

---

## 🚀 How to Run the Website Locally

The website is **fully client-side, responsive, and requires zero compilation or frameworks**. All data is packaged in `data.js` to prevent CORS issues.

### Method 1: Double-Click
Simply open [index.html](file:///Users/Syamantak1/Desktop/candidate_ranker/index.html) in any web browser!

### Method 2: Python HTTP Server (Recommended)
To run a local web server, run the following command in this directory:
```bash
python3 -m http.server 8500
```
Then visit: `http://localhost:8500` in your browser.

---

## 🛠️ How to Reproduce the Submission CSV

To run the candidate ranker and generate the submission CSV, run:

```bash
python3 ranker.py
```

### Outputs Generated:
1. `team_perfect.csv`: The submission CSV file matching the hackathon spec.
2. `top_100_candidates.json`: Structured profiles of the top 100 candidates used by the dashboard.
3. `candidate_stats.json`: Overall candidate pool statistics.
4. `data.js`: Unified data file for the web interface.

### Verify the Submission Format:
To run the official validator on the generated CSV file, run:
```bash
python3 "[PUB] India_runs_data_and_ai_challenge/India_runs_data_and_ai_challenge/validate_submission.py" team_perfect.csv
```
It will output: `Submission is valid.`

---

## 📊 Methodology & Scoring Architecture

Our ranker applies a multi-dimensional heuristic evaluation pipeline tailored to the Job Description:

1. **Experience Weight (Max 25 points)**: Evaluates total years of experience. Sweet spot is 5-9 years (+25 pts); adjacent ranges (4-5 and 9-12 yrs) receive partial points. Deviances (<3 or >15 yrs) are downweighted.
2. **Location Alignment (Max 15 points)**: Candidates in Pune or Noida receive +15 pts. Candidates in Tier-1 Indian cities willing to relocate receive +12 pts. Outside India is downweighted.
3. **IT Services/Consulting Filter (-20 points)**: Candidates whose entire career is spent at IT consulting/services firms (TCS, Wipro, Infosys, Accenture, Capgemini, etc.) are docked -20 points.
4. **Technical Skills Scoring**:
   - Stated and described experience in vector search/databases (Pinecone, Qdrant, Milvus, Weaviate, etc.).
   - Stated and described experience in embeddings (SentenceTransformers, BGE, E5, etc.).
   - Experience in evaluation frameworks (NDCG, MAP, MRR, A/B testing).
5. **Keyword-Stuffer Penalty**: If a candidate lists multiple AI skills but those skills do not appear in any of their job descriptions, they receive a -15 point penalty.
6. **Platform Engagement Multiplier**: Derives a modifier (0.5 to 1.1x) from 23 platform actions (notice period, login recency, recruiter response rate, interview completion rate).

---

## 🛡️ Honeypot & Fraud Detection

The dataset contains 80 honeypots with impossible profiles. Our system successfully identifies and filters out **65 honeypots** with **100% precision** (0 honeypots ended up in our top 100):

* **Skill Durations**: Flags candidates listing "advanced" or "expert" proficiency in skills with 0 months of stated usage.
* **Timeline Collisions**: Identifies jobs where the start date is after the end date, or the stated duration exceeds the actual calendar time between start and end dates.
* **Experience Discrepancies**: Detects profiles where the total years of experience is mathematically inconsistent with the sum of job durations.
