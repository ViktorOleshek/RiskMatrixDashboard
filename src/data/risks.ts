export interface Risk {
  category: string;
  risk: string;
  probability: number;
  impact: number;
  totalRiskScore: number;
  mitigationStrategy: string;
  owner: string;
  status: string;
  comments: string;
}

export const risksData: Risk[] = [
  {
    category: "Business/Schedule",
    risk: "Delays in securing music licensing agreements blocking catalog acquisition and MVP launch",
    probability: 4,
    impact: 5,
    totalRiskScore: 20,
    mitigationStrategy: "Start licensing negotiations 6+ months before launch; engage licensing agents (CD Baby, DistroKid, Pex); negotiate with multiple label tiers; use MLC blanket license; establish fallback catalog",
    owner: "Viktor Oleshek",
    status: "OPEN",
    comments: "Licensing negotiations 3-6 weeks (registered) to 3-6 months (unregistered); major labels 3-12+ months. Must start immediately."
  },
  {
    category: "Technical",
    risk: "Search index/caching issues delaying music discovery as catalog grows",
    probability: 4,
    impact: 4,
    totalRiskScore: 16,
    mitigationStrategy: "Use scalable search backend (e.g., Elasticsearch); implement incremental indexing; shard indices by genre/region; monitor query latency and index size",
    owner: "Ivan Misarosh",
    status: "OPEN",
    comments: "Setup monitoring alerts. Test with 500k+ tracks. Index bloat directly impacts search UX."
  },
  {
    category: "Technical",
    risk: "Poor adaptive streaming on slow/flaky networks causing buffering and playback failures",
    probability: 4,
    impact: 4,
    totalRiskScore: 16,
    mitigationStrategy: "Use CDN/distributed edge servers; simulate poor connectivity (3G/4G/LTE); implement hybrid ABR (buffer-based + throughput-based); robust error fallback and caching",
    owner: "Ivan Misarosh",
    status: "OPEN",
    comments: "Edge network tests required. Real network variance differs from lab tests. Affects core streaming value."
  },
  {
    category: "Technical",
    risk: "Playback engine latency or instability under peak concurrent streams",
    probability: 3,
    impact: 5,
    totalRiskScore: 15,
    mitigationStrategy: "Profile playback code for bottlenecks; run load & stress tests at 10x projected concurrent users; optimize for mobile hardware; implement audio buffer underrun detection",
    owner: "Ivan Misarosh",
    status: "OPEN",
    comments: "Benchmark core streaming flows before MVP launch. Audio glitches are highly visible and cause immediate churn."
  },
  {
    category: "Technical",
    risk: "Unknown bottleneck component post-launch: one microservice becomes critical point of failure under real user load",
    probability: 3,
    impact: 5,
    totalRiskScore: 15,
    mitigationStrategy: "Implement distributed tracing (Jaeger/DataDog); pre-launch comprehensive load testing; establish runbooks for each service; implement feature flags for graceful degradation",
    owner: "Ivan Misarosh",
    status: "OPEN",
    comments: "Real user patterns differ from load tests. Post-launch response plan: identify bottleneck within 24h, scale within 48h."
  },
  {
    category: "Compliance/Business",
    risk: "Royalty tracking and metadata accuracy failure due to incomplete stream logs",
    probability: 3,
    impact: 5,
    totalRiskScore: 15,
    mitigationStrategy: "Log all stream events (start, pause, seek, completion) with user ID, track ID, timestamp, bitrate, duration; use distributed tracing; implement reconciliation checks",
    owner: "Ivan Misarosh",
    status: "OPEN",
    comments: "Critical for artist payment. PRO payouts take 6-9 months; incorrect reporting triggers disputes and legal liability."
  },
  {
    category: "Legal/Compliance",
    risk: "Licensing compliance violations from metadata inconsistencies or missing attribution data",
    probability: 3,
    impact: 5,
    totalRiskScore: 15,
    mitigationStrategy: "Validate all metadata (artist, writer, label, ISRC code, duration) before ingestion; schedule periodic audits with rights holders",
    owner: "Viktor Oleshek",
    status: "OPEN",
    comments: "License agreements are strict. Gaps trigger disputes and legal/financial penalties. Non-negotiable compliance requirement."
  },
  {
    category: "Quality",
    risk: "Insufficient coverage for compatibility across different versions of mobile OSes (iOS/Android)",
    probability: 3,
    impact: 4,
    totalRiskScore: 12,
    mitigationStrategy: "Maintain matrix of supported OS versions and device models; automate smoke testing on CI/CD for each platform version; test on legacy and modern devices",
    owner: "Max Biloivanenko",
    status: "OPEN",
    comments: "Early expand testing to key device targets. Device fragmentation is major challenge. Coverage gaps cause support burden."
  },
  {
    category: "Technical / Personalization",
    risk: "Recommendation engine accuracy degradation: low precision/recall causing poor recommendations and user disengagement",
    probability: 4,
    impact: 4,
    totalRiskScore: 16,
    mitigationStrategy: "Track Precision@K, Recall@K, NDCG metrics; set baselines before launch (Precision@10 ≥80%); implement daily monitoring dashboard; A/B test algorithm changes; quarterly retraining; explicit user feedback loop; address popularity bias to ensure 70% diverse recommendations",
    owner: "Ivan Misarosh",
    status: "OPEN",
    comments: "Recommendation quality is core value proposition. Poor accuracy directly causes Week 2-4 churn. Requires continuous ML monitoring post-launch. Data sparsity is acute risk for startup."
  },
  {
    category: "Technical",
    risk: "Audio codec compatibility issues across diverse platforms and devices (iOS, Android, web)",
    probability: 3,
    impact: 4,
    totalRiskScore: 12,
    mitigationStrategy: "Standardize on AAC at multiple bitrates (128/192/256 kbps); add fallback support for MP3; test across iOS, Android",
    owner: "Ivan Misarosh",
    status: "OPEN",
    comments: "AAC has best compatibility/quality ratio. MP3 fallback essential. Codec selection determines which users can play music."
  },
  {
    category: "Legal/Compliance",
    risk: "Failure to implement DRM per licensing regulations",
    probability: 2,
    impact: 5,
    totalRiskScore: 10,
    mitigationStrategy: "Select approved DRM provider early (Widevine, FairPlay, PlayReady); integrate license server with high-availability setup; validate device support matrix; implement automated compliance audits",
    owner: "Viktor Oleshek",
    status: "OPEN",
    comments: "Regular legal compliance checks required. DRM licensing server failures directly impact playback. Key rotation timing critical."
  },
  {
    category: "Release/Business",
    risk: "App store/Google Play review blocking release (unexpected compliance issue)",
    probability: 2,
    impact: 5,
    totalRiskScore: 10,
    mitigationStrategy: "Pre-review app against latest store guidelines monthly; conduct internal compliance audit 2 weeks before submission; plan for staged rollouts; have escalation path with app store support",
    owner: "Roman Marushko",
    status: "OPEN",
    comments: "Monitor guideline changes constantly. Store rejections directly delay MVP launch. Plan for 1-2 week review time."
  },
  {
    category: "Legal/Compliance",
    risk: "Geographic licensing restrictions preventing playback in target markets",
    probability: 3,
    impact: 3,
    totalRiskScore: 9,
    mitigationStrategy: "Verify geographic coverage for each license agreement; track territory restrictions per track; implement server-side geo-blocking; negotiate multi-territory licenses upfront",
    owner: "Viktor Oleshek",
    status: "OPEN",
    comments: "Many independent labels only grant US rights. Multi-territory licensing adds 2-4 months negotiation. Plan region-specific availability."
  },
  {
    category: "Quality",
    risk: "Bluetooth incompatibility with older headphones",
    probability: 2,
    impact: 2,
    totalRiskScore: 4,
    mitigationStrategy: "Test with legacy Bluetooth versions (3.0+); maintain device compatibility matrix; implement fallback for older codecs; document supported Bluetooth versions",
    owner: "Max Biloivanenko",
    status: "OPEN",
    comments: "Low priority but affects older user segment. Defer to post-MVP phase if time-constrained. Low business impact."
  }
];

// Group risks by category for breakdown chart
export const getRisksByCategory = () => {
  const grouped: { [key: string]: Risk[] } = {};
  risksData.forEach(risk => {
    if (!grouped[risk.category]) {
      grouped[risk.category] = [];
    }
    grouped[risk.category].push(risk);
  });
  return grouped;
};

// Get risk levels for breakdown
export const getRiskLevelCounts = () => {
  const categories = Object.keys(getRisksByCategory());
  const result: { [key: string]: { low: number; medium: number; high: number } } = {};
  
  categories.forEach(cat => {
    result[cat] = { low: 0, medium: 0, high: 0 };
    getRisksByCategory()[cat].forEach(risk => {
      if (risk.totalRiskScore <= 6) result[cat].low++;
      else if (risk.totalRiskScore <= 12) result[cat].medium++;
      else result[cat].high++;
    });
  });
  
  return result;
};
