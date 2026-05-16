import { useState } from 'react';
import CandidateForm from './components/CandidateForm';
import JobMatchForm from './components/JobMatchForm';
import CandidateList from './components/CandidateList';
import { Users, Briefcase } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('match');
  const [shortlistedCandidates, setShortlistedCandidates] = useState([]);

  return (
    <div className="app-container">
      <header className="header animate-fade-in">
        <h1>AI-Powered Candidate Shortlisting</h1>
        <p>Smart, efficient, and precise recruitment powered by OpenRouter AI</p>
      </header>

      <div className="main-content">
        <aside className="sidebar animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="card">
            <div className="tabs">
              <div 
                className={`tab ${activeTab === 'match' ? 'active' : ''}`}
                onClick={() => setActiveTab('match')}
              >
                <Briefcase size={18} style={{ marginBottom: '-3px', marginRight: '5px', display: 'inline' }} />
                Find Match
              </div>
              <div 
                className={`tab ${activeTab === 'add' ? 'active' : ''}`}
                onClick={() => setActiveTab('add')}
              >
                <Users size={18} style={{ marginBottom: '-3px', marginRight: '5px', display: 'inline' }} />
                Add Talent
              </div>
            </div>

            {activeTab === 'add' ? (
              <CandidateForm />
            ) : (
              <JobMatchForm onShortlist={setShortlistedCandidates} />
            )}
          </div>
        </aside>

        <main className="content animate-fade-in" style={{ animationDelay: '0.2s' }}>
          {activeTab === 'match' && (
            <CandidateList candidates={shortlistedCandidates} />
          )}
          {activeTab === 'add' && (
            <div className="card" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                <Users size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <h2>Candidate Management</h2>
                <p>Fill out the form to add a new candidate to the database.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
