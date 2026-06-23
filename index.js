// Candidate Match Dashboard JavaScript Logic

const EMBEDDING_KEYWORDS = ['embedding', 'sentence-transformers', 'sentence transformers', 'bge', 'e5', 'word2vec', 'bert', 'cross-encoder'];
const VEC_DB_KEYWORDS = ['pinecone', 'weaviate', 'qdrant', 'milvus', 'opensearch', 'elasticsearch', 'faiss', 'chromadb', 'chroma'];
const EVAL_KEYWORDS = ['ndcg', 'mrr', 'map', 'ranking', 'evaluation', 'ab test', 'a/b test', 'offline-to-online', 'precision', 'recall'];
const CONSULTING_COMPANIES = ['tcs', 'tata consultancy', 'infosys', 'wipro', 'cognizant', 'accenture', 'capgemini', 'hcl', 'tech mahindra', 'mindtree', 'mphasis', 'lnt', 'l&t', 'deloitte', 'ey', 'pwc', 'kpmg'];
const TIER1_CITIES = ['pune', 'noida', 'bangalore', 'bengaluru', 'hyderabad', 'chennai', 'mumbai', 'delhi', 'ncr', 'gurgaon', 'gurugram', 'noida'];

let activeDatasetName = 'hackathon';
let activeShortlist = [];
let activeStats = {};
let currentSelectedCandidateId = null;
let filteredCandidates = [];

document.addEventListener('DOMContentLoaded', () => {
  // Initialize navigation tabs
  initTabs();
  
  // Set default dataset as active
  loadDataset('hackathon');
  
  // Render text documents
  renderTextDocs();
  
  // Initialize landing page actions
  initLandingPageActions();
  
  // Start countdown timer
  startCountdown();
  
  // Initialize submissions modal
  initSubmissionsModal();
  
  // Hook up search input
  const searchInput = document.getElementById('candidateSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', filterCandidates);
  }
  
  // Hook up dropdown filters
  const expFilter = document.getElementById('experienceFilter');
  if (expFilter) {
    expFilter.addEventListener('change', filterCandidates);
  }
  
  // Hook up dropdown filters
  const locFilter = document.getElementById('locationFilter');
  if (locFilter) {
    locFilter.addEventListener('change', filterCandidates);
  }

  // Hook up dataset selector
  const datasetSelector = document.getElementById('datasetSelector');
  if (datasetSelector) {
    datasetSelector.addEventListener('change', handleDatasetChange);
  }

  // Hook up custom file upload
  const triggerBtn = document.getElementById('triggerUploadBtn');
  const uploadInput = document.getElementById('datasetUploadInput');
  if (triggerBtn && uploadInput) {
    triggerBtn.addEventListener('click', () => uploadInput.click());
    uploadInput.addEventListener('change', handleFileUpload);
  }

  // Hook up CSV export download button
  const downloadCsvBtn = document.getElementById('downloadCsvBtn');
  if (downloadCsvBtn) {
    downloadCsvBtn.addEventListener('click', (e) => {
      e.preventDefault();
      downloadActiveCSV();
    });
  }
});

// Programmatic tab switching handler
function switchTab(targetTab) {
  const navButtons = document.querySelectorAll('.nav-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  
  navButtons.forEach(b => {
    if (b.getAttribute('data-tab') === targetTab) {
      b.classList.add('active');
    } else {
      b.classList.remove('active');
    }
  });
  
  tabPanes.forEach(pane => {
    if (pane.id === `tab-${targetTab}`) {
      pane.classList.add('active');
    } else {
      pane.classList.remove('active');
    }
  });
  
  if (targetTab === 'dashboard') {
    animateLocationBars();
  }
}

// Tab navigation buttons click listener
function initTabs() {
  const navButtons = document.querySelectorAll('.nav-btn');
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      switchTab(targetTab);
    });
  });
}

// Countdown timer logic
function startCountdown() {
  const targetDate = new Date('2026-07-02T23:59:59+05:30');
  const timerElement = document.getElementById('countdownTimer');
  if (!timerElement) return;

  function update() {
    const now = new Date();
    const diff = targetDate - now;

    if (diff <= 0) {
      timerElement.textContent = '[ Module Closed ]';
      timerElement.style.color = 'var(--text-muted)';
      clearInterval(interval);
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    const dStr = String(days).padStart(2, '0');
    const hStr = String(hours).padStart(2, '0');
    const mStr = String(minutes).padStart(2, '0');
    const sStr = String(seconds).padStart(2, '0');

    timerElement.textContent = `[ Module Closing in : ${dStr}:${hStr}:${mStr}:${sStr} ]`;
  }

  update();
  const interval = setInterval(update, 1000);
}

// Submissions modal backdrop and trigger bindings
function initSubmissionsModal() {
  const modal = document.getElementById('submissionsModal');
  const openBtn = document.getElementById('submissionsModalBtn');
  const closeBtn = document.getElementById('modalCloseBtn');
  const closeActionBtn = document.getElementById('modalCloseBtnAction');
  const backdrop = document.getElementById('modalBackdrop');

  if (!modal) return;

  function openModal() {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (openBtn) openBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (closeActionBtn) closeActionBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}

// Bind landing page navigation helper buttons
function initLandingPageActions() {
  const startBtn = document.getElementById('startDashboardBtn');
  if (startBtn) {
    startBtn.addEventListener('click', () => switchTab('dashboard'));
  }

  const datasetLink = document.getElementById('linkToDataset');
  if (datasetLink) {
    datasetLink.addEventListener('click', () => switchTab('dashboard'));
  }
}

// Handle switching datasets
function handleDatasetChange(e) {
  const dataset = e.target.value;
  const triggerBtn = document.getElementById('triggerUploadBtn');
  const statusText = document.getElementById('uploadStatusText');

  if (dataset === 'upload') {
    triggerBtn.style.display = 'inline-block';
    statusText.textContent = 'Please choose a JSON or JSONL file...';
  } else {
    triggerBtn.style.display = 'none';
    statusText.textContent = '';
    loadDataset(dataset);
  }
}

// Load precomputed or client-ranked dataset
function loadDataset(name) {
  activeDatasetName = name;
  
  if (name === 'hackathon') {
    activeShortlist = [...TOP_100_CANDIDATES];
    activeStats = {
      total_processed: CANDIDATE_STATS.total_processed,
      honeypots_detected: CANDIDATE_STATS.honeypots_detected,
      experience_dist: CANDIDATE_STATS.experience_dist,
      locations: CANDIDATE_STATS.locations
    };
    renderDashboard();
    initCandidateExplorer();
  } else if (name === 'sample') {
    // Rank sample candidates client-side
    const result = rankCandidatesJS(SAMPLE_CANDIDATES);
    activeShortlist = result.shortlist;
    activeStats = calculateStatsFromList(SAMPLE_CANDIDATES, result.honeypotCount);
    renderDashboard();
    initCandidateExplorer();
  }
}

// Handle file upload and run client-side ranker
function handleFileUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const statusText = document.getElementById('uploadStatusText');
  statusText.textContent = `Reading ${file.name}...`;

  const reader = new FileReader();
  reader.onload = function(evt) {
    try {
      const content = evt.target.result.trim();
      let candidates = [];

      // Check if it's a JSON array or a JSONL file
      if (content.startsWith('[')) {
        candidates = JSON.parse(content);
      } else {
        // Parse line-by-line JSONL
        const lines = content.split('\n');
        lines.forEach((line, idx) => {
          if (line.trim()) {
            try {
              candidates.push(JSON.parse(line));
            } catch (err) {
              console.warn(`Line ${idx+1} parsing error:`, err);
            }
          }
        });
      }

      if (!candidates.length) {
        throw new Error("No valid candidate records found in file.");
      }

      statusText.textContent = `Ranking ${candidates.length.toLocaleString()} candidates...`;
      
      // Run ranking in a short timeout to let the UI update
      setTimeout(() => {
        try {
          const result = rankCandidatesJS(candidates);
          activeShortlist = result.shortlist;
          activeStats = calculateStatsFromList(candidates, result.honeypotCount);
          
          statusText.textContent = `Complete! Shortlisted ${activeShortlist.length} matches.`;
          renderDashboard();
          initCandidateExplorer();
        } catch (rankErr) {
          statusText.textContent = `Ranking failed: ${rankErr.message}`;
        }
      }, 50);

    } catch (parseErr) {
      statusText.textContent = `Upload failed: ${parseErr.message}`;
    }
  };
  reader.readAsText(file);
}

// Compute statistics from a custom candidate list
function calculateStatsFromList(candidates, honeypotCount) {
  const locations = {};
  const experience_dist = {
    '<3 years': 0,
    '3-5 years': 0,
    '5-9 years': 0,
    '9-12 years': 0,
    '12+ years': 0
  };

  candidates.forEach(cand => {
    const profile = cand.profile || {};
    const loc = profile.location || 'Unknown';
    locations[loc] = (locations[loc] || 0) + 1;

    const exp = profile.years_of_experience || 0;
    if (exp < 3.0) experience_dist['<3 years']++;
    else if (exp < 5.0) experience_dist['3-5 years']++;
    else if (exp <= 9.0) experience_dist['5-9 years']++;
    else if (exp <= 12.0) experience_dist['9-12 years']++;
    else experience_dist['12+ years']++;
  });

  return {
    total_processed: candidates.length,
    honeypots_detected: honeypotCount,
    experience_dist,
    locations
  };
}

// Render Dashboard statistics & charts
function renderDashboard() {
  // Update totals
  const totalCountEl = document.getElementById('total-processed-count');
  if (totalCountEl) totalCountEl.textContent = activeStats.total_processed.toLocaleString();

  const honeyCountEl = document.getElementById('honeypots-count');
  if (honeyCountEl) honeyCountEl.textContent = activeStats.honeypots_detected.toLocaleString();

  const shortlistCountEl = document.getElementById('shortlist-count');
  if (shortlistCountEl) shortlistCountEl.textContent = activeShortlist.length.toLocaleString();
  
  // Experience Distribution Chart
  const expChartContainer = document.getElementById('experienceChart');
  if (expChartContainer && activeStats.experience_dist) {
    const dist = activeStats.experience_dist;
    const maxVal = Math.max(...Object.values(dist));
    
    let chartHtml = '';
    const labelsOrder = ['<3 years', '3-5 years', '5-9 years', '9-12 years', '12+ years'];
    
    labelsOrder.forEach(label => {
      const val = dist[label] || 0;
      const heightPercent = maxVal > 0 ? (val / maxVal) * 85 : 0;
      
      const isSweetSpot = label === '5-9 years';
      const barStyle = isSweetSpot 
        ? 'background: linear-gradient(to top, var(--primary), var(--secondary)); box-shadow: 0 0 15px rgba(99, 102, 241, 0.4);' 
        : 'background: rgba(255, 255, 255, 0.15);';
        
      chartHtml += `
        <div class="chart-bar-wrapper">
          <div class="chart-bar" style="height: ${heightPercent}%; ${barStyle}">
            <div class="chart-bar-val">${val.toLocaleString()}</div>
          </div>
          <div class="chart-bar-label ${isSweetSpot ? 'font-highlight' : ''}">${label}</div>
        </div>
      `;
    });
    
    expChartContainer.innerHTML = chartHtml;
  }
  
  // Location Bars Chart
  const citiesChartContainer = document.getElementById('citiesChart');
  if (citiesChartContainer && activeStats.locations) {
    const locations = activeStats.locations;
    const sortedLocs = Object.entries(locations)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
      
    const maxVal = sortedLocs[0] ? sortedLocs[0][1] : 1;
    
    let citiesHtml = '';
    sortedLocs.forEach(([city, count]) => {
      citiesHtml += `
        <div class="city-row" data-width="${(count / maxVal) * 100}%">
          <div class="city-name">${city}</div>
          <div class="city-bar-wrapper">
            <div class="city-bar" style="width: 0%"></div>
          </div>
          <div class="city-val">${count.toLocaleString()}</div>
        </div>
      `;
    });
    
    citiesChartContainer.innerHTML = citiesHtml;
    
    setTimeout(animateLocationBars, 100);
  }
}

// Animate location chart progress bars
function animateLocationBars() {
  const cityRows = document.querySelectorAll('.city-row');
  cityRows.forEach(row => {
    const targetWidth = row.getAttribute('data-width');
    const bar = row.querySelector('.city-bar');
    if (bar) {
      bar.style.width = targetWidth;
    }
  });
}

// Load raw docs into details view
function renderTextDocs() {
  const jdContainer = document.getElementById('rawJdDocContainer');
  if (jdContainer && typeof JOB_DESCRIPTION_TEXT !== 'undefined') {
    jdContainer.textContent = JOB_DESCRIPTION_TEXT;
  }
  
  const specContainer = document.getElementById('rawSpecDocContainer');
  if (specContainer && typeof SUBMISSION_SPEC_TEXT !== 'undefined') {
    specContainer.textContent = SUBMISSION_SPEC_TEXT;
  }
}

// Initialize candidate shortlist browser
function initCandidateExplorer() {
  filteredCandidates = [...activeShortlist];
  
  // Render sidebar list
  renderCandidatesList();
  
  // Auto-select first candidate in shortlist
  if (filteredCandidates.length) {
    selectCandidate(filteredCandidates[0].candidate_id);
  } else {
    // Clear details panel
    const detailsContainer = document.getElementById('candidateDetailViewContainer');
    if (detailsContainer) {
      detailsContainer.innerHTML = `
        <div class="no-selection-state">
          <h3>No Shortlisted Candidates</h3>
          <p>This dataset produced no eligible matches for the Senior AI Engineer role.</p>
        </div>
      `;
    }
  }
}

// Render candidate sidebar item list
function renderCandidatesList() {
  const container = document.getElementById('candidatesListContainer');
  if (!container) return;
  
  if (!filteredCandidates.length) {
    container.innerHTML = `
      <div style="padding: 2rem 1rem; text-align: center; color: var(--text-muted); font-size: 0.85rem;">
        No candidates match the active filters.
      </div>
    `;
    return;
  }
  
  let listHtml = '';
  filteredCandidates.forEach(cand => {
    const isSelected = cand.candidate_id === currentSelectedCandidateId;
    const expText = `${cand.years_of_experience.toFixed(1)} yrs exp`;
    const locText = cand.location;
    
    const isLocal = locText.toLowerCase().includes('pune') || locText.toLowerCase().includes('noida');
    const badgeHtml = isLocal 
      ? `<span class="badge badge-success" style="font-size: 0.55rem; padding: 0.1rem 0.3rem; margin-top: 0.15rem; width: fit-content;">Local Match</span>`
      : '';
      
    listHtml += `
      <div class="candidate-item-card ${isSelected ? 'selected' : ''}" data-id="${cand.candidate_id}">
        <div class="cand-item-info">
          <span class="cand-item-name">${cand.name}</span>
          <span class="cand-item-sub">${cand.headline}</span>
          <div style="display: flex; gap: 0.4rem; align-items: center;">
            <span class="cand-item-meta">${expText} • ${locText}</span>
            ${badgeHtml}
          </div>
        </div>
        <div class="cand-item-score-badge">
          <span class="score-num">${cand.score.toFixed(3)}</span>
          <span class="score-rank">Rank ${cand.rank}</span>
        </div>
      </div>
    `;
  });
  
  container.innerHTML = listHtml;
  
  const cards = container.querySelectorAll('.candidate-item-card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      const cid = card.getAttribute('data-id');
      selectCandidate(cid);
    });
  });
}

// Filtering candidates logic
function filterCandidates() {
  const searchInput = document.getElementById('candidateSearchInput');
  const expFilter = document.getElementById('experienceFilter');
  const locFilter = document.getElementById('locationFilter');
  
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const expVal = expFilter ? expFilter.value : 'all';
  const locVal = locFilter ? locFilter.value : 'all';
  
  filteredCandidates = activeShortlist.filter(cand => {
    let matchesText = true;
    if (query) {
      const name = (cand.name || '').toLowerCase();
      const headline = (cand.headline || '').toLowerCase();
      const loc = (cand.location || '').toLowerCase();
      const company = (cand.current_company || '').toLowerCase();
      const skillsMatch = (cand.skills || []).some(s => (s.name || '').toLowerCase().includes(query));
      matchesText = name.includes(query) || headline.includes(query) || loc.includes(query) || company.includes(query) || skillsMatch;
    }
    
    let matchesExp = true;
    const exp = cand.years_of_experience;
    if (expVal === 'target') {
      matchesExp = (exp >= 5.0 && exp <= 9.0);
    } else if (expVal === 'close') {
      matchesExp = (exp >= 4.0 && exp <= 12.0);
    }
    
    let matchesLoc = true;
    const locLower = (cand.location || '').toLowerCase();
    const reloc = cand.redrob_signals.willing_to_relocate;
    if (locVal === 'target') {
      matchesLoc = locLower.includes('pune') || locLower.includes('noida');
    } else if (locVal === 'reloc') {
      matchesLoc = reloc === true || locLower.includes('pune') || locLower.includes('noida');
    }
    
    return matchesText && matchesExp && matchesLoc;
  });
  
  renderCandidatesList();
  
  if (filteredCandidates.length) {
    const isStillFiltered = filteredCandidates.some(c => c.candidate_id === currentSelectedCandidateId);
    if (!isStillFiltered) {
      selectCandidate(filteredCandidates[0].candidate_id);
    }
  } else {
    const detailsContainer = document.getElementById('candidateDetailViewContainer');
    if (detailsContainer) {
      detailsContainer.innerHTML = `
        <div class="no-selection-state">
          <h3>No Matches found</h3>
          <p>Try resetting the search filters in the sidebar list.</p>
        </div>
      `;
    }
  }
}

// Select a candidate
function selectCandidate(cid) {
  currentSelectedCandidateId = cid;
  
  const cards = document.querySelectorAll('.candidate-item-card');
  cards.forEach(card => {
    if (card.getAttribute('data-id') === cid) {
      card.classList.add('selected');
    } else {
      card.classList.remove('selected');
    }
  });
  
  const cand = activeShortlist.find(c => c.candidate_id === cid);
  if (!cand) return;
  
  renderCandidateDetails(cand);
}

// Render detailed view in right panel
function renderCandidateDetails(cand) {
  const container = document.getElementById('candidateDetailViewContainer');
  if (!container) return;
  
  const np = cand.notice_period_days;
  let npBadgeClass = 'badge-success';
  if (np > 60) npBadgeClass = 'badge-danger';
  else if (np > 30) npBadgeClass = 'badge-info';
  
  let skillsHtml = '';
  const skillsList = cand.skills || [];
  skillsList.forEach(s => {
    const durationText = s.duration_months > 0 ? `${(s.duration_months/12).toFixed(1)} yrs` : '0 yrs';
    
    skillsHtml += `
      <div class="skill-card-item">
        <span class="skill-name" title="${s.name}">${s.name}</span>
        <div class="skill-meta">
          <span class="badge ${s.proficiency === 'advanced' || s.proficiency === 'expert' ? 'badge-info' : ''}" style="font-size: 0.6rem; padding: 0.05rem 0.2rem;">${s.proficiency}</span>
          <span>${durationText}</span>
        </div>
      </div>
    `;
  });
  
  let careerHtml = '';
  const historyList = cand.career_history || [];
  historyList.forEach(job => {
    const datesText = `${job.start_date} to ${job.end_date || 'Present'}`;
    const durText = `${(job.duration_months/12).toFixed(1)} years`;
    
    careerHtml += `
      <div class="timeline-item">
        <div class="timeline-dot"></div>
        <div class="timeline-header">
          <div>
            <span class="timeline-title">${job.title}</span>
            <span class="timeline-company"> @ ${job.company}</span>
          </div>
          <span class="timeline-dates">${datesText} (${durText})</span>
        </div>
        <p class="timeline-desc">${job.description}</p>
      </div>
    `;
  });
  
  let eduHtml = '';
  const eduList = cand.education || (cand.profile && cand.profile.education) || (cand.full_profile && cand.full_profile.education) || [];
  eduList.forEach(edu => {
    eduHtml += `
      <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: 6px; padding: 0.85rem 1rem; display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
        <div>
          <span style="font-size: 0.9rem; font-weight: 700; color: var(--text-primary); display: block;">${edu.degree} in ${edu.field_of_study}</span>
          <span style="font-size: 0.8rem; color: var(--text-secondary);">${edu.institution} (${edu.start_year} - ${edu.end_year})</span>
        </div>
        <div>
          <span class="badge ${edu.tier === 'tier_1' ? 'badge-success' : 'badge-info'}" style="text-transform: uppercase;">${edu.tier}</span>
        </div>
      </div>
    `;
  });
  
  const signals = cand.redrob_signals || {};
  const signalsList = [
    { label: 'Profile Completeness', val: `${signals.profile_completeness_score || 0}%`, percent: signals.profile_completeness_score || 0 },
    { label: 'Recruiter Response Rate', val: `${((signals.recruiter_response_rate || 0) * 100).toFixed(0)}%`, percent: (signals.recruiter_response_rate || 0) * 100 },
    { label: 'Avg Response Time', val: `${(signals.avg_response_time_hours || 0).toFixed(1)} hrs`, percent: Math.max(100 - ((signals.avg_response_time_hours || 0) / 24) * 10, 5) },
    { label: 'Interview Attendance', val: `${((signals.interview_completion_rate || 0) * 100).toFixed(0)}%`, percent: (signals.interview_completion_rate || 0) * 100 },
    { label: 'Offer Acceptance Rate', val: signals.offer_acceptance_rate >= 0 ? `${(signals.offer_acceptance_rate * 100).toFixed(0)}%` : 'No Offers', percent: signals.offer_acceptance_rate >= 0 ? signals.offer_acceptance_rate * 100 : 0 },
    { label: 'GitHub Activity Score', val: signals.github_activity_score >= 0 ? `${signals.github_activity_score.toFixed(0)}/100` : 'No GitHub', percent: signals.github_activity_score >= 0 ? signals.github_activity_score : 0 }
  ];
  
  let signalsHtml = '';
  signalsList.forEach(sig => {
    signalsHtml += `
      <div class="signal-metric-box">
        <span class="sig-label">${sig.label}</span>
        <span class="sig-value">${sig.val}</span>
        <div class="sig-bar-container">
          <div class="sig-bar" style="width: ${sig.percent}%"></div>
        </div>
      </div>
    `;
  });
  
  container.innerHTML = `
    <div class="profile-header-card">
      <div class="profile-main-info">
        <h2>${cand.name}</h2>
        <div class="profile-headline">${cand.headline}</div>
        <div class="profile-basic-tags">
          <span class="tag-item font-highlight">${cand.years_of_experience.toFixed(1)} Years Exp</span>
          <span class="tag-item">${cand.location}</span>
          <span class="tag-item">Notice Period: <strong class="${npBadgeClass === 'badge-danger' ? 'text-danger' : npBadgeClass === 'badge-success' ? 'text-success' : 'text-primary'}">${np} days</strong></span>
          <span class="tag-item">${signals.open_to_work_flag ? '🟢 Open to Work' : '⚪ Active Browser'}</span>
        </div>
      </div>
      
      <div class="profile-score-display">
        <div class="large-score-box">
          <span class="score-val">${cand.score.toFixed(3)}</span>
          <span class="score-lbl">Match Score</span>
        </div>
        <div class="large-score-box">
          <span class="score-val" style="color: var(--secondary)">#${cand.rank}</span>
          <span class="score-lbl">Platform Rank</span>
        </div>
      </div>
    </div>
    
    <div class="reasoning-panel">
      <h3>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-cpu" viewBox="0 0 16 16" style="color: var(--secondary)">
          <path d="M5 0a.5.5 0 0 1 .5.5V2h1V.5a.5.5 0 0 1 1 0V2h1V.5a.5.5 0 0 1 1 0V2h1V.5a.5.5 0 0 1 1 0V2h1V.5a.5.5 0 0 1 1 0V2A2.5 2.5 0 0 1 14 4.5h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14A2.5 2.5 0 0 1 11.5 14v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14A2.5 2.5 0 0 1 2 11.5H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2A2.5 2.5 0 0 1 4.5 2V.5A.5.5 0 0 1 5 0zm-.5 3A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13h7a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 11.5 3h-7zM5 5h6v6H5V5z"/>
        </svg>
        Match Reasoning & AI Evaluation
      </h3>
      <p>${cand.reasoning}</p>
    </div>
    
    <h3 class="detail-section-title">Behavioral Signals Envelope</h3>
    <div class="signals-grid-wrapper">
      ${signalsHtml}
    </div>
    
    <h3 class="detail-section-title">Verified Skills Inventory</h3>
    <div class="skills-grid">
      ${skillsHtml}
    </div>
    
    <h3 class="detail-section-title">Career History & Project Descriptions</h3>
    <div class="timeline-list">
      ${careerHtml}
    </div>
    
    ${eduHtml ? '<h3 class="detail-section-title">Academic Credentials</h3>' + eduHtml : ''}
  `;
}

// Client-side Javascript implementation of our scoring model
function isHoneypotJS(cand) {
  const profile = cand.profile || {};
  const history = cand.career_history || [];
  const skills = cand.skills || [];
  
  // 1. Zero duration expert skills
  for (let s of skills) {
    if (s.duration_months === 0 && (s.proficiency === 'intermediate' || s.proficiency === 'advanced' || s.proficiency === 'expert')) {
      return true;
    }
  }
  
  // 2. Dates mismatch
  for (let job of history) {
    const start = job.start_date;
    const end = job.end_date;
    const dur = job.duration_months;
    
    try {
      const startDt = new Date(start);
      const endDt = end ? new Date(end) : new Date('2026-06-15');
      
      const calMonths = (endDt.getFullYear() - startDt.getFullYear()) * 12 + (endDt.getMonth() - startDt.getMonth());
      if (calMonths < 0 || Math.abs(calMonths - dur) > 12) {
        return true;
      }
    } catch (e) {}
  }
  
  // 3. Years of experience mismatch
  const expYears = profile.years_of_experience || 0;
  const totalJobMonths = history.reduce((sum, job) => sum + (job.duration_months || 0), 0);
  const totalJobYears = totalJobMonths / 12.0;
  if (Math.abs(expYears - totalJobYears) > 5.0 && totalJobYears > 0) {
    return true;
  }
  
  return false;
}

function calculateScoreJS(cand) {
  const profile = cand.profile || {};
  const history = cand.career_history || [];
  const skills = cand.skills || [];
  const signals = cand.redrob_signals || {};
  
  let score = 0.0;
  let reasoningParts = [];
  let concerns = [];
  
  // 1. Experience Score (5-9 yrs)
  const exp = profile.years_of_experience || 0;
  if (exp >= 5.0 && exp <= 9.0) {
    score += 25.0;
    reasoningParts.push(`${exp.toFixed(1)} years of experience fits the target 5-9 year range.`);
  } else if ((exp >= 4.0 && exp < 5.0) || (exp > 9.0 && exp <= 12.0)) {
    score += 18.0;
    reasoningParts.push(`${exp.toFixed(1)} years of experience is close to the target range.`);
  } else if ((exp >= 3.0 && exp < 4.0) || (exp > 12.0 && exp <= 15.0)) {
    score += 10.0;
    concerns.push(`Experience (${exp.toFixed(1)} years) is slightly outside the target range.`);
  } else {
    score += 2.0;
    concerns.push(`Experience (${exp.toFixed(1)} years) deviates significantly from the target range.`);
  }
  
  // 2. Location & Relocation
  const location = (profile.location || '').toLowerCase();
  const country = (profile.country || '').toLowerCase();
  const willingRelocate = signals.willing_to_relocate === true;
  
  let inTargetCity = location.includes('pune') || location.includes('noida');
  let inTier1City = false;
  for (let city of TIER1_CITIES) {
    if (location.includes(city)) {
      inTier1City = true;
      break;
    }
  }
  
  let isIndia = country.includes('india') || location.includes('india') || inTier1City;
  
  if (inTargetCity) {
    score += 15.0;
    reasoningParts.push(`Located in target city: ${profile.location}.`);
  } else if (inTier1City && willingRelocate) {
    score += 12.0;
    reasoningParts.push(`Located in Tier-1 city (${profile.location}) and willing to relocate.`);
  } else if (inTier1City && !willingRelocate) {
    score += 5.0;
    concerns.push(`Located in ${profile.location} but not willing to relocate.`);
  } else if (isIndia && willingRelocate) {
    score += 8.0;
    reasoningParts.push(`Located in India (${profile.location}) and willing to relocate.`);
  } else {
    score += 1.0;
    concerns.push(`Located in ${profile.location}, relocation not indicated or outside India.`);
  }
  
  // 3. Consulting Exclusion
  const employers = history.map(job => (job.company || '').toLowerCase());
  let consultingJobsCount = 0;
  for (let emp of employers) {
    for (let c of CONSULTING_COMPANIES) {
      if (emp.includes(c)) {
        consultingJobsCount++;
        break;
      }
    }
  }
  
  const isConsultingOnly = employers.length > 0 && consultingJobsCount === employers.length;
  if (isConsultingOnly) {
    score -= 20.0;
    concerns.push("Career history consists entirely of IT consulting/services firms.");
  } else if (consultingJobsCount > 0) {
    score -= 5.0;
    reasoningParts.push("Has some IT consulting background, but also product company experience.");
  } else {
    score += 10.0;
    reasoningParts.push("Pure product company background.");
  }
  
  // 4. Job History Title Check
  const sortedJobs = [...history].sort((a, b) => (b.start_date || '').localeCompare(a.start_date || ''));
  if (sortedJobs.length > 0) {
    const recentTitle = (sortedJobs[0].title || '').toLowerCase();
    if (recentTitle.includes('architect') || recentTitle.includes('manager') || recentTitle.includes('director') || recentTitle.includes('lead')) {
      score -= 5.0;
      concerns.push(`Recent title is '${sortedJobs[0].title}', which may indicate a move away from hands-on coding.`);
    }
  }
  
  // 5. Tech Skills
  const skillsNames = skills.map(s => (s.name || '').toLowerCase());
  const careerDescText = (history.map(job => job.description || '').join(' ') + ' ' + (profile.summary || '') + ' ' + (profile.headline || '')).toLowerCase();
  
  let hasEmbeddings = false;
  let hasVecdb = false;
  let hasEval = false;
  let hasPython = false;
  
  let embeddingsMatches = [];
  let vecdbMatches = [];
  let evalMatches = [];
  
  for (let kw of EMBEDDING_KEYWORDS) {
    if (skillsNames.includes(kw) || careerDescText.includes(kw)) {
      hasEmbeddings = true;
      embeddingsMatches.push(kw);
    }
  }
  
  for (let kw of VEC_DB_KEYWORDS) {
    if (skillsNames.includes(kw) || careerDescText.includes(kw)) {
      hasVecdb = true;
      vecdbMatches.push(kw);
    }
  }
  
  for (let kw of EVAL_KEYWORDS) {
    if (skillsNames.includes(kw) || careerDescText.includes(kw)) {
      hasEval = true;
      evalMatches.push(kw);
    }
  }
  
  if (skillsNames.includes('python') || careerDescText.includes('python')) {
    hasPython = true;
  }
  
  let skillsScore = 0.0;
  if (hasEmbeddings) skillsScore += 15.0;
  if (hasVecdb) skillsScore += 15.0;
  if (hasEval) skillsScore += 15.0;
  if (hasPython) skillsScore += 5.0;
  
  skillsScore += Math.min(embeddingsMatches.length * 2.0, 6.0);
  skillsScore += Math.min(vecdbMatches.length * 2.0, 6.0);
  skillsScore += Math.min(evalMatches.length * 2.0, 6.0);
  
  score += skillsScore;
  
  // Stuffer penalty
  let unverifiedSkills = [];
  for (let s of skillsNames) {
    if (['nlp', 'pinecone', 'milvus', 'weaviate', 'qdrant', 'elasticsearch', 'faiss', 'embeddings', 'rag', 'llm', 'fine-tuning'].includes(s)) {
      if (!careerDescText.includes(s)) {
        unverifiedSkills.push(s);
      }
    }
  }
  
  if (unverifiedSkills.length >= 3) {
    score -= 15.0;
    concerns.push(`Multiple AI skills (${unverifiedSkills.join(', ')}) are listed but not mentioned in job descriptions.`);
  }
  
  let matchedTechs = [];
  if (hasEmbeddings) matchedTechs.push("embeddings");
  if (hasVecdb) matchedTechs.push("vector databases");
  if (hasEval) matchedTechs.push("evaluation frameworks");
  if (hasPython) matchedTechs.push("Python");
  
  if (matchedTechs.length > 0) {
    reasoningParts.push(`Demonstrated experience in ${matchedTechs.join(', ')}.`);
  }
  
  // 6. Behavioral Multipliers
  let behaviorMult = 1.0;
  const np = signals.notice_period_days || 90;
  if (np <= 30) {
    behaviorMult *= 1.1;
  } else if (np > 90) {
    behaviorMult *= 0.7;
    concerns.push(`Long notice period of ${np} days.`);
  }
  
  const lastActive = signals.last_active_date || '2025-01-01';
  try {
    const laDt = new Date(lastActive);
    const refDt = new Date('2026-06-15');
    const inactiveDays = (refDt - laDt) / (1000 * 60 * 60 * 24);
    if (inactiveDays > 180) {
      behaviorMult *= 0.6;
      concerns.push(`Inactive for ${Math.floor(inactiveDays / 30)} months.`);
    } else if (inactiveDays < 30) {
      behaviorMult *= 1.05;
    }
  } catch (e) {}
  
  const rrr = signals.recruiter_response_rate || 0.5;
  behaviorMult *= (0.6 + 0.4 * rrr);
  if (rrr < 0.2) {
    concerns.push(`Low recruiter response rate (${(rrr * 100).toFixed(0)}%).`);
  }
  
  const otw = signals.open_to_work_flag === true;
  if (otw) {
    behaviorMult *= 1.05;
  } else {
    behaviorMult *= 0.95;
  }
  
  const finalScore = score * behaviorMult;
  
  let reasoning = '';
  if (reasoningParts.length >= 2) {
    reasoning = `${reasoningParts[0]} ${reasoningParts[1]}`;
  } else if (reasoningParts.length === 1) {
    reasoning = reasoningParts[0];
  } else {
    reasoning = "Has experience in software engineering and AI/ML, with some adjacent skills matching the requirements.";
  }
  
  if (concerns.length > 0) {
    reasoning += ` Note: ${concerns[0]}`;
  }
  
  const sentences = reasoning.split(/(?<=[.!?])\s+/);
  reasoning = sentences.slice(0, 2).join(' ');
  
  return { finalScore, reasoning };
}

function rankCandidatesJS(candidates) {
  let ranked = [];
  let honeypotCount = 0;
  
  candidates.forEach(cand => {
    if (isHoneypotJS(cand)) {
      honeypotCount++;
      return;
    }
    
    const { finalScore, reasoning } = calculateScoreJS(cand);
    ranked.push({
      candidate_id: cand.candidate_id,
      name: cand.profile.anonymized_name,
      headline: cand.profile.headline,
      location: cand.profile.location,
      current_company: cand.profile.current_company,
      years_of_experience: cand.profile.years_of_experience,
      notice_period_days: cand.redrob_signals.notice_period_days,
      score: finalScore,
      reasoning: reasoning,
      full_profile: cand
    });
  });
  
  // Sort raw scores descending, candidate_id ascending
  ranked.sort((a, b) => b.score - a.score || a.candidate_id.localeCompare(b.candidate_id));
  
  const topCount = Math.min(ranked.length, 100);
  let shortlist = ranked.slice(0, topCount);
  
  if (shortlist.length > 0) {
    const maxScore = shortlist[0].score;
    const minScore = shortlist[shortlist.length - 1].score;
    
    shortlist.forEach(cand => {
      let scaled = 0.99;
      if (maxScore > minScore) {
        scaled = 0.4 + 0.59 * (cand.score - minScore) / (maxScore - minScore);
      }
      cand.scaled_score_rounded = Math.round(scaled * 1000) / 1000;
    });
    
    // Sort by rounded score descending, candidate_id ascending
    shortlist.sort((a, b) => b.scaled_score_rounded - a.scaled_score_rounded || a.candidate_id.localeCompare(b.candidate_id));
  }
  
  return {
    shortlist: shortlist.map((c, idx) => ({
      candidate_id: c.candidate_id,
      rank: idx + 1,
      score: c.scaled_score_rounded,
      reasoning: c.reasoning,
      name: c.name,
      headline: c.headline,
      location: c.location,
      current_company: c.current_company,
      years_of_experience: c.years_of_experience,
      notice_period_days: c.notice_period_days,
      profile: c.full_profile.profile,
      career_history: c.full_profile.career_history,
      skills: c.full_profile.skills,
      education: c.full_profile.education || [],
      redrob_signals: c.full_profile.redrob_signals
    })),
    honeypotCount,
    totalProcessed: candidates.length
  };
}

// Download dynamic CSV based on active ranked list
function downloadActiveCSV() {
  if (!activeShortlist.length) {
    alert("No shortlisted candidates available to export!");
    return;
  }
  
  let csvRows = ["candidate_id,rank,score,reasoning"];
  activeShortlist.forEach(c => {
    let escapedReasoning = (c.reasoning || '').replace(/"/g, '""');
    csvRows.push(`${c.candidate_id},${c.rank},${c.score.toFixed(3)},"${escapedReasoning}"`);
  });
  
  const csvContent = csvRows.join("\n");
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `team_perfect_${activeDatasetName}_submission.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
