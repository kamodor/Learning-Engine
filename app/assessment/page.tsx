'use client';

import React, { useState } from 'react';
import { Target, CheckCircle2, AlertTriangle, Activity, BrainCircuit, Loader2, Play, BookOpen } from 'lucide-react';
import { QuestionBank } from '@/components/question-bank';
import { motion } from 'motion/react';
import { usePipeline } from '@/components/pipeline-provider';
import { generateFastTask } from '@/lib/gemini';
import { GoogleGenAI, Type } from '@google/genai';
import { db } from '@/firebase';
import { addDoc, collection } from 'firebase/firestore';
import Markdown from 'react-markdown';

export default function AssessmentPage() {
  const [activeTab, setActiveTab] = useState('quizzes');
  const { state } = usePipeline();
  
  // Quiz Generator State
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [numQuestions, setNumQuestions] = useState(3);
  const [questionType, setQuestionType] = useState('MIXED');
  const [numMultipleChoice, setNumMultipleChoice] = useState(1);
  const [numFillInTheBlank, setNumFillInTheBlank] = useState(1);
  const [numTrueFalse, setNumTrueFalse] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [quizData, setQuizData] = useState<any>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [questionTimes, setQuestionTimes] = useState<Record<number, number>>({});

  // Practical Exercises State
  const [activePracticalExercise, setActivePracticalExercise] = useState('feynman');
  const [practicalInput, setPracticalInput] = useState('');
  const [practicalFeedback, setPracticalFeedback] = useState('');
  const [isEvaluatingPractical, setIsEvaluatingPractical] = useState(false);

  // Scenario-Based State
  const [activeScenario, setActiveScenario] = useState('broken_system');
  const [scenarioInput, setScenarioInput] = useState('');
  const [scenarioFeedback, setScenarioFeedback] = useState('');
  const [isEvaluatingScenario, setIsEvaluatingScenario] = useState(false);

  // Rubric Generator State
  const [rubricTopic, setRubricTopic] = useState('');
  const [rubricContext, setRubricContext] = useState('');
  const [rubricDimensions, setRubricDimensions] = useState(3);
  const [rubricData, setRubricData] = useState<any>(null);
  const [isGeneratingRubric, setIsGeneratingRubric] = useState(false);

  // Timer Effect
  const handleNextQuestion = React.useCallback(() => {
    // Save time
    setQuestionTimes(prev => ({ ...prev, [currentQuestionIndex]: 30 - timeLeft }));
    
    if (currentQuestionIndex < (quizData?.questions?.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setTimeLeft(30); // Reset timer
    } else {
      setShowResults(true);
    }
  }, [currentQuestionIndex, quizData?.questions?.length, timeLeft]);

  React.useEffect(() => {
    if (quizData && !showResults && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !showResults) {
      handleNextQuestion();
    }
  }, [timeLeft, quizData, showResults, handleNextQuestion]);
  const handleGenerateQuiz = async () => {
    let n4Data = '';
    try {
      const parsedState = JSON.parse(state);
      n4Data = parsedState.N4?.output;
    } catch (e) {
      console.error("Failed to parse state", e);
    }

    if (!n4Data) {
      alert('No Synthesis (N4) MASTER_GUIDE found. Please run the Synthesis node first.');
      return;
    }

    setIsGenerating(true);
    setQuizData(null);
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setShowResults(false);
    setTimeLeft(30);
    setQuestionTimes({});

    const totalMixed = numMultipleChoice + numFillInTheBlank + numTrueFalse;
    const totalQuestions = questionType === 'MIXED' ? totalMixed : numQuestions;

    const mixedParams = questionType === 'MIXED' ? `
- Multiple Choice: ${numMultipleChoice}
- Fill-in-the-Blank: ${numFillInTheBlank}
- True/False: ${numTrueFalse}
` : `Question Type: ${questionType} (MULTIPLE_CHOICE, FILL_IN_THE_BLANK, or TRUE_FALSE)`;

    const prompt = `
<system_identity>
You are an expert educational assessor and instructional designer.
Your task is to generate a formative quiz based STRICTLY on the provided MASTER_GUIDE content.
</system_identity>

<quiz_parameters>
Topic Focus: ${topic || 'General overview of the text'}
Difficulty: ${difficulty}
Total Questions: ${totalQuestions}
${mixedParams}
</quiz_parameters>

<source_material>
${n4Data}
</source_material>

<instructions>
1. Generate exactly ${totalQuestions} questions based on the requested types and counts.
2. For MULTIPLE_CHOICE: Provide the question, 4 options (A, B, C, D), the correct answer, and a brief explanation. Ensure distractors represent common misconceptions.
3. For FILL_IN_THE_BLANK: Provide a sentence with a clear blank (____), the correct answer, and a brief explanation.
4. For TRUE_FALSE: Provide a statement, the correct answer (True or False), and a brief explanation.
5. CRITICAL: For ALL explanations, provide detailed context and link to specific sections of the MASTER_GUIDE to correct misconceptions.
</instructions>
`;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, description: "MULTIPLE_CHOICE, FILL_IN_THE_BLANK, or TRUE_FALSE" },
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Only for MULTIPLE_CHOICE" },
                    correctAnswer: { type: Type.STRING },
                    explanation: { type: Type.STRING, description: "Concise feedback that specifically identifies and corrects the misconception, aligning with pedagogical goals. Reference MASTER_GUIDE." }
                  },
                  required: ["type", "question", "correctAnswer", "explanation"]
                }
              }
            },
            required: ["questions"]
          }
        }
      });
      
      if (response.text) {
        const data = JSON.parse(response.text);
        setQuizData(data);
        // Save to Question Bank
        for (const q of data.questions) {
          await addDoc(collection(db, 'question_bank'), {
            ...q,
            topic: topic || 'General',
            difficulty
          });
        }
      } else {
        alert("Failed to generate quiz.");
      }
    } catch (error) {
      console.error('Error generating quiz:', error);
      alert('An error occurred while generating the quiz.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswerSelect = (answer: string) => {
    setUserAnswers(prev => ({ ...prev, [currentQuestionIndex]: answer }));
  };

  const handleEvaluatePractical = async () => {
    let n4Data = '';
    try {
      const parsedState = JSON.parse(state);
      n4Data = parsedState.N4?.output;
    } catch (e) {
      console.error("Failed to parse state", e);
    }

    if (!n4Data) {
      alert('No Synthesis (N4) MASTER_GUIDE found. Please run the Synthesis node first.');
      return;
    }

    if (!practicalInput.trim()) {
      alert('Please provide an input to evaluate.');
      return;
    }

    setIsEvaluatingPractical(true);
    setPracticalFeedback('');

    let exercisePrompt = '';
    if (activePracticalExercise === 'feynman') {
      exercisePrompt = `Evaluate this verbal explanation for jargon reliance, logical gaps, and accuracy based on the MASTER_GUIDE.`;
    } else if (activePracticalExercise === 'data') {
      exercisePrompt = `Evaluate this data manipulation approach based on the MASTER_GUIDE. Check for correct statistical formula or algorithm application.`;
    } else if (activePracticalExercise === 'rhetoric') {
      exercisePrompt = `Evaluate this rhetorical deconstruction based on the MASTER_GUIDE. Check for identification of logical fallacies, biases, and persuasive techniques.`;
    }

    const prompt = `
<system_identity>
You are an expert educational assessor evaluating a practical exercise.
</system_identity>

<exercise_type>
${activePracticalExercise}
</exercise_type>

<source_material>
${n4Data}
</source_material>

<operator_input>
${practicalInput}
</operator_input>

<instructions>
${exercisePrompt}
Provide concise, actionable feedback. Highlight strengths and correct any misconceptions. Format with Markdown.
</instructions>
`;

    try {
      const result = await generateFastTask(prompt);
      setPracticalFeedback(result || 'Failed to generate feedback.');
    } catch (error) {
      console.error('Error generating feedback:', error);
      setPracticalFeedback('An error occurred while generating feedback.');
    } finally {
      setIsEvaluatingPractical(false);
    }
  };

  const handleEvaluateScenario = async () => {
    let n4Data = '';
    try {
      const parsedState = JSON.parse(state);
      n4Data = parsedState.N4?.output;
    } catch (e) {
      console.error("Failed to parse state", e);
    }

    if (!n4Data) {
      alert('No Synthesis (N4) MASTER_GUIDE found. Please run the Synthesis node first.');
      return;
    }

    if (!scenarioInput.trim()) {
      alert('Please provide an input to evaluate.');
      return;
    }

    setIsEvaluatingScenario(true);
    setScenarioFeedback('');

    let scenarioPrompt = '';
    if (activeScenario === 'broken_system') {
      scenarioPrompt = `Evaluate this diagnostic approach based on the MASTER_GUIDE. Check for identification of root causes and systemic flaws.`;
    } else if (activeScenario === 'competing_hypotheses') {
      scenarioPrompt = `Evaluate this hypothesis analysis based on the MASTER_GUIDE. Check for logical consistency and evidence weighting.`;
    } else if (activeScenario === 'crisis_management') {
      scenarioPrompt = `Evaluate this crisis management strategy based on the MASTER_GUIDE. Check for prioritization, risk mitigation, and decision-making under pressure.`;
    }

    const prompt = `
<system_identity>
You are an expert evaluator and critical thinker.
Your task is to evaluate the user's response to a specific scenario based STRICTLY on the provided MASTER_GUIDE content.
</system_identity>

<scenario_instructions>
${scenarioPrompt}
</scenario_instructions>

<user_response>
${scenarioInput}
</user_response>

<master_guide_content>
${n4Data}
</master_guide_content>

Provide constructive, critical feedback. Highlight strengths, weaknesses, and areas for improvement. Format your response using Markdown.
`;

    try {
      const result = await generateFastTask(prompt);
      setScenarioFeedback(result || 'Failed to generate feedback.');
    } catch (error) {
      console.error('Error generating feedback:', error);
      setScenarioFeedback('An error occurred while generating feedback.');
    } finally {
      setIsEvaluatingScenario(false);
    }
  };

  const handleGenerateRubric = async () => {
    let n4Data = '';
    try {
      const parsedState = JSON.parse(state);
      n4Data = parsedState.N4?.output;
    } catch (e) {
      console.error("Failed to parse state", e);
    }

    if (!n4Data) {
      alert('No Synthesis (N4) MASTER_GUIDE found. Please run the Synthesis node first.');
      return;
    }

    setIsGeneratingRubric(true);
    setRubricData(null);

    const prompt = `
<system_identity>
You are an expert educational assessor and instructional designer.
Your task is to generate a detailed evaluation rubric based STRICTLY on the provided MASTER_GUIDE content.
</system_identity>

<rubric_parameters>
Topic: ${rubricTopic || 'General overview of the text'}
Context: ${rubricContext || 'General assessment'}
Dimensions: ${rubricDimensions}
</rubric_parameters>

<source_material>
${n4Data}
</source_material>

<instructions>
1. Generate exactly ${rubricDimensions} dimensions for the rubric.
2. For each dimension, provide:
   - Name
   - Outstanding (4)
   - Proficient (3)
   - Developing (2)
   - Beginning (1)
   - Observable Behaviors (list of 3-5 specific actions)
3. Output as JSON.
</instructions>
`;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              rubric: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    outstanding: { type: Type.STRING },
                    proficient: { type: Type.STRING },
                    developing: { type: Type.STRING },
                    beginning: { type: Type.STRING },
                    observableBehaviors: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["name", "outstanding", "proficient", "developing", "beginning", "observableBehaviors"]
                }
              }
            },
            required: ["rubric"]
          }
        }
      });
      
      if (response.text) {
        setRubricData(JSON.parse(response.text));
      } else {
        alert("Failed to generate rubric.");
      }
    } catch (error) {
      console.error('Error generating rubric:', error);
      alert('An error occurred while generating the rubric.');
    } finally {
      setIsGeneratingRubric(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <header className="border-b border-slate-800 pb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-purple-500/20 rounded-lg">
            <Target className="text-purple-400" size={24} />
          </div>
          <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Assessment Strategy</h1>
        </div>
        <p className="text-slate-400 max-w-2xl">
          Multi-modal evaluation frameworks designed to measure true comprehension, 
          prevent illusion of competence, and adapt to the operator&apos;s cognitive load.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Navigation Tabs */}
          <div className="flex space-x-2 border-b border-slate-800">
            {[
              { id: 'quizzes', label: 'Formative Quizzes', icon: CheckCircle2 },
              { id: 'practical', label: 'Practical Exercises', icon: Activity },
              { id: 'scenario', label: 'Scenario-Based', icon: BrainCircuit },
              { id: 'rubric', label: 'Rubric Generator', icon: Target },
              { id: 'bank', label: 'Question Bank', icon: BookOpen },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-400'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="bg-[#111620] border border-slate-800 rounded-xl p-6 shadow-xl min-h-[400px]">
            {activeTab === 'quizzes' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-slate-200 mb-2">Formative Quizzes (Low-Friction Recall)</h2>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    Designed for rapid, low-stakes retrieval practice. These quizzes are injected immediately 
                    after a learning module to solidify the &quot;forgetting curve&quot; baseline.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div className="p-4 bg-[#0a0d12] border border-slate-800 rounded-lg">
                    <h3 className="text-sm font-bold text-purple-400 mb-1">1. Cloze Deletion (Fill-in-the-blank)</h3>
                    <p className="text-xs text-slate-500">Tests exact terminology and syntax. Best for definitions and formulas.</p>
                  </div>
                  <div className="p-4 bg-[#0a0d12] border border-slate-800 rounded-lg">
                    <h3 className="text-sm font-bold text-purple-400 mb-1">2. Multiple Choice (with Distractors)</h3>
                    <p className="text-xs text-slate-500">Distractors must be common misconceptions (anti-patterns), not random incorrect answers. This diagnoses specific flawed priors.</p>
                  </div>
                  <div className="p-4 bg-[#0a0d12] border border-slate-800 rounded-lg">
                    <h3 className="text-sm font-bold text-purple-400 mb-1">3. Ordering / Sequencing</h3>
                    <p className="text-xs text-slate-500">Operator must drag-and-drop steps into the correct chronological or logical order (e.g., The Scientific Method, or a sorting algorithm).</p>
                  </div>
                </div>

                {/* Custom Quiz Generator */}
                <div className="mt-8 pt-8 border-t border-slate-800">
                  <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                    <BrainCircuit size={18} className="text-purple-400" />
                    Generate Custom Quiz (from N4)
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Topic Focus</label>
                      <input 
                        type="text" 
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Leave blank for general overview"
                        className="w-full bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300 focus:border-purple-500 outline-none"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Difficulty</label>
                      <select 
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        className="w-full bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300 focus:border-purple-500 outline-none"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Question Type</label>
                      <select 
                        value={questionType}
                        onChange={(e) => setQuestionType(e.target.value)}
                        className="w-full bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300 focus:border-purple-500 outline-none"
                      >
                        <option value="MIXED">Mixed (Custom Counts)</option>
                        <option value="MULTIPLE_CHOICE">Multiple Choice Only</option>
                        <option value="FILL_IN_THE_BLANK">Fill in the Blank Only</option>
                        <option value="TRUE_FALSE">True/False Only</option>
                      </select>
                    </div>

                    {questionType === 'MIXED' ? (
                      <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-[#111620] border border-slate-800 rounded-lg">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Multiple Choice Count</label>
                          <input type="number" min="0" max="10" value={numMultipleChoice} onChange={(e) => setNumMultipleChoice(parseInt(e.target.value) || 0)} className="w-full bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300 focus:border-purple-500 outline-none" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Fill-in-the-Blank Count</label>
                          <input type="number" min="0" max="10" value={numFillInTheBlank} onChange={(e) => setNumFillInTheBlank(parseInt(e.target.value) || 0)} className="w-full bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300 focus:border-purple-500 outline-none" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">True/False Count</label>
                          <input type="number" min="0" max="10" value={numTrueFalse} onChange={(e) => setNumTrueFalse(parseInt(e.target.value) || 0)} className="w-full bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300 focus:border-purple-500 outline-none" />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Number of Questions</label>
                        <select 
                          value={numQuestions}
                          onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                          className="w-full bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300 focus:border-purple-500 outline-none"
                        >
                          <option value={3}>3 Questions</option>
                          <option value={5}>5 Questions</option>
                          <option value={10}>10 Questions</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleGenerateQuiz}
                    disabled={isGenerating}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-md text-sm font-bold transition-colors shadow-lg shadow-purple-900/40"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Generating Quiz...
                      </>
                    ) : (
                      <>
                        <Play size={16} />
                        Generate Quiz
                      </>
                    )}
                  </button>

                  {quizData && quizData.questions && quizData.questions.length > 0 && (
                    <div className="mt-8 p-6 bg-[#0a0d12] border border-purple-500/30 rounded-xl">
                      {!showResults ? (
                        <div className="space-y-6">
                          <div className="flex justify-between items-center text-sm text-slate-400">
                            <span>Question {currentQuestionIndex + 1} of {quizData.questions.length}</span>
                            <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-xs font-bold uppercase tracking-wider">
                              {quizData.questions[currentQuestionIndex].type.replace(/_/g, ' ')}
                            </span>
                          </div>
                          
                          <h4 className="text-lg font-medium text-slate-200">
                            {quizData.questions[currentQuestionIndex].question}
                          </h4>

                          <div className="space-y-3">
                            {quizData.questions[currentQuestionIndex].type === 'MULTIPLE_CHOICE' && quizData.questions[currentQuestionIndex].options?.map((option: string, i: number) => (
                              <button
                                key={i}
                                onClick={() => handleAnswerSelect(option)}
                                className={`w-full text-left p-4 rounded-lg border transition-colors ${
                                  userAnswers[currentQuestionIndex] === option
                                    ? 'bg-purple-500/20 border-purple-500 text-purple-100'
                                    : 'bg-[#111620] border-slate-700 text-slate-300 hover:border-slate-500'
                                }`}
                              >
                                {option}
                              </button>
                            ))}

                            {quizData.questions[currentQuestionIndex].type === 'TRUE_FALSE' && ['True', 'False'].map((option: string, i: number) => (
                              <button
                                key={i}
                                onClick={() => handleAnswerSelect(option)}
                                className={`w-full text-left p-4 rounded-lg border transition-colors ${
                                  userAnswers[currentQuestionIndex] === option
                                    ? 'bg-purple-500/20 border-purple-500 text-purple-100'
                                    : 'bg-[#111620] border-slate-700 text-slate-300 hover:border-slate-500'
                                }`}
                              >
                                {option}
                              </button>
                            ))}

                            {quizData.questions[currentQuestionIndex].type === 'FILL_IN_THE_BLANK' && (
                              <input
                                type="text"
                                value={userAnswers[currentQuestionIndex] || ''}
                                onChange={(e) => handleAnswerSelect(e.target.value)}
                                placeholder="Type your answer here..."
                                className="w-full bg-[#111620] border border-slate-700 rounded-lg p-4 text-slate-200 focus:border-purple-500 outline-none"
                              />
                            )}
                          </div>

                          <div className="flex justify-end pt-4">
                            <button
                              onClick={handleNextQuestion}
                              disabled={!userAnswers[currentQuestionIndex]}
                              className="px-6 py-2 bg-slate-100 text-slate-900 font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white transition-colors"
                            >
                              {currentQuestionIndex === quizData.questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-8">
                          <div className="text-center pb-6 border-b border-slate-800">
                            <h3 className="text-2xl font-bold text-slate-100 mb-2">Quiz Results</h3>
                            <p className="text-slate-400">
                              You scored {Object.entries(userAnswers).filter(([idx, ans]) => {
                                const q = quizData.questions[parseInt(idx)];
                                // Simple string match for now, could be improved for fill-in-the-blank
                                return ans.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim() || 
                                       (q.type === 'MULTIPLE_CHOICE' && ans.startsWith(q.correctAnswer));
                              }).length} out of {quizData.questions.length}
                            </p>
                          </div>

                          <div className="space-y-6">
                            {quizData.questions.map((q: any, idx: number) => {
                              const userAnswer = userAnswers[idx] || '';
                              const isCorrect = userAnswer.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim() || 
                                                (q.type === 'MULTIPLE_CHOICE' && userAnswer.startsWith(q.correctAnswer));
                              
                              const timeTaken = questionTimes[idx] || 0;
                              const accuracyPoints = isCorrect ? 100 : 0;
                              const speedPoints = isCorrect ? Math.max(0, 30 - timeTaken) * 2 : 0;
                              const totalPoints = accuracyPoints + speedPoints;
                              
                              return (
                                <div key={idx} className={`p-4 rounded-lg border ${isCorrect ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                                  <div className="flex gap-3 mb-3">
                                    <div className="mt-1">
                                      {isCorrect ? <CheckCircle2 className="text-emerald-400" size={20} /> : <AlertTriangle className="text-red-400" size={20} />}
                                    </div>
                                    <div>
                                      <p className="font-medium text-slate-200 mb-2">{q.question}</p>
                                      <div className="text-sm space-y-1">
                                        <p className="text-slate-400">Your answer: <span className={isCorrect ? 'text-emerald-400' : 'text-red-400'}>{userAnswer}</span></p>
                                        {!isCorrect && <p className="text-slate-400">Correct answer: <span className="text-emerald-400">{q.correctAnswer}</span></p>}
                                        <p className="text-slate-500 text-xs mt-2">Time: {timeTaken}s | Points: {totalPoints}</p>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="mt-4 pt-4 border-t border-slate-800/50 text-sm text-slate-300">
                                    <strong>Explanation:</strong> {q.explanation}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          
                          <div className="flex justify-center pt-4">
                            <button
                              onClick={() => {
                                setQuizData(null);
                                setCurrentQuestionIndex(0);
                                setUserAnswers({});
                                setShowResults(false);
                              }}
                              className="px-6 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors"
                            >
                              Generate Another Quiz
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'practical' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-slate-200 mb-2">Practical Exercises (Applied Synthesis)</h2>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    Moves beyond recall into application. The operator must use the knowledge to manipulate 
                    a system, solve a problem, or generate an artifact.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-[#0a0d12] border border-slate-800 rounded-lg">
                    <h3 className="text-sm font-bold text-emerald-400 mb-1">1. The Feynman Sandbox</h3>
                    <p className="text-xs text-slate-500">Operator must explain the concept in plain text or voice. An LLM evaluator checks for jargon reliance, logical gaps, and accuracy.</p>
                  </div>
                  <div className="p-4 bg-[#0a0d12] border border-slate-800 rounded-lg">
                    <h3 className="text-sm font-bold text-emerald-400 mb-1">2. Data Manipulation Tasks</h3>
                    <p className="text-xs text-slate-500">For Math/Comp modules: Operator is given a raw dataset and must apply the correct statistical formula or algorithm to find the outlier.</p>
                  </div>
                  <div className="p-4 bg-[#0a0d12] border border-slate-800 rounded-lg">
                    <h3 className="text-sm font-bold text-emerald-400 mb-1">3. Rhetorical Deconstruction</h3>
                    <p className="text-xs text-slate-500">For Comm/Rhetoric modules: Operator highlights a provided text, tagging logical fallacies, emotional appeals, and empirical claims.</p>
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-slate-800">
                  <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                    <Activity size={18} className="text-emerald-400" />
                    Run Practical Exercise (from N4)
                  </h3>
                  
                  <div className="space-y-4 mb-6">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Exercise Type</label>
                      <select 
                        value={activePracticalExercise}
                        onChange={(e) => setActivePracticalExercise(e.target.value)}
                        className="w-full bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300 focus:border-emerald-500 outline-none"
                      >
                        <option value="feynman">The Feynman Sandbox</option>
                        <option value="data">Data Manipulation Task</option>
                        <option value="rhetoric">Rhetorical Deconstruction</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Your Input / Explanation</label>
                      <textarea 
                        value={practicalInput}
                        onChange={(e) => setPracticalInput(e.target.value)}
                        placeholder="Enter your explanation, data analysis, or rhetorical breakdown here..."
                        className="w-full h-32 bg-[#0a0d12] border border-slate-800 rounded-md p-3 text-sm text-slate-300 focus:border-emerald-500 outline-none resize-none"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleEvaluatePractical}
                    disabled={isEvaluatingPractical || !practicalInput.trim()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-md text-sm font-bold transition-colors shadow-lg shadow-emerald-900/40"
                  >
                    {isEvaluatingPractical ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Evaluating...
                      </>
                    ) : (
                      <>
                        <Play size={16} />
                        Evaluate Response
                      </>
                    )}
                  </button>

                  {practicalFeedback && (
                    <div className="mt-6 p-6 bg-[#0a0d12] border border-emerald-500/30 rounded-xl">
                      <h4 className="text-sm font-bold text-emerald-400 mb-4 uppercase tracking-wider">Evaluation Feedback</h4>
                      <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-[#111620] prose-pre:border prose-pre:border-slate-800">
                        <Markdown>{practicalFeedback}</Markdown>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'scenario' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-slate-200 mb-2">Scenario-Based (Friction-Lock Testing)</h2>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    The ultimate test of mastery. The operator is placed in a high-context, ambiguous situation 
                    where multiple disciplines intersect.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-[#0a0d12] border border-slate-800 rounded-lg">
                    <h3 className="text-sm font-bold text-orange-400 mb-1">1. The &quot;Broken System&quot; Diagnostic</h3>
                    <p className="text-xs text-slate-500">Operator is presented with a failing system (e.g., an economic policy causing hyperinflation, or a buggy piece of code). They must identify the root cause using cross-disciplinary knowledge.</p>
                  </div>
                  <div className="p-4 bg-[#0a0d12] border border-slate-800 rounded-lg">
                    <h3 className="text-sm font-bold text-orange-400 mb-1">2. Competing Hypotheses</h3>
                    <p className="text-xs text-slate-500">Two experts give conflicting advice on a historical or scientific issue. The operator must evaluate the evidence, identify the cognitive biases of the experts, and propose a test to resolve the conflict.</p>
                  </div>
                  <div className="p-4 bg-[#0a0d12] border border-slate-800 rounded-lg">
                    <h3 className="text-sm font-bold text-orange-400 mb-1">3. Crisis Management Simulation</h3>
                    <p className="text-xs text-slate-500">A time-constrained scenario where the operator must make decisions with incomplete data, balancing ethical, economic, and scientific variables.</p>
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-slate-800">
                  <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                    <BrainCircuit size={18} className="text-orange-400" />
                    Run Scenario Simulation (from N4)
                  </h3>
                  
                  <div className="space-y-4 mb-6">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Scenario Type</label>
                      <select 
                        value={activeScenario}
                        onChange={(e) => setActiveScenario(e.target.value)}
                        className="w-full bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300 focus:border-orange-500 outline-none"
                      >
                        <option value="broken_system">The Broken System Diagnostic</option>
                        <option value="competing_hypotheses">Competing Hypotheses</option>
                        <option value="crisis_management">Crisis Management Simulation</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Your Response / Action Plan</label>
                      <textarea 
                        value={scenarioInput}
                        onChange={(e) => setScenarioInput(e.target.value)}
                        placeholder="Enter your diagnostic, hypothesis analysis, or crisis management strategy here..."
                        className="w-full h-32 bg-[#0a0d12] border border-slate-800 rounded-md p-3 text-sm text-slate-300 focus:border-orange-500 outline-none resize-none"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleEvaluateScenario}
                    disabled={isEvaluatingScenario || !scenarioInput.trim()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-md text-sm font-bold transition-colors shadow-lg shadow-orange-900/40"
                  >
                    {isEvaluatingScenario ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Evaluating...
                      </>
                    ) : (
                      <>
                        <Play size={16} />
                        Evaluate Response
                      </>
                    )}
                  </button>

                  {scenarioFeedback && (
                    <div className="mt-6 p-6 bg-[#0a0d12] border border-orange-500/30 rounded-xl">
                      <h4 className="text-sm font-bold text-orange-400 mb-4 uppercase tracking-wider">Evaluation Feedback</h4>
                      <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-[#111620] prose-pre:border prose-pre:border-slate-800">
                        <Markdown>{scenarioFeedback}</Markdown>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'rubric' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-slate-200 mb-2">Rubric Generator</h2>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    Generate evaluation rubrics based on MASTER_GUIDE content.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Topic</label>
                    <input type="text" value={rubricTopic} onChange={(e) => setRubricTopic(e.target.value)} className="w-full bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300 focus:border-purple-500 outline-none" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Context</label>
                    <input type="text" value={rubricContext} onChange={(e) => setRubricContext(e.target.value)} className="w-full bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300 focus:border-purple-500 outline-none" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Dimensions</label>
                    <input type="number" min="1" max="5" value={rubricDimensions} onChange={(e) => setRubricDimensions(parseInt(e.target.value))} className="w-full bg-[#0a0d12] border border-slate-800 rounded-md p-2 text-sm text-slate-300 focus:border-purple-500 outline-none" />
                  </div>
                </div>

                <button onClick={handleGenerateRubric} disabled={isGeneratingRubric} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-md text-sm font-bold transition-colors">
                  {isGeneratingRubric ? <Loader2 size={16} className="animate-spin" /> : <><Target size={16} /> Generate Rubric</>}
                </button>

                {rubricData && (
                  <div className="mt-8 space-y-6">
                    <table className="w-full border-collapse border border-slate-800 text-xs text-slate-300">
                      <thead>
                        <tr className="bg-[#0a0d12]">
                          <th className="border border-slate-800 p-2">Dimension</th>
                          <th className="border border-slate-800 p-2">Outstanding (4)</th>
                          <th className="border border-slate-800 p-2">Proficient (3)</th>
                          <th className="border border-slate-800 p-2">Developing (2)</th>
                          <th className="border border-slate-800 p-2">Beginning (1)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rubricData.rubric.map((dim: any, i: number) => (
                          <tr key={i} className="hover:bg-slate-800/50">
                            <td className="border border-slate-800 p-2 font-bold">{dim.name}</td>
                            <td className="border border-slate-800 p-2">{dim.outstanding}</td>
                            <td className="border border-slate-800 p-2">{dim.proficient}</td>
                            <td className="border border-slate-800 p-2">{dim.developing}</td>
                            <td className="border border-slate-800 p-2">{dim.beginning}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <button className="w-full px-4 py-2 bg-emerald-600 text-white rounded-md text-sm font-bold">Route to N5 (SWELLER)</button>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'bank' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <h2 className="text-xl font-semibold text-slate-200 mb-2">Question Bank</h2>
                <QuestionBank onSelectQuestions={(questions) => {
                  setQuizData({ questions });
                  setActiveTab('quizzes');
                }} />
              </motion.div>
            )}
          </div>
        </div>

        {/* Sidebar / Meta Strategy */}
        <div className="space-y-6">
          <div className="bg-[#111620] border border-slate-800 rounded-xl p-6 shadow-xl">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle size={18} className="text-yellow-500" />
              <h3 className="text-sm font-bold text-slate-200">The Assessment Loop</h3>
            </div>
            <ul className="space-y-4 relative before:absolute before:inset-y-0 before:left-[11px] before:w-[2px] before:bg-slate-800">
              <li className="relative pl-8">
                <div className="absolute left-0 top-1 w-6 h-6 bg-[#0a0d12] border-2 border-blue-500 rounded-full z-10" />
                <p className="text-xs font-bold text-slate-300">1. Baseline (Pre-test)</p>
                <p className="text-[10px] text-slate-500 mt-1">Identify existing knowledge gaps before module begins.</p>
              </li>
              <li className="relative pl-8">
                <div className="absolute left-0 top-1 w-6 h-6 bg-[#0a0d12] border-2 border-purple-500 rounded-full z-10" />
                <p className="text-xs font-bold text-slate-300">2. Formative (Mid-module)</p>
                <p className="text-[10px] text-slate-500 mt-1">Low-stakes quizzes to ensure immediate comprehension.</p>
              </li>
              <li className="relative pl-8">
                <div className="absolute left-0 top-1 w-6 h-6 bg-[#0a0d12] border-2 border-emerald-500 rounded-full z-10" />
                <p className="text-xs font-bold text-slate-300">3. Summative (Post-module)</p>
                <p className="text-[10px] text-slate-500 mt-1">Practical exercises to test applied synthesis.</p>
              </li>
              <li className="relative pl-8">
                <div className="absolute left-0 top-1 w-6 h-6 bg-[#0a0d12] border-2 border-orange-500 rounded-full z-10" />
                <p className="text-xs font-bold text-slate-300">4. Retention (Spaced)</p>
                <p className="text-[10px] text-slate-500 mt-1">Scenario-based friction locks injected days/weeks later.</p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
