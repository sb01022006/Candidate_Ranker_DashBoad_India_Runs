import json
import os

base_dir = os.path.dirname(os.path.abspath(__file__))
top_json_path = os.path.join(base_dir, 'top_100_candidates.json')
stats_json_path = os.path.join(base_dir, 'candidate_stats.json')
data_js_path = os.path.join(base_dir, 'data.js')

print("Generating updated data.js...")

with open(top_json_path, 'r', encoding='utf-8') as f:
    top_100 = json.load(f)
    
with open(stats_json_path, 'r', encoding='utf-8') as f:
    stats = json.load(f)

# Let's read the job description text to embed it
jd_txt_path = os.path.join(base_dir, '[PUB] India_runs_data_and_ai_challenge', 'India_runs_data_and_ai_challenge', 'job_description.txt')
with open(jd_txt_path, 'r', encoding='utf-8') as f:
    jd_text = f.read()

# Let's read the signals doc text to embed it
signals_txt_path = os.path.join(base_dir, '[PUB] India_runs_data_and_ai_challenge', 'India_runs_data_and_ai_challenge', 'redrob_signals_doc.txt')
with open(signals_txt_path, 'r', encoding='utf-8') as f:
    signals_text = f.read()

# Let's read the submission spec text to embed it
spec_txt_path = os.path.join(base_dir, '[PUB] India_runs_data_and_ai_challenge', 'India_runs_data_and_ai_challenge', 'submission_spec.txt')
with open(spec_txt_path, 'r', encoding='utf-8') as f:
    spec_text = f.read()

# Let's read the sample candidates json
sample_json_path = os.path.join(base_dir, '[PUB] India_runs_data_and_ai_challenge', 'India_runs_data_and_ai_challenge', 'sample_candidates.json')
with open(sample_json_path, 'r', encoding='utf-8') as f:
    sample_candidates = json.load(f)

with open(data_js_path, 'w', encoding='utf-8') as f:
    f.write("// Candidate Intelligence Dashboard Data\n\n")
    f.write("const TOP_100_CANDIDATES = ")
    json.dump(top_100, f, indent=2)
    f.write(";\n\n")
    
    f.write("const SAMPLE_CANDIDATES = ")
    json.dump(sample_candidates, f, indent=2)
    f.write(";\n\n")
    
    f.write("const CANDIDATE_STATS = ")
    json.dump(stats, f, indent=2)
    f.write(";\n\n")
    
    f.write("const JOB_DESCRIPTION_TEXT = ")
    json.dump(jd_text, f)
    f.write(";\n\n")
    
    f.write("const SIGNALS_TEXT = ")
    json.dump(signals_text, f)
    f.write(";\n\n")
    
    f.write("const SUBMISSION_SPEC_TEXT = ")
    json.dump(spec_text, f)
    f.write(";\n")

print(f"data.js regenerated successfully at {data_js_path}!")
