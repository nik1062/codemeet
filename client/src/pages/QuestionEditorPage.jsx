import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function QuestionEditorPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('Easy');
  const [starterCode, setStarterCode] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`
        },
        body: JSON.stringify({ title, description, difficulty, starterCode })
      });
      if (res.ok) {
        toast.success('Question created successfully!');
        navigate('/questions');
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to create question');
      }
    } catch (err) {
      toast.error('Error creating question');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 text-white p-8">
      <div className="max-w-2xl mx-auto bg-neutral-800 p-8 rounded-xl">
        <h1 className="text-2xl font-bold mb-6">Create Custom Question</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">Title</label>
            <input type="text" required value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-neutral-700 border border-neutral-600 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">Difficulty</label>
            <select value={difficulty} onChange={e => setDifficulty(e.target.value)} className="w-full bg-neutral-700 border border-neutral-600 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none">
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">Description</label>
            <textarea required value={description} onChange={e => setDescription(e.target.value)} rows="5" className="w-full bg-neutral-700 border border-neutral-600 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">Starter Code (Optional)</label>
            <textarea value={starterCode} onChange={e => setStarterCode(e.target.value)} rows="8" className="w-full bg-neutral-700 border border-neutral-600 rounded-md px-4 py-2 font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-md transition-colors">
            Save Question
          </button>
        </form>
      </div>
    </div>
  );
}
