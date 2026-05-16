import { useState } from 'react';
import axios from 'axios';
import { Search, Zap } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const JobMatchForm = ({ onShortlist }) => {
  const [formData, setFormData] = useState({
    requiredSkills: '',
    minExperience: ''
  });
  const [loading, setLoading] = useState(false);
  const [useAI, setUseAI] = useState(true);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleMatch = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const payload = {
        requiredSkills: formData.requiredSkills.split(',').map(s => s.trim()).filter(s => s),
        minExperience: Number(formData.minExperience)
      };
      
      const endpoint = useAI ? '/ai/shortlist' : '/match';
      const response = await axios.post(`${API_URL}${endpoint}`, payload);
      
      onShortlist(response.data);
    } catch (err) {
      console.error(err);
      alert('Error fetching matches. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleMatch}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Search size={20} className="text-primary" />
        Job Requirements
      </h3>

      <div className="form-group">
        <label className="form-label">Required Skills (comma separated)</label>
        <input 
          type="text" 
          name="requiredSkills" 
          value={formData.requiredSkills} 
          onChange={handleChange} 
          className="form-input" 
          required 
          placeholder="React, Node.js, AWS"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Minimum Experience (Years)</label>
        <input 
          type="number" 
          name="minExperience" 
          value={formData.minExperience} 
          onChange={handleChange} 
          className="form-input" 
          required 
          min="0"
          step="0.5"
          placeholder="1"
        />
      </div>

      <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '2rem', marginBottom: '2rem' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: useAI ? 'var(--accent)' : 'var(--text-muted)' }}>
          <input 
            type="checkbox" 
            checked={useAI} 
            onChange={() => setUseAI(!useAI)} 
            style={{ width: '18px', height: '18px', accentColor: 'var(--accent)' }}
          />
          <Zap size={18} />
          Use AI OpenRouter Matching
        </label>
      </div>

      <button type="submit" className={useAI ? "btn btn-accent" : "btn btn-primary"} disabled={loading}>
        {loading ? 'Analyzing Candidates...' : 'Find Matches'}
      </button>
    </form>
  );
};

export default JobMatchForm;
