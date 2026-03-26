'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/firebase';
import { collection, query, getDocs, where } from 'firebase/firestore';
import { Search, Filter, CheckSquare, Square } from 'lucide-react';

interface Question {
  id: string;
  type: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  topic: string;
  difficulty: string;
}

export function QuestionBank({ onSelectQuestions }: { onSelectQuestions: (questions: Question[]) => void }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<Set<string>>(new Set());
  const [topicFilter, setTopicFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      setIsLoading(true);
      const q = query(collection(db, 'question_bank'));
      const querySnapshot = await getDocs(q);
      const fetchedQuestions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Question));
      setQuestions(fetchedQuestions);
      setIsLoading(false);
    };
    fetchQuestions();
  }, []);

  const toggleQuestionSelection = (id: string) => {
    const newSelected = new Set(selectedQuestions);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedQuestions(newSelected);
  };

  const filteredQuestions = questions.filter(q => 
    (topicFilter === '' || q.topic === topicFilter) &&
    (difficultyFilter === '' || q.difficulty === difficultyFilter)
  );

  const handleGenerateCustomQuiz = () => {
    const selected = questions.filter(q => selectedQuestions.has(q.id));
    onSelectQuestions(selected);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <input 
          type="text" 
          placeholder="Filter by topic..." 
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300"
        />
        <select 
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          className="bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300"
        >
          <option value="">All Difficulties</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      <div className="space-y-2">
        {filteredQuestions.map(q => (
          <div key={q.id} className="flex items-start gap-2 p-3 bg-[#0a0d12] border border-slate-800 rounded-lg">
            <button onClick={() => toggleQuestionSelection(q.id)}>
              {selectedQuestions.has(q.id) ? <CheckSquare className="text-purple-400" /> : <Square className="text-slate-500" />}
            </button>
            <div className="text-sm text-slate-300">
              <p className="font-medium">{q.question}</p>
              <p className="text-xs text-slate-500">{q.topic} | {q.difficulty}</p>
            </div>
          </div>
        ))}
      </div>

      <button 
        onClick={handleGenerateCustomQuiz}
        className="w-full bg-purple-600 text-white rounded-md p-2 text-sm font-bold"
      >
        Generate Quiz from Selected ({selectedQuestions.size})
      </button>
    </div>
  );
}
