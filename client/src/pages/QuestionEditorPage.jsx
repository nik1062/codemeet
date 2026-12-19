import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AppNavbar from '../components/Layout/AppNavbar';
import apiClient from '../api/client';

export default function QuestionEditorPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('Easy');
  const [starterCode, setStarterCode] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/questions', { title, description, difficulty, starterCode });
      toast.success('Question created successfully!');
      navigate('/questions');
    } catch (err) {
      toast.error(err.message || 'Failed to create question');
    }
  };

  return (
    <div className="min-h-screen bg-plaster text-ink-black">
      <AppNavbar />
      <div className="max-w-2xl mx-auto p-8">
        <button onClick={() => navigate('/questions')} className="btn-ghost bg-signal-white mb-6">
          <ArrowLeft size={16} /> Back to Questions
        </button>

        <div className="bg-signal-white border border-bone p-8 rounded-card-lg shadow-subtle-2">
          <span className="mono-meta-label">Question Authoring</span>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.035em] text-onyx mt-1 mb-6">
            Create Custom Question
          </h1>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-ink-black mb-1.5">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-signal-white border border-cloud rounded-input px-4 py-2.5 text-ink-black focus:border-signal-blue outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink-black mb-1.5">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full bg-signal-white border border-cloud rounded-input px-4 py-2.5 text-ink-black focus:border-signal-blue outline-none"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink-black mb-1.5">Description</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="5"
                className="w-full bg-signal-white border border-cloud rounded-input px-4 py-2.5 text-ink-black focus:border-signal-blue outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink-black mb-1.5">Starter Code (Optional)</label>
              <textarea
                value={starterCode}
                onChange={(e) => setStarterCode(e.target.value)}
                rows="8"
                className="w-full bg-mist border border-cloud rounded-input px-4 py-2.5 font-mono text-sm text-onyx focus:border-signal-blue outline-none"
              />
            </div>
            <button type="submit" className="btn-primary w-full justify-center py-3">
              Save Question
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
