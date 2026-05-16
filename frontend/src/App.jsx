import { useState, useEffect } from 'react';
import axios from 'axios';
import CandidateForm from './components/CandidateForm';
import JobMatchForm from './components/JobMatchForm';
import CandidateList from './components/CandidateList';
import ChatBot from './components/ChatBot';
import { Users, Briefcase, BotMessageSquare } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function App() {
  const [activeTab, setActiveTab] = useState('match');
  const [shortlistedCandidates, setShortlistedCandidates] = useState([]);
  const [allCandidates, setAllCandidates] = useState([]);

  const fetchCandidates = async () => {
    try {
      const response = await axios.get(`${API_URL}/candidates`);
      setAllCandidates(response.data);
    } catch (err) {
      console.error('Error fetching candidates:', err);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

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
              <div 
                className={`tab ${activeTab === 'chat' ? 'active' : ''}`}
                onClick={() => setActiveTab('chat')}
              >
                <BotMessageSquare size={18} style={{ marginBottom: '-3px', marginRight: '5px', display: 'inline' }} />
                AI Assistant
              </div>
            </div>

            {activeTab === 'add' ? (
              <CandidateForm onCandidateAdded={fetchCandidates} />
            ) : activeTab === 'match' ? (
              <JobMatchForm onShortlist={setShortlistedCandidates} />
            ) : null}
          </div>
        </aside>

        <main className="content animate-fade-in" style={{ animationDelay: '0.2s' }}>
          {activeTab === 'match' && (
            <CandidateList candidates={shortlistedCandidates} />
          )}
          {activeTab === 'chat' && (
            <ChatBot />
          )}
          {activeTab === 'add' && (
            <CandidateList candidates={allCandidates} isAll={true} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
