import json
import os
from datetime import datetime

dir_path = '/Users/Syamantak1/.gemini/antigravity/scratch/candidate_ranker/[PUB] India_runs_data_and_ai_challenge/India_runs_data_and_ai_challenge'
jsonl_path = os.path.join(dir_path, 'candidates.jsonl')

print("Scanning all candidates for anomalies...")
count = 0
anomalies = []

with open(jsonl_path, 'r', encoding='utf-8') as f:
    for line in f:
        if not line.strip():
            continue
        cand = json.loads(line)
        count += 1
        
        cid = cand['candidate_id']
        profile = cand['profile']
        history = cand['career_history']
        skills = cand['skills']
        signals = cand['redrob_signals']
        
        # Check 1: Skills with 0 duration but high proficiency
        zero_dur_skills = []
        for s in skills:
            if s.get('duration_months', 0) == 0 and s.get('proficiency') in ['intermediate', 'advanced']:
                zero_dur_skills.append(s['name'])
        
        # Check 2: Job dates mismatch with duration
        date_mismatch = False
        for job in history:
            start = job['start_date']
            end = job['end_date']
            dur = job['duration_months']
            
            try:
                start_dt = datetime.strptime(start, '%Y-%m-%d')
                if end:
                    end_dt = datetime.strptime(end, '%Y-%m-%d')
                else:
                    end_dt = datetime.strptime('2026-06-15', '%Y-%m-%d')
                
                cal_months = (end_dt.year - start_dt.year) * 12 + (end_dt.month - start_dt.month)
                # If duration is negative or start date is after end date
                if cal_months < 0:
                    date_mismatch = True
                # If there's an extreme discrepancy
                if abs(cal_months - dur) > 12:
                    date_mismatch = True
            except Exception as e:
                pass
                
        # Check 3: Years of experience mismatch
        exp_years = profile.get('years_of_experience', 0)
        total_job_months = sum(job.get('duration_months', 0) for job in history)
        total_job_years = total_job_months / 12.0
        exp_mismatch = False
        if abs(exp_years - total_job_years) > 5.0 and total_job_years > 0:
            exp_mismatch = True
            
        if zero_dur_skills or date_mismatch or exp_mismatch:
            anomalies.append({
                'candidate_id': cid,
                'name': profile['anonymized_name'],
                'zero_dur_skills': zero_dur_skills,
                'date_mismatch': date_mismatch,
                'exp_mismatch': exp_mismatch,
                'exp_years': exp_years,
                'total_job_years': total_job_years
            })

print(f"Processed {count} candidates.")
print(f"Found {len(anomalies)} candidates with anomalies in the whole dataset.")
print("Sample anomalies:")
for a in anomalies[:10]:
    print(a)
