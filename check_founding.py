import json
import os
from datetime import datetime

dir_path = '/Users/Syamantak1/.gemini/antigravity/scratch/candidate_ranker/[PUB] India_runs_data_and_ai_challenge/India_runs_data_and_ai_challenge'
jsonl_path = os.path.join(dir_path, 'candidates.jsonl')

company_founding_years = {
    'openai': 2015,
    'pinecone': 2019,
    'weaviate': 2019,
    'qdrant': 2021,
    'chroma': 2022,
    'langchain': 2022,
    'hugging face': 2016,
    'huggingface': 2016,
    'redrob': 2023
}

print("Scanning for company founding year mismatches...")
count = 0
mismatches = []

with open(jsonl_path, 'r', encoding='utf-8') as f:
    for line in f:
        if not line.strip():
            continue
        cand = json.loads(line)
        count += 1
        
        cid = cand['candidate_id']
        history = cand['career_history']
        
        for job in history:
            company = job['company'].lower()
            start_date = job['start_date']
            try:
                start_year = datetime.strptime(start_date, '%Y-%m-%d').year
                for comp_name, founding_year in company_founding_years.items():
                    if comp_name in company:
                        if start_year < founding_year:
                            mismatches.append({
                                'candidate_id': cid,
                                'company': job['company'],
                                'start_date': start_date,
                                'founding_year': founding_year
                            })
                            break
            except Exception as e:
                pass

print(f"Processed {count} candidates.")
print(f"Found {len(mismatches)} founding year mismatches.")
for m in mismatches[:10]:
    print(m)
