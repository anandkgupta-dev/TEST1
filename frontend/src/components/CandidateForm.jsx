import { useState } from 'react';
import axios from 'axios';
import { UserPlus, CheckCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const CandidateForm = ({ onCandidateAdded }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    skills: '',
    experience: '',
    projectsBio: ''
  });
  const [status, setStatus] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    
    try {
      const payload = {
        ...formData,
        skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
        experience: Number(formData.experience)
      };
      
      await axios.post(`${API_URL}/candidates`, payload);
      setStatus('success');
      setFormData({ name: '', email: '', skills: '', experience: '', projectsBio: '' });
      if (onCandidateAdded) onCandidateAdded();
      
      setTimeout(() => setStatus(null), 3000);
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <UserPlus size={20} className="text-primary" />
        New Candidate Details
      </h3>

      <div className="form-group">
        <label className="form-label">Full Name</label>
        <input 
          type="text" 
          name="name" 
          value={formData.name} 
          onChange={handleChange} 
          className="form-input" 
          required 
          placeholder="e.g. Rahul Sharma"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Email Address</label>
        <input 
          type="email" 
          name="email" 
          value={formData.email} 
          onChange={handleChange} 
          className="form-input" 
          required 
          placeholder="e.g. rahul@example.com"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Skills (comma separated)</label>
        <input 
          type="text" 
          name="skills" 
          value={formData.skills} 
          onChange={handleChange} 
          className="form-input" 
          required 
          placeholder="React, Node.js, MongoDB"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Years of Experience</label>
        <input 
          type="number" 
          name="experience" 
          value={formData.experience} 
          onChange={handleChange} 
          className="form-input" 
          required 
          min="0"
          step="0.5"
          placeholder="2"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Bio / Projects</label>
        <textarea 
          name="projectsBio" 
          value={formData.projectsBio} 
          onChange={handleChange} 
          className="form-textarea" 
          placeholder="Tell us about the candidate's achievements..."
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
        {status === 'loading' ? 'Saving...' : 'Add Candidate'}
      </button>

      {status === 'success' && (
        <div style={{ marginTop: '1rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle size={18} />
          Candidate added successfully!
        </div>
      )}
      {status === 'error' && (
        <div style={{ marginTop: '1rem', color: '#ef4444' }}>
          Error adding candidate. Please try again.
        </div>
      )}
    </form>
  );
};

export default CandidateForm;
