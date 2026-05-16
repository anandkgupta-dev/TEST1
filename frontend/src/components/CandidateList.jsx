import { User, Mail, Award, BrainCircuit } from 'lucide-react';

const CandidateList = ({ candidates, isAll = false }) => {
  if (!candidates || candidates.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <div style={{ display: 'inline-flex', padding: '1.5rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '50%', marginBottom: '1.5rem' }}>
          <SearchIcon />
        </div>
        <h2>{isAll ? "No Candidates Found" : "No Candidates Matched Yet"}</h2>
        <p>{isAll ? "Add some candidates to your database first." : "Enter your job requirements in the sidebar and hit \"Find Matches\" to see results here."}</p>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
        <Award className="text-primary" />
        {isAll ? "All Candidates" : "Shortlisted Candidates"}
      </h2>
      
      <div className="candidate-grid">
        {candidates.map((candidate, idx) => (
          <div key={idx} className="card candidate-card animate-fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
            
            <div className="candidate-header">
              <div>
                <h3 className="candidate-name" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <User size={18} /> {candidate.name}
                </h3>
                <div className="candidate-email" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <Mail size={14} /> {candidate.email}
                </div>
              </div>
              
              {!isAll && (
                <div 
                  className="score-badge" 
                  style={{ '--score': `${candidate.matchScore || 0}%` }}
                >
                  <span>{Math.round(candidate.matchScore || 0)}</span>
                </div>
              )}
            </div>

            <div style={{ margin: '1rem 0' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                <strong>Experience:</strong> {candidate.experience} years
              </div>
              
              <div style={{ marginTop: '1rem' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Skills:</div>
                <div>
                  {candidate.skills?.map((skill, i) => {
                    const isMatched = candidate.matchedSkills?.some(s => s.toLowerCase() === skill.toLowerCase());
                    return (
                      <span key={i} className={`badge ${isMatched ? 'badge-success' : ''}`}>
                        {skill}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {!isAll && candidate.aiRecommendation && (
              <div className="ai-recommendation" style={{ marginTop: 'auto' }}>
                <h4><BrainCircuit size={14} /> AI Insight</h4>
                {candidate.aiRecommendation}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const SearchIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

export default CandidateList;
