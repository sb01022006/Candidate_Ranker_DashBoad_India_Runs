import json
import os

dir_path = '/Users/Syamantak1/.gemini/antigravity/scratch/candidate_ranker/[PUB] India_runs_data_and_ai_challenge/India_runs_data_and_ai_challenge'
jsonl_path = os.path.join(dir_path, 'candidates.jsonl')

print("Scanning for zero duration skills but high proficiency...")
count = 0
results = []

with open(jsonl_path, 'r', encoding='utf-8') as f:
    for line in f:
        if not line.strip():
            continue
        cand = json.loads(line)
        count += 1
        
        cid = cand['candidate_id']
        skills = cand['skills']
        
        expert_zero_dur = []
        for s in skills:
            if s.get('duration_months', -1) == 0 and s.get('proficiency') in ['advanced', 'expert']:
                expert_zero_dur.append(s['name'])
                
        if expert_zero_dur:
            results.append({
                'candidate_id': cid,
                'name': cand['profile']['anonymized_name'],
                'expert_zero_dur_skills': expert_zero_dur
            })

print(f"Processed {count} candidates.")
print(f"Found {len(results)} candidates with zero duration but high proficiency.")
for r in results[:10]:
    print(r)
