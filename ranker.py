import json
import os
import csv
import re
from datetime import datetime

# Paths
# Paths
base_dir = os.path.dirname(os.path.abspath(__file__))
dir_path = os.path.join(base_dir, '[PUB] India_runs_data_and_ai_challenge', 'India_runs_data_and_ai_challenge')
jsonl_path = os.path.join(dir_path, 'candidates.jsonl')
output_csv_path = os.path.join(base_dir, 'team_perfect.csv')
output_json_path = os.path.join(base_dir, 'top_100_candidates.json')
stats_json_path = os.path.join(base_dir, 'candidate_stats.json')

print("Starting Candidate Ranker...")

# Keywords to match
EMBEDDING_KEYWORDS = ['embedding', 'sentence-transformers', 'sentence transformers', 'bge', 'e5', 'word2vec', 'bert', 'cross-encoder']
VEC_DB_KEYWORDS = ['pinecone', 'weaviate', 'qdrant', 'milvus', 'opensearch', 'elasticsearch', 'faiss', 'chromadb', 'chroma']
EVAL_KEYWORDS = ['ndcg', 'mrr', 'map', 'ranking', 'evaluation', 'ab test', 'a/b test', 'offline-to-online', 'precision', 'recall']
AI_KEYWORDS = ['nlp', 'ml', 'machine learning', 'deep learning', 'pytorch', 'tensorflow', 'scikit-learn', 'transformers', 'fine-tune', 'lora', 'qlora', 'peft', 'xgboost', 'neural']

CONSULTING_COMPANIES = [
    'tcs', 'tata consultancy', 'infosys', 'wipro', 'cognizant', 'accenture', 'capgemini', 
    'hcl', 'tech mahindra', 'mindtree', 'mphasis', 'lnt', 'l&t', 'deloitte', 'ey', 'pwc', 'kpmg'
]

TIER1_CITIES = ['pune', 'noida', 'bangalore', 'bengaluru', 'hyderabad', 'chennai', 'mumbai', 'delhi', 'ncr', 'gurgaon', 'gurugram', 'noida']

def is_honeypot(cand):
    # Honeypot detection
    profile = cand['profile']
    history = cand['career_history']
    skills = cand['skills']
    
    # 1. Zero duration but high proficiency skills
    for s in skills:
        if s.get('duration_months', -1) == 0 and s.get('proficiency') in ['intermediate', 'advanced', 'expert']:
            return True
            
    # 2. Extreme job dates mismatch with duration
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
            if cal_months < 0 or abs(cal_months - dur) > 12:
                return True
        except Exception:
            pass
            
    # 3. Years of experience mismatch
    exp_years = profile.get('years_of_experience', 0)
    total_job_months = sum(job.get('duration_months', 0) for job in history)
    total_job_years = total_job_months / 12.0
    if abs(exp_years - total_job_years) > 5.0 and total_job_years > 0:
        return True
        
    return False

def calculate_score(cand):
    profile = cand['profile']
    history = cand['career_history']
    skills = cand['skills']
    signals = cand['redrob_signals']
    
    score = 0.0
    reasoning_parts = []
    concerns = []
    
    # 1. Experience Score (sweet spot: 5-9 years)
    exp = profile.get('years_of_experience', 0)
    if 5.0 <= exp <= 9.0:
        score += 25.0
        reasoning_parts.append(f"{exp:.1f} years of experience fits the target 5-9 year range.")
    elif 4.0 <= exp < 5.0 or 9.0 < exp <= 12.0:
        score += 18.0
        reasoning_parts.append(f"{exp:.1f} years of experience is close to the target range.")
    elif 3.0 <= exp < 4.0 or 12.0 < exp <= 15.0:
        score += 10.0
        concerns.append(f"Experience ({exp:.1f} years) is slightly outside the target range.")
    else:
        score += 2.0
        concerns.append(f"Experience ({exp:.1f} years) deviates significantly from the target range.")
        
    # 2. Location & Relocation Score (Pune/Noida preferred, Tier-1 Indian cities OK if willing to relocate)
    location = profile.get('location', '').lower()
    country = profile.get('country', '').lower()
    willing_relocate = signals.get('willing_to_relocate', False)
    
    in_target_city = False
    in_tier1_city = False
    
    if 'pune' in location or 'noida' in location:
        in_target_city = True
    else:
        for city in TIER1_CITIES:
            if city in location:
                in_tier1_city = True
                break
                
    is_india = 'india' in country or 'india' in location or any(city in location for city in TIER1_CITIES)
    
    if in_target_city:
        score += 15.0
        reasoning_parts.append(f"Located in target city: {profile['location']}.")
    elif in_tier1_city and willing_relocate:
        score += 12.0
        reasoning_parts.append(f"Located in Tier-1 city ({profile['location']}) and willing to relocate.")
    elif in_tier1_city and not willing_relocate:
        score += 5.0
        concerns.append(f"Located in {profile['location']} but not willing to relocate.")
    elif is_india and willing_relocate:
        score += 8.0
        reasoning_parts.append(f"Located in India ({profile['location']}) and willing to relocate.")
    else:
        score += 1.0
        concerns.append(f"Located in {profile['location']}, relocation not indicated or outside India.")
        
    # 3. Consulting / IT Services Exclusion
    employers = [job.get('company', '').lower() for job in history]
    consulting_jobs_count = 0
    for emp in employers:
        for c in CONSULTING_COMPANIES:
            if c in emp:
                consulting_jobs_count += 1
                break
                
    is_consulting_only = len(employers) > 0 and consulting_jobs_count == len(employers)
    if is_consulting_only:
        score -= 20.0
        concerns.append("Career history consists entirely of IT consulting/services firms.")
    elif consulting_jobs_count > 0:
        score -= 5.0
        reasoning_parts.append("Has some IT consulting background, but also product company experience.")
    else:
        score += 10.0
        reasoning_parts.append("Pure product company background.")
        
    # 4. Job History Title Check (Is candidate a hands-on coder recently?)
    recent_jobs = sorted(history, key=lambda x: x.get('start_date', ''), reverse=True)
    if recent_jobs:
        recent_title = recent_jobs[0].get('title', '').lower()
        if 'architect' in recent_title or 'manager' in recent_title or 'director' in recent_title or 'lead' in recent_title:
            score -= 5.0
            concerns.append(f"Recent title is '{recent_jobs[0].get('title')}', which may indicate a move away from hands-on coding.")
            
    # 5. Technical Skills Scoring
    skills_names = [s['name'].lower() for s in skills]
    career_desc_text = " ".join([job.get('description', '') for job in history]) + " " + profile.get('summary', '') + " " + profile.get('headline', '')
    career_desc_text_lower = career_desc_text.lower()
    
    has_embeddings = False
    has_vecdb = False
    has_eval = False
    has_python = False
    
    embeddings_matches = []
    vecdb_matches = []
    eval_matches = []
    
    for kw in EMBEDDING_KEYWORDS:
        if kw in skills_names or kw in career_desc_text_lower:
            has_embeddings = True
            embeddings_matches.append(kw)
            
    for kw in VEC_DB_KEYWORDS:
        if kw in skills_names or kw in career_desc_text_lower:
            has_vecdb = True
            vecdb_matches.append(kw)
            
    for kw in EVAL_KEYWORDS:
        if kw in skills_names or kw in career_desc_text_lower:
            has_eval = True
            eval_matches.append(kw)
            
    if 'python' in skills_names or 'python' in career_desc_text_lower:
        has_python = True
        
    skills_score = 0.0
    if has_embeddings:
        skills_score += 15.0
    if has_vecdb:
        skills_score += 15.0
    if has_eval:
        skills_score += 15.0
    if has_python:
        skills_score += 5.0
        
    skills_score += min(len(embeddings_matches) * 2.0, 6.0)
    skills_score += min(len(vecdb_matches) * 2.0, 6.0)
    skills_score += min(len(eval_matches) * 2.0, 6.0)
    
    score += skills_score
    
    # Check if keyword stuffer
    skills_in_skills_list = [s['name'].lower() for s in skills]
    unverified_skills = []
    for s in skills_in_skills_list:
        if s in ['nlp', 'pinecone', 'milvus', 'weaviate', 'qdrant', 'elasticsearch', 'faiss', 'embeddings', 'rag', 'llm', 'fine-tuning']:
            if s not in career_desc_text_lower:
                unverified_skills.append(s)
                
    if len(unverified_skills) >= 3:
        score -= 15.0
        concerns.append(f"Multiple AI skills ({', '.join(unverified_skills)}) are listed but not mentioned in job descriptions.")
    
    matched_techs = []
    if has_embeddings: matched_techs.append("embeddings")
    if has_vecdb: matched_techs.append("vector databases")
    if has_eval: matched_techs.append("evaluation frameworks")
    if has_python: matched_techs.append("Python")
    
    if matched_techs:
        reasoning_parts.append(f"Demonstrated experience in {', '.join(matched_techs)}.")
        
    # 6. Behavioral Signals Multipliers
    behavior_mult = 1.0
    
    np_days = signals.get('notice_period_days', 90)
    if np_days <= 30:
        behavior_mult *= 1.1
    elif np_days > 90:
        behavior_mult *= 0.7
        concerns.append(f"Long notice period of {np_days} days.")
        
    last_active = signals.get('last_active_date', '2025-01-01')
    try:
        la_dt = datetime.strptime(last_active, '%Y-%m-%d')
        ref_dt = datetime.strptime('2026-06-15', '%Y-%m-%d')
        inactive_days = (ref_dt - la_dt).days
        if inactive_days > 180:
            behavior_mult *= 0.6
            concerns.append(f"Inactive for {inactive_days // 30} months.")
        elif inactive_days < 30:
            behavior_mult *= 1.05
    except Exception:
        pass
        
    rrr = signals.get('recruiter_response_rate', 0.5)
    behavior_mult *= (0.6 + 0.4 * rrr)
    if rrr < 0.2:
        concerns.append(f"Low recruiter response rate ({rrr:.0%}).")
        
    otw = signals.get('open_to_work_flag', False)
    if otw:
        behavior_mult *= 1.05
    else:
        behavior_mult *= 0.95
        
    final_score = score * behavior_mult
    
    if len(reasoning_parts) >= 2:
        reasoning = f"{reasoning_parts[0]} {reasoning_parts[1]}"
    elif len(reasoning_parts) == 1:
        reasoning = reasoning_parts[0]
    else:
        reasoning = "Has experience in software engineering and AI/ML, with some adjacent skills matching the requirements."
        
    if concerns:
        reasoning += f" Note: {concerns[0]}"
        
    sentences = re.split(r'(?<=[.!?])\s+', reasoning)
    reasoning = " ".join(sentences[:2])
    
    return final_score, reasoning

print("Scanning candidates...")
ranked_pool = []
all_stats = {
    'total_processed': 0,
    'honeypots_detected': 0,
    'locations': {},
    'experience_dist': {
        '<3 years': 0,
        '3-5 years': 0,
        '5-9 years': 0,
        '9-12 years': 0,
        '12+ years': 0
    },
    'average_score': 0.0
}

with open(jsonl_path, 'r', encoding='utf-8') as f:
    for line in f:
        if not line.strip():
            continue
        cand = json.loads(line)
        all_stats['total_processed'] += 1
        
        profile = cand['profile']
        loc = profile.get('location', 'Unknown')
        all_stats['locations'][loc] = all_stats['locations'].get(loc, 0) + 1
        
        exp = profile.get('years_of_experience', 0)
        if exp < 3.0:
            all_stats['experience_dist']['<3 years'] += 1
        elif exp < 5.0:
            all_stats['experience_dist']['3-5 years'] += 1
        elif exp <= 9.0:
            all_stats['experience_dist']['5-9 years'] += 1
        elif exp <= 12.0:
            all_stats['experience_dist']['9-12 years'] += 1
        else:
            all_stats['experience_dist']['12+ years'] += 1
            
        if is_honeypot(cand):
            all_stats['honeypots_detected'] += 1
            continue
            
        final_score, reasoning = calculate_score(cand)
        ranked_pool.append({
            'candidate_id': cand['candidate_id'],
            'name': profile['anonymized_name'],
            'headline': profile['headline'],
            'location': profile['location'],
            'current_company': profile['current_company'],
            'years_of_experience': exp,
            'notice_period_days': cand['redrob_signals'].get('notice_period_days', 90),
            'score': final_score,
            'reasoning': reasoning,
            'full_profile': cand
        })

print(f"Processed {all_stats['total_processed']} candidates.")
print(f"Detected {all_stats['honeypots_detected']} honeypots.")

# Initial sort: score descending, then candidate_id ascending
ranked_pool.sort(key=lambda x: (-x['score'], x['candidate_id']))

# Get top 100
top_100 = ranked_pool[:100]

# Calculate scaled scores
max_score = top_100[0]['score']
min_score = top_100[-1]['score'] if len(top_100) > 1 else 0.0

for cand in top_100:
    raw_score = cand['score']
    if max_score > min_score:
        scaled = 0.4 + 0.59 * (raw_score - min_score) / (max_score - min_score)
    else:
        scaled = 0.99
    # Round to 3 decimals
    cand['scaled_score_rounded'] = round(scaled, 3)

# Now, sort the top 100 by:
# 1. scaled_score_rounded DESCENDING
# 2. candidate_id ASCENDING (so ties in rounded scores are ordered properly)
top_100.sort(key=lambda x: (-x['scaled_score_rounded'], x['candidate_id']))

# Write to CSV in the required format
print(f"Writing top 100 to {output_csv_path}...")
with open(output_csv_path, 'w', encoding='utf-8', newline='') as f:
    writer = csv.writer(f)
    writer.writerow(['candidate_id', 'rank', 'score', 'reasoning'])
    for idx, cand in enumerate(top_100):
        writer.writerow([
            cand['candidate_id'],
            idx + 1,
            cand['scaled_score_rounded'],
            cand['reasoning']
        ])

# Write top 100 JSON for web app use
print(f"Writing top 100 details to {output_json_path}...")
top_100_json_data = []
for idx, cand in enumerate(top_100):
    cand_info = {
        'candidate_id': cand['candidate_id'],
        'rank': idx + 1,
        'score': cand['scaled_score_rounded'],
        'reasoning': cand['reasoning'],
        'name': cand['name'],
        'headline': cand['headline'],
        'location': cand['location'],
        'current_company': cand['current_company'],
        'years_of_experience': cand['years_of_experience'],
        'notice_period_days': cand['notice_period_days'],
        'profile': cand['full_profile']['profile'],
        'career_history': cand['full_profile']['career_history'],
        'skills': cand['full_profile']['skills'],
        'education': cand['full_profile'].get('education', []),
        'redrob_signals': cand['full_profile']['redrob_signals']
    }
    top_100_json_data.append(cand_info)

with open(output_json_path, 'w', encoding='utf-8') as f:
    json.dump(top_100_json_data, f, indent=2)

# Write stats JSON
print(f"Writing stats to {stats_json_path}...")
with open(stats_json_path, 'w', encoding='utf-8') as f:
    json.dump(all_stats, f, indent=2)

print("Ranker run complete!")
