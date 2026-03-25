/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  UploadCloud, 
  FileText, 
  BarChart3, 
  Settings, 
  Cpu, 
  Plus,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  BookOpen,
  BrainCircuit,
  Trophy,
  Clock,
  Search,
  MessageSquare,
  Send,
  Sparkles,
  Zap,
  Image as ImageIcon,
  Layers,
  Wand2,
  Play,
  RotateCcw,
  Youtube,
  Mic,
  Volume2,
  Gamepad2,
  Heart,
  Shield,
  Sword,
  Target,
  Flame,
  ArrowRight,
  GraduationCap,
  Briefcase,
  ExternalLink,
  Save,
  FileEdit
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { io, Socket } from 'socket.io-client';
import { 
  StudyMaterial, 
  MockTest, 
  PerformanceStat, 
  Question, 
  Flashcard, 
  ConceptImage, 
  RecommendedVideo, 
  GameChallenge, 
  PlayerStats, 
  PredictedQuestion,
  Scholarship,
  ScholarshipApplication
} from './types';
import { GoogleGenAI, Modality, Type } from "@google/genai";

interface Message {
  role: 'user' | 'model';
  text: string;
}

// Mock Data
const INITIAL_MATERIALS: StudyMaterial[] = [
  { 
    id: '1', 
    name: 'AI_Textbook_Unit1-5.pdf', 
    type: 'pdf', 
    size: '4.2 MB', 
    status: 'processed', 
    keywords: ['attention', 'transformers', 'bert'], 
    topics: ['NLP Fundamentals', 'Deep Learning'],
    content: "The Transformer is a deep learning model that adopts the mechanism of self-attention, differentially weighting the significance of each part of the input data. It is used primarily in the fields of natural language processing (NLP) and computer vision (CV). Like recurrent neural networks (RNNs), Transformers are designed to handle sequential input data, such as natural language, for tasks such as translation and text summarization. However, unlike RNNs, Transformers do not necessarily process the data in order. Rather, the attention mechanism provides context for any position in the input sequence."
  },
  { 
    id: '2', 
    name: 'CS401_Lecture_Notes.docx', 
    type: 'docx', 
    size: '1.8 MB', 
    status: 'processed', 
    keywords: ['backpropagation', 'gradient descent'], 
    topics: ['Neural Networks'],
    content: "Backpropagation is an algorithm used in machine learning to calculate a gradient that is needed in the calculation of the weights to be used in the network. It is commonly used to train deep neural networks. Backpropagation is a special case of an older and more general technique called automatic differentiation. In the context of learning, backpropagation is commonly used by the gradient descent optimization algorithm to adjust the weight of neurons by calculating the gradient of the loss function."
  },
];

const PERFORMANCE_STATS: PerformanceStat[] = [
  { unit: 'Unit 1: NLP Basics', score: 88, color: '#2bd47d' },
  { unit: 'Unit 2: ML Models', score: 72, color: '#4f8ef7' },
  { unit: 'Unit 3: Deep Learning', score: 56, color: '#f5b731' },
  { unit: 'Unit 4: Transformers', score: 41, color: '#f55c5c' },
  { unit: 'Unit 5: Evaluation', score: 79, color: '#4f8ef7' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [materials, setMaterials] = useState<StudyMaterial[]>(INITIAL_MATERIALS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTest, setGeneratedTest] = useState<MockTest | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

  const handleGenerateTest = async () => {
    setIsGenerating(true);
    try {
      // In a real app, we'd send the material content to Gemini
      // For this MVP, we'll simulate the generation with a prompt
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [{
          parts: [{
            text: `Generate a mock exam paper for Artificial Intelligence (CS401). 
            Include 3 MCQs, 2 Short Answer questions, and 1 Descriptive question.
            Format the output as a JSON object matching the MockTest interface.
            Difficulty: Medium. Units: 1, 2, 4.`
          }]
        }],
        config: {
          responseMimeType: "application/json",
        }
      });

      const data = JSON.parse(response.text || '{}');
      
      // Fallback if AI fails or returns empty
      const newTest: MockTest = {
        id: Math.random().toString(36).substr(2, 9),
        subject: 'CS401 — Artificial Intelligence',
        difficulty: 'medium',
        units: [1, 2, 4],
        duration: 180,
        createdAt: new Date().toISOString(),
        questions: data.questions || [
          {
            id: 'q1',
            text: 'Which of the following best describes the attention mechanism in Transformer models?',
            type: 'mcq',
            options: [
              'A recurrent computation over time steps',
              'A weighted average of all value vectors, with weights from query-key similarity',
              'A convolutional feature extractor',
              'A feedforward dense layer applied sequentially'
            ],
            correctAnswer: 'A weighted average of all value vectors, with weights from query-key similarity',
            marks: 2,
            difficulty: 'medium',
            unit: 4
          }
        ]
      };

      setGeneratedTest(newTest);
      setActiveTab('paper');
    } catch (error) {
      console.error("Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-navy-800 border-b border-white/10 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-accent-blue to-accent-purple rounded-xl flex items-center justify-center text-white font-bold text-xl">
            S
          </div>
          <div>
            <h1 className="font-display text-xl text-white leading-tight">SmartCampus</h1>
            <p className="text-[10px] uppercase tracking-widest text-accent-blue font-bold">AI Exam Engine</p>
          </div>
        </div>

        <div className="hidden md:flex bg-white/5 p-1 rounded-xl gap-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'upload', label: 'Upload', icon: UploadCloud },
            { id: 'assistant', label: 'AI Assistant', icon: MessageSquare },
            { id: 'tools', label: 'Study Tools', icon: Wand2 },
            { id: 'tutorials', label: 'Tutorials', icon: Youtube },
            { id: 'game', label: 'Knowledge Quest', icon: Gamepad2 },
            { id: 'guessing', label: 'Smart Guessing', icon: Target },
            { id: 'scholarships', label: 'Scholarships', icon: GraduationCap },
            { id: 'lastnight', label: 'Last Night', icon: Flame },
            { id: 'generate', label: 'Generate', icon: BrainCircuit },
            { id: 'paper', label: 'Mock Paper', icon: FileText },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 },
            { id: 'architecture', label: 'Architecture', icon: Cpu },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                activeTab === tab.id 
                  ? 'bg-navy-700 text-white shadow-lg' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-navy-900/50 border border-white/10 rounded-full pl-1 pr-4 py-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center text-xs font-bold">
              AR
            </div>
            <span className="text-sm font-medium">Arjun R.</span>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && <Dashboard stats={PERFORMANCE_STATS} />}
          {activeTab === 'upload' && <UploadMaterials materials={materials} setMaterials={setMaterials} ai={ai} />}
          {activeTab === 'assistant' && <StudyAssistant ai={ai} materials={materials} />}
          {activeTab === 'tools' && <StudyTools ai={ai} materials={materials} />}
          {activeTab === 'tutorials' && <TutorialRecommendations ai={ai} />}
          {activeTab === 'game' && <KnowledgeQuest ai={ai} materials={materials} />}
          {activeTab === 'guessing' && <SmartGuessing />}
          {activeTab === 'scholarships' && <ScholarshipFinder ai={ai} />}
          {activeTab === 'lastnight' && <LastNightMode ai={ai} materials={materials} stats={PERFORMANCE_STATS} />}
          {activeTab === 'generate' && (
            <TestGenerator 
              onGenerate={handleGenerateTest} 
              isGenerating={isGenerating} 
            />
          )}
          {activeTab === 'paper' && (
            isVoiceMode ? (
              <VoiceExam test={generatedTest} ai={ai} onExit={() => setIsVoiceMode(false)} />
            ) : (
              <MockPaper 
                test={generatedTest} 
                showAnswers={showAnswers} 
                setShowAnswers={setShowAnswers} 
                setIsVoiceMode={setIsVoiceMode}
              />
            )
          )}
          {activeTab === 'analytics' && <Analytics />}
          {activeTab === 'architecture' && <Architecture />}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="p-6 border-t border-white/5 text-center text-slate-500 text-xs">
        &copy; 2026 SmartCampus AI. Powered by Gemini Pro.
      </footer>
    </div>
  );
}

// --- Sub-components ---

function Dashboard({ stats }: { stats: PerformanceStat[] }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <header>
        <h2 className="font-display text-3xl text-white">Welcome back, Arjun 👋</h2>
        <p className="text-slate-400">Your AI-powered exam preparation command center</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Questions Generated', value: '247', delta: '↑ 32 this week', color: 'text-accent-blue' },
          { label: 'Tests Taken', value: '18', delta: '↑ 3 this week', color: 'text-emerald-400' },
          { label: 'Avg. Score', value: '74%', delta: '↑ 8% improvement', color: 'text-amber-400' },
          { label: 'Subjects Loaded', value: '5', delta: '3 PDFs · 2 DOCX', color: 'text-cyan-400' },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-6">
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mt-1">{stat.label}</p>
            <p className="text-xs text-slate-400 mt-2">{stat.delta}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold">Unit Performance</h3>
            <span className="bg-accent-blue/10 text-accent-blue text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">CS401 — AI</span>
          </div>
          <div className="space-y-4">
            {stats.map((s, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">{s.unit}</span>
                  <span className="font-bold">{s.score}%</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${s.score}%` }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold mb-6">AI Recommendations</h3>
          <div className="space-y-3">
            {[
              { icon: '🎯', title: 'Focus: Unit 4 — Transformers', sub: 'Only 41% — 3 weak topics detected', action: 'Practice' },
              { icon: '📊', title: 'Pattern: Prefer MCQs', sub: 'Your score drops 22% on descriptive Qs', action: null },
              { icon: '🔥', title: 'Previous Year Pattern Alert', sub: 'Attention mechanisms — asked 4/5 years', action: null },
            ].map((rec, i) => (
              <div key={i} className="bg-navy-900/50 border border-white/5 p-4 rounded-xl flex items-center gap-4">
                <span className="text-2xl">{rec.icon}</span>
                <div className="flex-1">
                  <p className="text-sm font-bold">{rec.title}</p>
                  <p className="text-xs text-slate-500">{rec.sub}</p>
                </div>
                {rec.action && (
                  <button className="btn-primary py-1.5 px-4 text-xs">{rec.action}</button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function UploadMaterials({ materials, setMaterials, ai }: { materials: StudyMaterial[], setMaterials: any, ai: GoogleGenAI }) {
  const [isUploading, setIsUploading] = useState(false);
  const [summarizingId, setSummarizingId] = useState<string | null>(null);
  const [flashingId, setFlashingId] = useState<string | null>(null);

  const handleSummarize = async (material: StudyMaterial) => {
    if (!material.content) return;
    setSummarizingId(material.id);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite-preview",
        contents: [{
          parts: [{
            text: `Summarize the following study material in 3 concise bullet points: ${material.content}`
          }]
        }]
      });
      const summary = response.text || "Summary generation failed.";
      setMaterials(materials.map(m => m.id === material.id ? { ...m, summary } : m));
    } catch (error) {
      console.error("Summary failed:", error);
    } finally {
      setSummarizingId(null);
    }
  };

  const handleGenerateFlashcards = async (material: StudyMaterial) => {
    if (!material.content) return;
    setFlashingId(material.id);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite-preview",
        contents: [{
          parts: [{
            text: `Generate 4 flashcards (question and answer) from the following content. Format as JSON array of objects with 'question' and 'answer' fields: ${material.content}`
          }]
        }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING }
              },
              required: ['question', 'answer']
            }
          }
        }
      });
      const flashcards = JSON.parse(response.text || "[]").map((f: any) => ({ ...f, id: Math.random().toString() }));
      setMaterials(materials.map(m => m.id === material.id ? { ...m, flashcards } : m));
    } catch (error) {
      console.error("Flashcards failed:", error);
    } finally {
      setFlashingId(null);
    }
  };

  const simulateUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      const newMat: StudyMaterial = {
        id: Math.random().toString(),
        name: 'New_Study_Guide.pdf',
        type: 'pdf',
        size: '2.4 MB',
        status: 'processed',
        keywords: ['neural networks', 'logic'],
        topics: ['AI Basics'],
        content: "Artificial Intelligence (AI) is intelligence demonstrated by machines, as opposed to natural intelligence displayed by animals including humans. AI research has been defined as the field of study of intelligent agents, which refers to any system that perceives its environment and takes actions that maximize its chance of achieving its goals."
      };
      setMaterials([...materials, newMat]);
      setIsUploading(false);
    }, 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <header>
        <h2 className="font-display text-3xl text-white">Upload Study Materials</h2>
        <p className="text-slate-400">Feed the AI — PDFs, textbooks, notes, and previous year papers</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div 
            onClick={simulateUpload}
            className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center hover:border-accent-blue hover:bg-accent-blue/5 transition-all cursor-pointer group"
          >
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <UploadCloud className="text-accent-blue" size={32} />
            </div>
            <h3 className="font-bold text-lg">Drop files here or click to browse</h3>
            <p className="text-slate-500 text-sm mt-1">Supports PDF, DOCX, TXT up to 50MB each</p>
            <div className="flex justify-center gap-2 mt-6">
              {['PDF', 'DOCX', 'TXT', 'PPT'].map(ext => (
                <span key={ext} className="bg-white/5 px-3 py-1 rounded-full text-[10px] font-bold text-slate-400">{ext}</span>
              ))}
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="font-bold mb-4">Uploaded Materials</h3>
            <div className="space-y-4">
              {materials.map((m) => (
                <div key={m.id} className="bg-navy-900/50 border border-white/5 p-4 rounded-xl space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center">
                      <FileText className="text-accent-blue" size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold">{m.name}</p>
                      <p className="text-xs text-slate-500">{m.size} • {m.type.toUpperCase()} • {m.status}</p>
                    </div>
                    <div className="flex gap-2">
                      {!m.summary && (
                        <button 
                          onClick={() => handleSummarize(m)}
                          disabled={summarizingId === m.id}
                          className="btn-outline py-1 px-3 text-[10px] flex items-center gap-1"
                        >
                          {summarizingId === m.id ? <div className="w-3 h-3 border border-white/20 border-t-white rounded-full animate-spin" /> : <Sparkles size={10} />}
                          AI Summary
                        </button>
                      )}
                      {!m.flashcards && (
                        <button 
                          onClick={() => handleGenerateFlashcards(m)}
                          disabled={flashingId === m.id}
                          className="btn-outline py-1 px-3 text-[10px] flex items-center gap-1"
                        >
                          {flashingId === m.id ? <div className="w-3 h-3 border border-white/20 border-t-white rounded-full animate-spin" /> : <Layers size={10} />}
                          AI Flashcards
                        </button>
                      )}
                      <CheckCircle2 className="text-emerald-400" size={18} />
                    </div>
                  </div>
                  
                  {m.summary && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="bg-accent-blue/5 border border-accent-blue/10 p-3 rounded-lg"
                    >
                      <p className="text-[10px] font-bold text-accent-blue uppercase tracking-wider mb-2 flex items-center gap-1">
                        <Zap size={10} /> AI Summary
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{m.summary}</p>
                    </motion.div>
                  )}

                  {m.flashcards && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {m.flashcards.map((f, i) => (
                        <div key={f.id} className="bg-white/5 border border-white/10 p-3 rounded-lg">
                          <p className="text-[10px] font-bold text-amber-400 uppercase mb-1">Q{i+1}</p>
                          <p className="text-xs font-medium">{f.question}</p>
                          <details className="mt-2">
                            <summary className="text-[10px] text-slate-500 cursor-pointer hover:text-slate-300">Show Answer</summary>
                            <p className="text-xs text-slate-400 mt-1 pt-1 border-t border-white/5">{f.answer}</p>
                          </details>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {isUploading && (
                <div className="bg-navy-900/50 border border-white/5 p-4 rounded-xl flex items-center gap-4 animate-pulse">
                  <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-accent-blue border-t-transparent rounded-full animate-spin" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold">Processing file...</p>
                    <p className="text-xs text-slate-500">Running NLP pipeline...</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-bold mb-4">Processing Options</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-slate-500 font-bold uppercase block mb-2">Document Type</label>
                <select className="w-full bg-navy-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-accent-blue">
                  <option>Textbook / Reference</option>
                  <option>Lecture Notes</option>
                  <option>Previous Year Paper</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 font-bold uppercase block mb-2">Subject</label>
                <input type="text" placeholder="e.g. Artificial Intelligence" className="w-full bg-navy-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-accent-blue" />
              </div>
              <button className="btn-primary w-full mt-2">Process with AI</button>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="font-bold mb-4">Keyword Extraction</h3>
            <div className="flex flex-wrap gap-2">
              {['attention', 'transformers', 'bert', 'backpropagation', 'gradient descent', 'tokenization', 'overfitting', 'fine-tuning'].map(kw => (
                <span key={kw} className="bg-accent-blue/10 text-accent-blue text-[10px] font-bold px-3 py-1 rounded-full">{kw}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StudyAssistant({ ai, materials }: { ai: GoogleGenAI, materials: StudyMaterial[] }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Hello! I'm your AI Study Assistant. Ask me anything about your uploaded materials or any academic topic." }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleVoiceExplain = async (text: string) => {
    if (isSpeaking) return;
    setIsSpeaking(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Explain this clearly: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
        audio.onended = () => setIsSpeaking(false);
        audio.play();
      } else {
        setIsSpeaking(false);
      }
    } catch (error) {
      console.error("TTS failed:", error);
      setIsSpeaking(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg: Message = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Provide context from materials if relevant
      const context = materials.map(m => `Material: ${m.name}\nContent: ${m.content}`).join('\n\n');
      
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite-preview",
        contents: [
          { role: 'user', parts: [{ text: `You are a helpful AI study tutor. Use the following context if relevant to answer the student's question.\n\nContext:\n${context}\n\nQuestion: ${input}` }] }
        ]
      });

      const modelMsg: Message = { role: 'model', text: response.text || "I'm sorry, I couldn't process that." };
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error("Chat failed:", error);
      setMessages(prev => [...prev, { role: 'model', text: "I encountered an error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="h-[calc(100vh-180px)] flex flex-col glass-card overflow-hidden"
    >
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-accent-blue/20 rounded-lg flex items-center justify-center">
            <MessageSquare className="text-accent-blue" size={18} />
          </div>
          <div>
            <h3 className="font-bold text-sm">AI Study Assistant</h3>
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Powered by Gemini Flash Lite</p>
          </div>
        </div>
        {isSpeaking && (
          <div className="flex items-center gap-2 bg-accent-blue/10 px-3 py-1 rounded-full">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className={`w-1 h-3 bg-accent-blue rounded-full animate-pulse [animation-delay:${i*0.1}s]`} />
              ))}
            </div>
            <span className="text-[10px] font-bold text-accent-blue uppercase">Speaking...</span>
          </div>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl text-sm relative group ${
              msg.role === 'user' 
                ? 'bg-accent-blue text-white rounded-tr-none' 
                : 'bg-navy-900/80 border border-white/5 text-slate-200 rounded-tl-none'
            }`}>
              {msg.text}
              {msg.role === 'model' && (
                <button 
                  onClick={() => handleVoiceExplain(msg.text)}
                  className="absolute -right-10 top-0 p-2 text-slate-500 hover:text-accent-blue opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Voice Explain"
                >
                  <Volume2 size={16} />
                </button>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-navy-900/80 border border-white/5 p-4 rounded-2xl rounded-tl-none flex gap-1">
              <div className="w-1.5 h-1.5 bg-accent-blue rounded-full animate-bounce" />
              <div className="w-1.5 h-1.5 bg-accent-blue rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-1.5 h-1.5 bg-accent-blue rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-white/10 bg-navy-900/30">
        <div className="flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask a question about your materials..."
            className="flex-1 bg-navy-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-accent-blue"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="btn-primary w-12 h-12 flex items-center justify-center p-0"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function StudyTools({ ai, materials }: { ai: GoogleGenAI, materials: StudyMaterial[] }) {
  const [topic, setTopic] = useState('');
  const [isVisualizing, setIsVisualizing] = useState(false);
  const [visuals, setVisuals] = useState<ConceptImage[]>([]);

  const handleVisualize = async () => {
    if (!topic.trim() || isVisualizing) return;
    setIsVisualizing(true);
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: `A clear, educational, and high-quality scientific illustration or diagram explaining the concept of: ${topic}. Professional, clean background, labeled parts.` }],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
            imageSize: "1K"
          }
        }
      });

      let imageUrl = '';
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (imageUrl) {
        const newVisual: ConceptImage = {
          id: Math.random().toString(),
          topic,
          imageUrl,
          description: `AI-generated visualization for ${topic}`
        };
        setVisuals([newVisual, ...visuals]);
        setTopic('');
      }
    } catch (error) {
      console.error("Visualization failed:", error);
    } finally {
      setIsVisualizing(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="space-y-8"
    >
      <header>
        <h2 className="font-display text-3xl text-white">AI Study Tools</h2>
        <p className="text-slate-400">Rare AI features to enhance your learning experience</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <ImageIcon className="text-accent-blue" size={18} />
              Concept Visualizer
            </h3>
            <p className="text-xs text-slate-500 mb-4">Generate scientific diagrams or illustrations for complex concepts.</p>
            <div className="space-y-4">
              <input 
                type="text" 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Neural Network Architecture"
                className="w-full bg-navy-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-accent-blue"
              />
              <button 
                onClick={handleVisualize}
                disabled={isVisualizing || !topic.trim()}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {isVisualizing ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Sparkles size={16} />}
                Visualize Concept
              </button>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <RotateCcw className="text-amber-400" size={18} />
              Study Session History
            </h3>
            <div className="space-y-3">
              {visuals.length === 0 && <p className="text-xs text-slate-600 italic">No visualizations generated yet.</p>}
              {visuals.map(v => (
                <div key={v.id} className="flex items-center gap-3 p-2 bg-white/5 rounded-lg">
                  <img src={v.imageUrl} alt={v.topic} className="w-10 h-10 rounded object-cover" referrerPolicy="no-referrer" />
                  <span className="text-xs font-medium truncate">{v.topic}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 min-h-[400px]">
            <h3 className="font-bold mb-6">Visual Learning Gallery</h3>
            {visuals.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-600">
                <ImageIcon size={48} className="mb-4 opacity-20" />
                <p className="text-sm">Your generated concept diagrams will appear here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {visuals.map(v => (
                  <motion.div 
                    key={v.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-3"
                  >
                    <div className="relative group overflow-hidden rounded-2xl border border-white/10">
                      <img 
                        src={v.imageUrl} 
                        alt={v.topic} 
                        className="w-full aspect-square object-cover transition-transform group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                        <button className="btn-outline py-1.5 px-3 text-[10px] w-full">Expand View</button>
                      </div>
                    </div>
                    <div className="px-1">
                      <h4 className="font-bold text-sm">{v.topic}</h4>
                      <p className="text-[10px] text-slate-500">{v.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function VoiceExam({ test, ai, onExit }: { test: MockTest | null, ai: GoogleGenAI, onExit: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const currentQuestion = test?.questions[currentIndex];

  const speakQuestion = async () => {
    if (!currentQuestion) return;
    setIsSpeaking(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Question ${currentIndex + 1}: ${currentQuestion.text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
        audio.onended = () => {
          setIsSpeaking(false);
          startListening();
        };
        audio.play();
      }
    } catch (error) {
      console.error("TTS failed:", error);
      setIsSpeaking(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const current = event.resultIndex;
      const result = event.results[current][0].transcript;
      setTranscript(result);
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);

    recognition.start();
  };

  const handleNext = () => {
    if (test && currentIndex < test.questions.length - 1) {
      setAnswers(prev => ({ ...prev, [currentQuestion?.id || '']: transcript }));
      setTranscript('');
      setCurrentIndex(currentIndex + 1);
    } else {
      // Finish exam
      onExit();
    }
  };

  useEffect(() => {
    speakQuestion();
  }, [currentIndex]);

  if (!test || !currentQuestion) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-3xl mx-auto"
    >
      <div className="glass-card p-10 text-center space-y-8 relative overflow-hidden">
        <div className="absolute top-4 right-4">
          <button onClick={onExit} className="text-slate-500 hover:text-white transition-colors">
            <RotateCcw size={20} />
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-accent-blue uppercase tracking-widest">Question {currentIndex + 1} of {test.questions.length}</p>
          <h3 className="text-2xl font-bold text-white leading-tight">{currentQuestion.text}</h3>
        </div>

        <div className="flex justify-center items-center gap-12 py-10">
          <div className={`relative ${isSpeaking ? 'scale-110' : 'scale-100'} transition-transform`}>
            <div className={`absolute inset-0 bg-accent-blue/20 rounded-full animate-ping ${isSpeaking ? 'block' : 'hidden'}`} />
            <div className={`w-24 h-24 rounded-full flex items-center justify-center border-2 ${isSpeaking ? 'border-accent-blue bg-accent-blue/10' : 'border-white/10 bg-white/5'}`}>
              <Volume2 size={40} className={isSpeaking ? 'text-accent-blue' : 'text-slate-600'} />
            </div>
            <p className="text-[10px] uppercase font-bold text-slate-500 mt-4">AI Speaking</p>
          </div>

          <div className="h-12 w-px bg-white/10" />

          <div className={`relative ${isListening ? 'scale-110' : 'scale-100'} transition-transform`}>
            <div className={`absolute inset-0 bg-rose-500/20 rounded-full animate-ping ${isListening ? 'block' : 'hidden'}`} />
            <div className={`w-24 h-24 rounded-full flex items-center justify-center border-2 ${isListening ? 'border-rose-500 bg-rose-500/10' : 'border-white/10 bg-white/5'}`}>
              <Mic size={40} className={isListening ? 'text-rose-500' : 'text-slate-600'} />
            </div>
            <p className="text-[10px] uppercase font-bold text-slate-500 mt-4">Listening...</p>
          </div>
        </div>

        <div className="bg-navy-900/50 border border-white/5 rounded-2xl p-6 min-h-[100px] flex items-center justify-center">
          {transcript ? (
            <p className="text-slate-300 italic">"{transcript}"</p>
          ) : (
            <p className="text-slate-600 text-sm">Your answer will appear here...</p>
          )}
        </div>

        <div className="flex gap-4">
          <button 
            onClick={speakQuestion}
            disabled={isSpeaking || isListening}
            className="btn-outline flex-1 py-4 flex items-center justify-center gap-2"
          >
            <RotateCcw size={18} />
            Repeat Question
          </button>
          <button 
            onClick={handleNext}
            disabled={isSpeaking || isListening}
            className="btn-primary flex-1 py-4 flex items-center justify-center gap-2"
          >
            {currentIndex === test.questions.length - 1 ? 'Finish Exam' : 'Next Question'}
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function TutorialRecommendations({ ai }: { ai: GoogleGenAI }) {
  const [topic, setTopic] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [videos, setVideos] = useState<RecommendedVideo[]>([]);

  const handleSearch = async () => {
    if (!topic.trim() || isSearching) return;
    setIsSearching(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [{
          parts: [{
            text: `Find the best YouTube tutorials for learning about: ${topic}. 
            Provide a list of 5 high-quality videos with their titles, URLs, and a brief description of why they are recommended.
            Format the output as a JSON array of objects with 'title', 'url', 'description', and 'channelTitle' fields.`
          }]
        }],
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                url: { type: Type.STRING },
                description: { type: Type.STRING },
                channelTitle: { type: Type.STRING }
              },
              required: ['title', 'url', 'description', 'channelTitle']
            }
          }
        }
      });

      const data = JSON.parse(response.text || "[]");
      setVideos(data.map((v: any) => ({ ...v, id: Math.random().toString() })));
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <header>
        <h2 className="font-display text-3xl text-white">YouTube Tutorial Recommendations</h2>
        <p className="text-slate-400">AI-curated learning paths from the best educators on YouTube</p>
      </header>

      <div className="glass-card p-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="text" 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Enter a topic (e.g. Transformer Attention Mechanism)"
                className="w-full bg-navy-900 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm outline-none focus:border-accent-blue"
              />
            </div>
            <button 
              onClick={handleSearch}
              disabled={isSearching || !topic.trim()}
              className="btn-primary px-8 flex items-center gap-2"
            >
              {isSearching ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Sparkles size={18} />}
              Find Tutorials
            </button>
          </div>

          {videos.length > 0 && (
            <div className="space-y-4 pt-6 border-t border-white/5">
              {videos.map((video) => (
                <motion.div 
                  key={video.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-navy-900/50 border border-white/5 p-4 rounded-2xl flex gap-4 hover:border-accent-blue/30 transition-all group"
                >
                  <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Youtube className="text-red-500" size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm text-white truncate">{video.title}</h4>
                      <a 
                        href={video.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-accent-blue hover:underline text-[10px] font-bold uppercase tracking-wider shrink-0"
                      >
                        Watch Video
                      </a>
                    </div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">{video.channelTitle}</p>
                    <p className="text-xs text-slate-400 mt-2 line-clamp-2">{video.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {!isSearching && videos.length === 0 && (
            <div className="text-center py-12 text-slate-600">
              <Youtube size={48} className="mx-auto mb-4 opacity-10" />
              <p className="text-sm">Search for a topic to get AI-recommended YouTube tutorials.</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function TestGenerator({ onGenerate, isGenerating }: { onGenerate: () => void, isGenerating: boolean }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-3xl mx-auto space-y-8"
    >
      <header className="text-center">
        <h2 className="font-display text-4xl text-white">Generate Mock Test</h2>
        <p className="text-slate-400 mt-2">Configure your AI-powered exam — difficulty, units, and distribution</p>
      </header>

      <div className="glass-card p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-500 font-bold uppercase block mb-2">Subject</label>
              <select className="w-full bg-navy-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-accent-blue">
                <option>CS401 — Artificial Intelligence</option>
                <option>CS402 — Machine Learning</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 font-bold uppercase block mb-2">Difficulty</label>
              <div className="flex gap-2">
                {['Easy', 'Medium', 'Hard'].map(d => (
                  <button key={d} className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all ${d === 'Medium' ? 'bg-accent-blue/20 border-accent-blue text-white' : 'border-white/10 text-slate-400'}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-500 font-bold uppercase block mb-2">Units to Include</label>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map(u => (
                  <button key={u} className={`w-10 h-10 rounded-lg text-xs font-bold border flex items-center justify-center transition-all ${[1, 2, 4].includes(u) ? 'bg-accent-blue/20 border-accent-blue text-white' : 'border-white/10 text-slate-400'}`}>
                    U{u}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-500 font-bold uppercase block mb-2">Personalization</label>
              <select className="w-full bg-navy-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-accent-blue">
                <option>Standard Syllabus</option>
                <option>Adaptive (Focus on weak areas)</option>
                <option>Previous Year Pattern</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-6 pt-4 border-t border-white/5">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm">Marks Distribution</h4>
            <span className="text-xs text-slate-500">Total: 100 Marks</span>
          </div>
          <div className="space-y-4">
            {[
              { label: 'Section A — MCQs', val: 20, color: 'bg-accent-blue' },
              { label: 'Section B — Short Answer', val: 30, color: 'bg-amber-400' },
              { label: 'Section C — Descriptive', val: 50, color: 'bg-cyan-400' },
            ].map((s, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">{s.label}</span>
                  <span className="font-bold">{s.val} Marks</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full">
                  <div className={`h-full rounded-full ${s.color}`} style={{ width: `${s.val}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <button 
          onClick={onGenerate}
          disabled={isGenerating}
          className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-3"
        >
          {isGenerating ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Generating with AI...
            </>
          ) : (
            <>
              <BrainCircuit size={24} />
              Generate Mock Exam
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}

function MockPaper({ test, showAnswers, setShowAnswers, setIsVoiceMode }: { test: MockTest | null, showAnswers: boolean, setShowAnswers: any, setIsVoiceMode: any }) {
  if (!test) return (
    <div className="text-center py-20">
      <AlertCircle className="mx-auto text-slate-600 mb-4" size={48} />
      <h3 className="text-xl font-bold">No test generated yet</h3>
      <p className="text-slate-500">Go to the Generator tab to create your first mock exam.</p>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl text-white">Mock Question Paper</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsVoiceMode(true)}
            className="btn-outline py-2 px-4 text-xs flex items-center gap-2 border-accent-blue text-accent-blue"
          >
            <Mic size={14} />
            Voice Exam Mode
          </button>
          <button 
            onClick={() => setShowAnswers(!showAnswers)}
            className="btn-outline py-2 px-4 text-xs flex items-center gap-2"
          >
            {showAnswers ? 'Hide Answers' : 'Show Answers'}
          </button>
          <button className="btn-primary py-2 px-4 text-xs">Download PDF</button>
        </div>
      </div>

      <div className="bg-white text-navy-900 rounded-3xl p-10 shadow-2xl font-sans">
        <div className="text-center border-b-2 border-slate-200 pb-6 mb-8">
          <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500">APJ Abdul Kalam Technological University</p>
          <h1 className="text-2xl font-bold mt-1">{test.subject}</h1>
          <p className="text-xs text-slate-500 mt-1">B.Tech Degree Examination • Sixth Semester</p>
          <div className="flex justify-between mt-6 text-xs font-bold">
            <span>MAX MARKS: 100</span>
            <span>DURATION: {test.duration / 60} HOURS</span>
          </div>
        </div>

        <div className="space-y-8">
          <section>
            <h3 className="bg-accent-blue text-white px-4 py-1.5 rounded-lg inline-block text-sm font-bold mb-4">Section A — MCQs (20 Marks)</h3>
            <div className="space-y-6">
              {test.questions.filter(q => q.type === 'mcq').map((q, i) => (
                <div key={q.id} className="pl-4 border-l-2 border-slate-100">
                  <p className="text-sm font-bold">Q{i + 1}. {q.text}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">
                    {q.options?.map((opt, idx) => (
                      <div key={idx} className={`text-xs p-2 rounded-lg border ${showAnswers && opt === q.correctAnswer ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-bold' : 'border-slate-100 text-slate-600'}`}>
                        ({String.fromCharCode(97 + idx)}) {opt}
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between mt-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    <span>[{q.marks} Marks]</span>
                    <span>Unit: {q.unit} • {q.difficulty}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="bg-amber-400 text-white px-4 py-1.5 rounded-lg inline-block text-sm font-bold mb-4">Section B — Short Answer (30 Marks)</h3>
            <div className="space-y-6">
              {test.questions.filter(q => q.type === 'short').map((q, i) => (
                <div key={q.id} className="pl-4 border-l-2 border-slate-100">
                  <p className="text-sm font-bold">Q{i + 4}. {q.text}</p>
                  {showAnswers && (
                    <div className="mt-2 p-3 bg-amber-50 border border-amber-100 rounded-lg text-xs text-amber-800 italic">
                      <strong>AI Answer Key:</strong> {q.correctAnswer}
                    </div>
                  )}
                  <div className="flex justify-between mt-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    <span>[{q.marks} Marks]</span>
                    <span>Unit: {q.unit} • {q.difficulty}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-100 text-center text-[10px] text-slate-300 font-bold uppercase tracking-widest">
          *** Generated by SmartCampus AI Engine ***
        </div>
      </div>
    </motion.div>
  );
}

function Analytics() {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <header>
        <h2 className="font-display text-3xl text-white">Performance Analytics</h2>
        <p className="text-slate-400">Track your progress and identify weak areas intelligently</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="font-bold mb-6">Score Timeline — Last 10 Tests</h3>
          <div className="h-64 flex items-end gap-2">
            {[45, 52, 48, 61, 58, 72, 68, 81, 79, 88].map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="text-[10px] text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">{val}%</div>
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${val}%` }}
                  className={`w-full rounded-t-lg transition-all ${i === 9 ? 'bg-accent-blue' : 'bg-white/10 group-hover:bg-white/20'}`}
                />
                <div className="text-[8px] text-slate-600 font-bold">T{i+1}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold mb-6">Difficulty Performance</h3>
          <div className="space-y-6">
            {[
              { label: 'Easy', val: 89, color: 'bg-emerald-400' },
              { label: 'Medium', val: 74, color: 'bg-amber-400' },
              { label: 'Hard', val: 52, color: 'bg-rose-400' },
            ].map((d, i) => (
              <div key={i} className="text-center space-y-2">
                <p className="text-2xl font-bold">{d.val}%</p>
                <p className="text-[10px] uppercase font-bold text-slate-500">{d.label}</p>
                <div className="h-1.5 bg-white/5 rounded-full">
                  <div className={`h-full rounded-full ${d.color}`} style={{ width: `${d.val}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function Architecture() {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <header>
        <h2 className="font-display text-3xl text-white">System Architecture</h2>
        <p className="text-slate-400">Full-stack AI pipeline — from raw documents to structured mock examinations</p>
      </header>

      <div className="glass-card p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <div className="bg-navy-900/50 border border-white/10 p-6 rounded-2xl text-center space-y-4">
            <div className="w-12 h-12 bg-accent-blue/20 rounded-xl flex items-center justify-center mx-auto">
              <UploadCloud className="text-accent-blue" />
            </div>
            <h4 className="font-bold">Data Ingestion</h4>
            <p className="text-xs text-slate-500">PDF/DOCX parsing, OCR for scans, and text cleaning.</p>
          </div>
          <div className="flex justify-center">
            <ChevronRight className="text-slate-700 hidden md:block" />
          </div>
          <div className="bg-navy-900/50 border border-white/10 p-6 rounded-2xl text-center space-y-4">
            <div className="w-12 h-12 bg-amber-400/20 rounded-xl flex items-center justify-center mx-auto">
              <BrainCircuit className="text-amber-400" />
            </div>
            <h4 className="font-bold">NLP Pipeline</h4>
            <p className="text-xs text-slate-500">Keyword extraction (TF-IDF), Topic Modeling (LDA), and BERT embeddings.</p>
          </div>
          <div className="flex justify-center">
            <ChevronRight className="text-slate-700 hidden md:block" />
          </div>
          <div className="bg-navy-900/50 border border-white/10 p-6 rounded-2xl text-center space-y-4">
            <div className="w-12 h-12 bg-emerald-400/20 rounded-xl flex items-center justify-center mx-auto">
              <FileText className="text-emerald-400" />
            </div>
            <h4 className="font-bold">Generation</h4>
            <p className="text-xs text-slate-500">Fine-tuned T5 models generate questions, distractors, and answer keys.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function KnowledgeQuest({ ai, materials }: { ai: GoogleGenAI, materials: StudyMaterial[] }) {
  const [gameState, setGameState] = useState<'setup' | 'playing' | 'gameover' | 'victory'>('setup');
  const [topic, setTopic] = useState('');
  const [player, setPlayer] = useState<PlayerStats>({
    level: 1,
    xp: 0,
    health: 100,
    maxHealth: 100,
    streak: 0,
    inventory: []
  });
  const [challenge, setChallenge] = useState<GameChallenge | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const generateChallenge = async (currentTopic: string) => {
    setIsLoading(true);
    setFeedback(null);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{
          role: 'user',
          parts: [{
            text: `Generate a game-like learning challenge for the topic: "${currentTopic}". 
            The challenge should include:
            1. A short narrative scenario (e.g., "You encounter a Knowledge Guardian at the Gates of Logic...").
            2. A multiple-choice question related to the topic.
            3. 4 options with one correct answer.
            4. An explanation for the correct answer.
            5. An enemy name and their health (10-50).
            6. XP reward (20-100).
            
            Return the response in JSON format matching the GameChallenge interface.`
          }]
        }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              scenario: { type: Type.STRING },
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING },
              rewardXP: { type: Type.NUMBER },
              enemyName: { type: Type.STRING },
              enemyHealth: { type: Type.NUMBER }
            },
            required: ["id", "scenario", "question", "options", "correctAnswer", "explanation", "rewardXP", "enemyName", "enemyHealth"]
          }
        }
      });

      const data = JSON.parse(response.text || '{}');
      setChallenge(data);
      setGameState('playing');
    } catch (error) {
      console.error("Failed to generate challenge:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    if (!challenge) return;

    if (answer === challenge.correctAnswer) {
      setFeedback({ type: 'success', message: `Critical Hit! ${challenge.explanation}` });
      
      // Update player stats
      const newXP = player.xp + challenge.rewardXP;
      const newLevel = Math.floor(newXP / 500) + 1;
      
      setPlayer(prev => ({
        ...prev,
        xp: newXP,
        level: newLevel,
        streak: prev.streak + 1
      }));

      // Check for victory or next challenge
      setTimeout(() => {
        if (player.level >= 10) {
          setGameState('victory');
        } else {
          generateChallenge(topic);
        }
      }, 3000);
    } else {
      const damage = 20;
      setFeedback({ type: 'error', message: `Ouch! You took ${damage} damage. The correct answer was: ${challenge.correctAnswer}` });
      
      setPlayer(prev => {
        const newHealth = Math.max(0, prev.health - damage);
        if (newHealth <= 0) {
          setGameState('gameover');
        }
        return {
          ...prev,
          health: newHealth,
          streak: 0
        };
      });

      if (player.health - damage > 0) {
        setTimeout(() => {
          generateChallenge(topic);
        }, 3000);
      }
    }
  };

  const startGame = () => {
    if (topic.trim()) {
      generateChallenge(topic);
    }
  };

  const resetGame = () => {
    setPlayer({
      level: 1,
      xp: 0,
      health: 100,
      maxHealth: 100,
      streak: 0,
      inventory: []
    });
    setGameState('setup');
    setChallenge(null);
    setFeedback(null);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto"
    >
      {gameState === 'setup' && (
        <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-yellow-400 border-2 border-black">
              <Gamepad2 size={32} className="text-black" />
            </div>
            <h2 className="font-display text-4xl uppercase tracking-tighter text-black">Knowledge Quest</h2>
          </div>
          
          <p className="text-black font-medium text-lg">
            Embark on a journey of wisdom. Select a topic to begin your quest.
          </p>

          <div className="space-y-4">
            <label className="block text-xs font-bold uppercase text-black">Select or Enter Topic</label>
            <div className="flex flex-wrap gap-2">
              {materials.flatMap(m => m.topics).slice(0, 6).map((t, i) => (
                <button 
                  key={i}
                  onClick={() => setTopic(t)}
                  className={`px-4 py-2 border-2 border-black font-bold text-sm transition-all ${topic === t ? 'bg-black text-white' : 'bg-white text-black hover:bg-yellow-400'}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <input 
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.target.value..."
              className="w-full p-4 border-4 border-black text-black font-bold focus:outline-none focus:bg-yellow-50"
            />
          </div>

          <button 
            onClick={startGame}
            disabled={!topic || isLoading}
            className="w-full py-6 bg-black text-white font-display text-2xl uppercase tracking-widest hover:bg-yellow-400 hover:text-black transition-all disabled:opacity-50"
          >
            {isLoading ? 'Summoning Challenge...' : 'Begin Quest'}
          </button>
        </div>
      )}

      {gameState === 'playing' && challenge && (
        <div className="space-y-6">
          {/* HUD */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center gap-2 mb-1">
                <Heart className="text-red-500 fill-red-500" size={16} />
                <span className="text-xs font-bold uppercase">Health</span>
              </div>
              <div className="w-full h-4 bg-gray-200 border-2 border-black">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(player.health / player.maxHealth) * 100}%` }}
                  className="h-full bg-red-500"
                />
              </div>
              <div className="text-right text-[10px] font-bold mt-1">{player.health}/{player.maxHealth}</div>
            </div>

            <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center gap-2 mb-1">
                <Zap className="text-yellow-500 fill-yellow-500" size={16} />
                <span className="text-xs font-bold uppercase">Level {player.level}</span>
              </div>
              <div className="w-full h-4 bg-gray-200 border-2 border-black">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(player.xp % 500) / 5}%` }}
                  className="h-full bg-yellow-400"
                />
              </div>
              <div className="text-right text-[10px] font-bold mt-1">{player.xp} XP</div>
            </div>

            <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center gap-2 mb-1">
                <Target className="text-blue-500" size={16} />
                <span className="text-xs font-bold uppercase">Streak</span>
              </div>
              <div className="text-2xl font-display text-black">{player.streak}</div>
            </div>
          </div>

          {/* Battle Scene */}
          <div className="bg-black text-white p-8 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] min-h-[400px] flex flex-col justify-between relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-8">
                <div className="space-y-2">
                  <h3 className="font-display text-2xl uppercase text-yellow-400">{challenge.enemyName}</h3>
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className={`w-4 h-4 border border-white ${i < (challenge.enemyHealth / 10) ? 'bg-red-500' : 'bg-transparent'}`} />
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Current Topic</span>
                  <div className="text-sm font-bold">{topic}</div>
                </div>
              </div>

              <div className="space-y-4 mb-8">
                <p className="font-mono text-sm leading-relaxed text-slate-300 italic">
                  "{challenge.scenario}"
                </p>
                <h4 className="text-2xl font-bold leading-tight">
                  {challenge.question}
                </h4>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
              {challenge.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(option)}
                  disabled={!!feedback}
                  className={`p-4 border-2 border-white text-left font-bold transition-all hover:bg-white hover:text-black disabled:opacity-50 ${feedback?.message.includes(option) ? 'bg-green-500 border-green-500' : ''}`}
                >
                  <span className="text-yellow-400 mr-2">{String.fromCharCode(65 + idx)}.</span>
                  {option}
                </button>
              ))}
            </div>

            {/* Feedback Overlay */}
            <AnimatePresence>
              {feedback && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`absolute inset-0 z-20 flex items-center justify-center p-8 text-center ${feedback.type === 'success' ? 'bg-green-600/90' : 'bg-red-600/90'}`}
                >
                  <div className="space-y-4">
                    <h5 className="text-4xl font-display uppercase italic">{feedback.type === 'success' ? 'Victory!' : 'Defeat!'}</h5>
                    <p className="text-lg font-bold max-w-md mx-auto">{feedback.message}</p>
                    <div className="animate-pulse text-sm font-mono">Preparing next encounter...</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {(gameState === 'gameover' || gameState === 'victory') && (
        <div className={`p-12 border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] text-center space-y-8 ${gameState === 'victory' ? 'bg-yellow-400' : 'bg-red-500'}`}>
          <h2 className="font-display text-6xl uppercase italic tracking-tighter text-black">
            {gameState === 'victory' ? 'Grand Master of Knowledge' : 'Quest Failed'}
          </h2>
          
          <div className="flex justify-center gap-8">
            <div className="text-center">
              <div className="text-4xl font-display text-black">{player.level}</div>
              <div className="text-xs font-bold uppercase text-black/60">Final Level</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-display text-black">{player.xp}</div>
              <div className="text-xs font-bold uppercase text-black/60">Total XP</div>
            </div>
          </div>

          <p className="text-xl font-bold text-black max-w-lg mx-auto">
            {gameState === 'victory' 
              ? "You have conquered all challenges and attained supreme wisdom in this topic. Your journey is legendary."
              : "The quest was difficult, but every failure is a lesson. Return stronger and try again."}
          </p>

          <button 
            onClick={resetGame}
            className="px-12 py-4 bg-black text-white font-display text-2xl uppercase tracking-widest hover:bg-white hover:text-black transition-all"
          >
            Try Again
          </button>
        </div>
      )}
    </motion.div>
  );
}

function LastNightMode({ ai, materials, stats }: { ai: GoogleGenAI, materials: StudyMaterial[], stats: PerformanceStat[] }) {
  const [predictions, setPredictions] = useState<PredictedQuestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<PredictedQuestion | null>(null);

  const weakUnits = stats.filter(s => s.score < 70).map(s => s.unit);

  const generatePredictions = async () => {
    setIsGenerating(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{
          role: 'user',
          parts: [{
            text: `You are an expert exam predictor. Based on the following study materials and the student's weak areas, predict the 5 most likely and important questions for the upcoming exam.
            
            Study Materials: ${materials.map(m => m.summary || m.content).join('\n')}
            Weak Areas (Units): ${weakUnits.join(', ')}
            
            For each question, provide:
            1. The question text.
            2. A comprehensive model answer.
            3. Probability of appearance (0-100).
            4. Reasoning why it's predicted.
            5. Topic and difficulty.
            
            Return in JSON format matching the PredictedQuestion interface.`
          }]
        }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                question: { type: Type.STRING },
                answer: { type: Type.STRING },
                probability: { type: Type.NUMBER },
                reasoning: { type: Type.STRING },
                topic: { type: Type.STRING },
                difficulty: { type: Type.STRING, enum: ['easy', 'medium', 'hard'] }
              },
              required: ["id", "question", "answer", "probability", "reasoning", "topic", "difficulty"]
            }
          }
        }
      });

      const data = JSON.parse(response.text || '[]');
      setPredictions(data);
    } catch (error) {
      console.error("Failed to generate predictions:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <header className="relative py-20 bg-red-600 overflow-hidden rounded-3xl">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000, #000 10px, transparent 10px, transparent 20px)' }} />
        <div className="relative z-10 px-8">
          <motion.h2 
            initial={{ x: -100 }}
            animate={{ x: 0 }}
            className="font-display text-[10vw] leading-[0.85] uppercase tracking-tighter text-white"
          >
            Last Night<br />Mode
          </motion.h2>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <span className="px-3 py-1 bg-white text-red-600 font-bold text-xs uppercase tracking-widest">Urgent Prep</span>
            <span className="text-white/80 font-medium italic">Focusing on high-probability topics and your weak units: {weakUnits.join(', ')}</span>
          </div>
        </div>
      </header>

      {predictions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border-4 border-dashed border-red-200 rounded-3xl">
          <Flame size={64} className="text-red-500 mb-4 animate-pulse" />
          <h3 className="text-2xl font-bold text-white mb-2">Ready for the Final Push?</h3>
          <p className="text-slate-400 mb-8 max-w-md text-center">We'll analyze your materials and performance to predict the most critical questions for tomorrow.</p>
          <button 
            onClick={generatePredictions}
            disabled={isGenerating}
            className="px-8 py-4 bg-red-600 text-white font-display text-xl uppercase tracking-widest hover:bg-red-700 transition-all shadow-[8px_8px_0px_0px_rgba(220,38,38,0.3)]"
          >
            {isGenerating ? 'Analyzing Patterns...' : 'Generate Predictions'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            {predictions.map((p) => (
              <motion.button
                key={p.id}
                whileHover={{ x: 10 }}
                onClick={() => setSelectedQuestion(p)}
                className={`w-full text-left p-6 border-2 transition-all flex items-center justify-between ${selectedQuestion?.id === p.id ? 'bg-red-600 border-red-600 text-white' : 'bg-navy-900/50 border-white/10 text-slate-300 hover:border-red-500'}`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${selectedQuestion?.id === p.id ? 'bg-white text-red-600' : 'bg-red-600/20 text-red-400'}`}>
                      {p.probability}% Probable
                    </span>
                    <span className="text-[10px] font-bold uppercase text-slate-500">{p.topic}</span>
                  </div>
                  <h4 className="font-bold text-lg leading-tight">{p.question}</h4>
                </div>
                <ChevronRight size={20} className={selectedQuestion?.id === p.id ? 'text-white' : 'text-slate-700'} />
              </motion.button>
            ))}
            
            <button 
              onClick={generatePredictions}
              className="w-full py-4 border-2 border-dashed border-red-500/30 text-red-500 font-bold uppercase text-xs tracking-widest hover:bg-red-500/10 transition-all"
            >
              Refresh Predictions
            </button>
          </div>

          <AnimatePresence mode="wait">
            {selectedQuestion ? (
              <motion.div 
                key={selectedQuestion.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white p-8 border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] text-black"
              >
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-red-600 tracking-widest">Model Answer</span>
                    <h3 className="text-2xl font-display uppercase tracking-tighter mt-1">{selectedQuestion.question}</h3>
                  </div>
                  <div className="bg-black text-white px-4 py-2 font-display text-xl italic">
                    {selectedQuestion.probability}%
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="p-4 bg-red-50 border-l-4 border-red-600">
                    <h5 className="text-xs font-bold uppercase text-red-600 mb-1">Why this is important:</h5>
                    <p className="text-sm italic">{selectedQuestion.reasoning}</p>
                  </div>

                  <div className="prose prose-slate prose-sm max-w-none">
                    <p className="font-medium leading-relaxed whitespace-pre-wrap">
                      {selectedQuestion.answer}
                    </p>
                  </div>

                  <div className="pt-6 border-t border-black/10 flex justify-between items-center">
                    <div className="flex gap-2">
                      <span className="px-2 py-1 bg-slate-100 text-[10px] font-bold uppercase">{selectedQuestion.difficulty}</span>
                      <span className="px-2 py-1 bg-slate-100 text-[10px] font-bold uppercase">{selectedQuestion.topic}</span>
                    </div>
                    <button className="flex items-center gap-2 text-red-600 font-bold text-sm hover:underline">
                      <Sparkles size={16} />
                      Explain further
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex items-center justify-center p-12 border-4 border-dashed border-white/10 rounded-3xl text-slate-500 text-center">
                <div>
                  <ArrowRight size={48} className="mx-auto mb-4 opacity-20" />
                  <p className="font-medium">Select a predicted question to view the model answer and reasoning.</p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}

function SmartGuessing() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [players, setPlayers] = useState<any[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [lastResult, setLastResult] = useState<any>(null);
  const [hasGuessed, setHasGuessed] = useState(false);

  useEffect(() => {
    const newSocket = io(window.location.origin);
    setSocket(newSocket);

    newSocket.on('players_update', (updatedPlayers) => {
      setPlayers(updatedPlayers.sort((a: any, b: any) => b.score - a.score));
    });

    newSocket.on('new_question', (question) => {
      setCurrentQuestion(question);
      setTimeLeft(question.duration / 1000);
      setLastResult(null);
      setHasGuessed(false);
    });

    newSocket.on('question_ended', (data) => {
      setLastResult({ ended: true, answer: data.answer });
      setCurrentQuestion(null);
    });

    newSocket.on('guess_result', (result) => {
      setLastResult(result);
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (playerName.trim() && socket) {
      socket.emit('join_game', playerName);
      setIsJoined(true);
    }
  };

  const handleGuess = (option: string) => {
    if (socket && !hasGuessed) {
      socket.emit('submit_guess', option);
      setHasGuessed(true);
    }
  };

  if (!isJoined) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto mt-20 p-8 glass-card border-2 border-accent-blue/30"
      >
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-accent-blue/20 rounded-2xl flex items-center justify-center text-accent-blue mb-4">
            <Target size={32} />
          </div>
          <h2 className="text-3xl font-display uppercase tracking-tighter text-white">Smart Guessing</h2>
          <p className="text-slate-400 mt-2">Compete with others in real-time. Speed and accuracy are key!</p>
        </div>

        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Enter Your Name</label>
            <input 
              type="text" 
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="e.g. Speedster"
              className="w-full bg-navy-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-accent-blue outline-none transition-all"
              required
            />
          </div>
          <button 
            type="submit"
            className="w-full py-4 bg-accent-blue text-white font-display text-xl uppercase tracking-widest hover:bg-accent-blue/80 transition-all shadow-[0_0_20px_rgba(79,142,247,0.3)]"
          >
            Join Arena
          </button>
        </form>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-display uppercase tracking-tighter text-white">Live Arena</h2>
            <p className="text-slate-400">Real-time competitive guessing</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-navy-900/50 px-4 py-2 rounded-xl border border-white/10 flex items-center gap-2">
              <Clock size={16} className="text-accent-blue" />
              <span className="font-mono text-xl text-white">{timeLeft}s</span>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {currentQuestion ? (
            <motion.div 
              key="question"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-card p-12 border-2 border-white/10 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 h-1 bg-accent-blue transition-all duration-1000" style={{ width: `${(timeLeft / 15) * 100}%` }} />
              
              <h3 className="text-4xl font-display uppercase tracking-tighter text-white mb-12 text-center leading-tight">
                {currentQuestion.question}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentQuestion.options.map((option: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => handleGuess(option)}
                    disabled={hasGuessed}
                    className={`p-6 rounded-2xl border-2 font-bold text-lg transition-all ${
                      hasGuessed 
                        ? 'opacity-50 cursor-not-allowed border-white/5 bg-white/5' 
                        : 'border-white/10 hover:border-accent-blue hover:bg-accent-blue/10 bg-navy-900/50'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="waiting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-20 border-2 border-dashed border-white/10 flex flex-col items-center justify-center text-center"
            >
              {lastResult?.ended ? (
                <div className="space-y-4">
                  <h3 className="text-2xl font-bold text-slate-400 uppercase tracking-widest">Question Ended</h3>
                  <p className="text-5xl font-display text-white uppercase tracking-tighter">Correct Answer: {lastResult.answer}</p>
                  <p className="text-slate-500 italic">Next question starting soon...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <RotateCcw size={48} className="text-accent-blue animate-spin mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-white uppercase tracking-widest">Preparing Arena</h3>
                  <p className="text-slate-400">Waiting for the next challenge to begin...</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {lastResult && !lastResult.ended && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`p-6 rounded-2xl border-2 flex items-center justify-between ${
              lastResult.correct 
                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                : 'bg-red-500/10 border-red-500 text-red-400'
            }`}
          >
            <div className="flex items-center gap-4">
              {lastResult.correct ? <CheckCircle2 size={32} /> : <AlertCircle size={32} />}
              <div>
                <p className="font-bold text-xl uppercase tracking-tight">
                  {lastResult.correct ? 'Brilliant Guess!' : 'Not Quite...'}
                </p>
                <p className="text-sm opacity-80">
                  {lastResult.correct ? `You earned ${lastResult.points} points for speed.` : 'Better luck on the next one!'}
                </p>
              </div>
            </div>
            {lastResult.correct && (
              <div className="text-3xl font-display italic">+{lastResult.points}</div>
            )}
          </motion.div>
        )}
      </div>

      <div className="space-y-6">
        <div className="glass-card p-6 border-2 border-white/10">
          <div className="flex items-center gap-2 mb-6">
            <Trophy size={20} className="text-amber-400" />
            <h3 className="font-bold uppercase tracking-widest text-sm">Leaderboard</h3>
          </div>
          <div className="space-y-3">
            {players.map((p, i) => (
              <div 
                key={p.id} 
                className={`flex items-center justify-between p-3 rounded-xl border ${
                  p.id === socket?.id ? 'bg-accent-blue/10 border-accent-blue' : 'bg-white/5 border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    i === 0 ? 'bg-amber-400 text-black' : 
                    i === 1 ? 'bg-slate-300 text-black' : 
                    i === 2 ? 'bg-amber-700 text-white' : 'bg-white/10 text-slate-400'
                  }`}>
                    {i + 1}
                  </span>
                  <span className="font-medium text-white">{p.name} {p.id === socket?.id && '(You)'}</span>
                </div>
                <span className="font-mono font-bold text-accent-blue">{p.score}</span>
              </div>
            ))}
            {players.length === 0 && (
              <p className="text-center text-slate-500 py-4 italic text-sm">No players in arena yet...</p>
            )}
          </div>
        </div>

        <div className="glass-card p-6 border-2 border-white/10 bg-accent-blue/5">
          <h4 className="font-bold text-xs uppercase tracking-widest text-accent-blue mb-4">How to Play</h4>
          <ul className="space-y-3 text-xs text-slate-400">
            <li className="flex gap-2">
              <span className="text-accent-blue font-bold">01.</span>
              Wait for a question to appear in the arena.
            </li>
            <li className="flex gap-2">
              <span className="text-accent-blue font-bold">02.</span>
              Guess the correct answer as fast as possible.
            </li>
            <li className="flex gap-2">
              <span className="text-accent-blue font-bold">03.</span>
              Points are awarded based on remaining time.
            </li>
            <li className="flex gap-2">
              <span className="text-accent-blue font-bold">04.</span>
              Compete for the top spot on the leaderboard!
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function ScholarshipFinder({ ai }: { ai: GoogleGenAI | null }) {
  const [profile, setProfile] = useState({
    major: '',
    gpa: '',
    interests: '',
    background: ''
  });
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedScholarship, setSelectedScholarship] = useState<Scholarship | null>(null);
  const [essayPrompt, setEssayPrompt] = useState('');
  const [essayDraft, setEssayDraft] = useState('');
  const [isGeneratingEssay, setIsGeneratingEssay] = useState(false);
  const [savedApplications, setSavedApplications] = useState<ScholarshipApplication[]>([]);

  const findScholarships = async () => {
    if (!ai) return;
    setIsSearching(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Find 5 real or highly probable scholarships for a student with these details:
          Major: ${profile.major}
          GPA: ${profile.gpa}
          Interests: ${profile.interests}
          Background: ${profile.background}
          Return the results as a JSON array of Scholarship objects.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                provider: { type: Type.STRING },
                amount: { type: Type.STRING },
                deadline: { type: Type.STRING },
                description: { type: Type.STRING },
                eligibility: { type: Type.ARRAY, items: { type: Type.STRING } },
                requirements: { type: Type.ARRAY, items: { type: Type.STRING } },
                category: { type: Type.STRING },
                websiteUrl: { type: Type.STRING }
              },
              required: ["id", "title", "provider", "amount", "deadline", "description", "eligibility", "requirements", "category"]
            }
          }
        }
      });

      const data = JSON.parse(response.text || '[]');
      setScholarships(data);
    } catch (error) {
      console.error("Error finding scholarships:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const generateEssayDraft = async () => {
    if (!ai || !selectedScholarship) return;
    setIsGeneratingEssay(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Write a compelling scholarship essay draft for the following:
          Scholarship: ${selectedScholarship.title}
          Prompt: ${essayPrompt}
          Student Profile: Major in ${profile.major}, GPA ${profile.gpa}, Interests: ${profile.interests}.
          Focus on personal growth, academic goals, and financial need if applicable.`,
      });
      setEssayDraft(response.text || '');
    } catch (error) {
      console.error("Error generating essay:", error);
    } finally {
      setIsGeneratingEssay(false);
    }
  };

  const saveApplication = () => {
    if (!selectedScholarship) return;
    const newApp: ScholarshipApplication = {
      id: Math.random().toString(36).substr(2, 9),
      scholarshipId: selectedScholarship.id,
      status: 'draft',
      essayDraft: essayDraft,
      lastModified: new Date().toISOString()
    };
    setSavedApplications([...savedApplications, newApp]);
    alert("Application draft saved!");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-display uppercase tracking-tighter text-white">AI Scholarship Finder</h2>
          <p className="text-slate-400">Personalized opportunities & application assistance</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-navy-900/50 px-4 py-2 rounded-xl border border-white/10 flex items-center gap-2">
            <Briefcase size={16} className="text-accent-blue" />
            <span className="text-sm font-bold text-white uppercase tracking-widest">{savedApplications.length} Saved</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Section */}
        <div className="space-y-6">
          <div className="glass-card p-6 border-2 border-white/10">
            <h3 className="font-bold uppercase tracking-widest text-sm text-accent-blue mb-6">Your Profile</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Major / Field</label>
                <input 
                  type="text" 
                  value={profile.major}
                  onChange={(e) => setProfile({...profile, major: e.target.value})}
                  placeholder="e.g. Computer Science"
                  className="w-full bg-navy-900/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-accent-blue outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Current GPA</label>
                <input 
                  type="text" 
                  value={profile.gpa}
                  onChange={(e) => setProfile({...profile, gpa: e.target.value})}
                  placeholder="e.g. 3.8"
                  className="w-full bg-navy-900/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-accent-blue outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Interests / Extracurriculars</label>
                <textarea 
                  value={profile.interests}
                  onChange={(e) => setProfile({...profile, interests: e.target.value})}
                  placeholder="e.g. AI research, volunteering, music"
                  className="w-full bg-navy-900/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-accent-blue outline-none h-20"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Background / Diversity</label>
                <textarea 
                  value={profile.background}
                  onChange={(e) => setProfile({...profile, background: e.target.value})}
                  placeholder="e.g. First-gen student, underrepresented group"
                  className="w-full bg-navy-900/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-accent-blue outline-none h-20"
                />
              </div>
              <button 
                onClick={findScholarships}
                disabled={isSearching}
                className="w-full py-3 bg-accent-blue text-white font-bold uppercase text-xs tracking-widest hover:bg-accent-blue/80 transition-all flex items-center justify-center gap-2"
              >
                {isSearching ? <RotateCcw size={16} className="animate-spin" /> : <Search size={16} />}
                Find Scholarships
              </button>
            </div>
          </div>

          {savedApplications.length > 0 && (
            <div className="glass-card p-6 border-2 border-white/10">
              <h3 className="font-bold uppercase tracking-widest text-sm text-slate-400 mb-4">Saved Drafts</h3>
              <div className="space-y-2">
                {savedApplications.map(app => (
                  <div key={app.id} className="p-3 bg-white/5 rounded-lg border border-white/5 flex justify-between items-center">
                    <span className="text-xs text-white truncate max-w-[150px]">App #{app.id}</span>
                    <span className="text-[10px] font-bold uppercase text-accent-blue">{app.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2 space-y-6">
          {scholarships.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scholarships.map(s => (
                <motion.div 
                  key={s.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => setSelectedScholarship(s)}
                  className={`p-6 glass-card border-2 cursor-pointer transition-all ${selectedScholarship?.id === s.id ? 'border-accent-blue bg-accent-blue/5' : 'border-white/10 hover:border-white/30'}`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className="px-2 py-1 bg-accent-blue/20 text-accent-blue text-[10px] font-bold uppercase rounded">{s.category}</span>
                    <span className="text-emerald-400 font-mono font-bold">{s.amount}</span>
                  </div>
                  <h4 className="text-lg font-bold text-white mb-1">{s.title}</h4>
                  <p className="text-xs text-slate-400 mb-4">{s.provider}</p>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase">
                    <Clock size={12} />
                    Deadline: {s.deadline}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-2xl text-slate-500">
              <GraduationCap size={48} className="mb-4 opacity-20" />
              <p>Enter your profile details to find matching scholarships.</p>
            </div>
          )}

          {/* Helper Section */}
          <AnimatePresence mode="wait">
            {selectedScholarship && (
              <motion.div 
                key="helper"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass-card p-8 border-2 border-accent-blue/30"
              >
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h3 className="text-2xl font-display uppercase tracking-tighter text-white">{selectedScholarship.title}</h3>
                    <p className="text-slate-400">{selectedScholarship.provider}</p>
                  </div>
                  {selectedScholarship.websiteUrl && (
                    <a href={selectedScholarship.websiteUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 rounded-lg hover:bg-white/10 text-slate-400">
                      <ExternalLink size={20} />
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div>
                    <h5 className="text-[10px] font-bold uppercase text-accent-blue tracking-widest mb-3">Eligibility</h5>
                    <ul className="space-y-2">
                      {selectedScholarship.eligibility.map((e, i) => (
                        <li key={i} className="text-xs text-slate-300 flex gap-2">
                          <span className="text-accent-blue">•</span> {e}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="text-[10px] font-bold uppercase text-accent-blue tracking-widest mb-3">Requirements</h5>
                    <ul className="space-y-2">
                      {selectedScholarship.requirements.map((r, i) => (
                        <li key={i} className="text-xs text-slate-300 flex gap-2">
                          <span className="text-accent-blue">•</span> {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-6 pt-8 border-t border-white/10">
                  <div className="flex items-center gap-2 mb-4">
                    <FileEdit size={18} className="text-accent-blue" />
                    <h4 className="font-bold uppercase tracking-widest text-sm text-white">AI Application Helper</h4>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Essay Prompt</label>
                      <textarea 
                        value={essayPrompt}
                        onChange={(e) => setEssayPrompt(e.target.value)}
                        placeholder="Paste the scholarship essay prompt here..."
                        className="w-full bg-navy-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-accent-blue outline-none h-24"
                      />
                    </div>
                    
                    <div className="flex gap-4">
                      <button 
                        onClick={generateEssayDraft}
                        disabled={isGeneratingEssay || !essayPrompt}
                        className="flex-1 py-3 bg-white text-black font-bold uppercase text-xs tracking-widest hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                      >
                        {isGeneratingEssay ? <RotateCcw size={16} className="animate-spin" /> : <Sparkles size={16} />}
                        Generate Essay Draft
                      </button>
                      <button 
                        onClick={saveApplication}
                        className="px-6 py-3 border border-white/10 text-white font-bold uppercase text-xs tracking-widest hover:bg-white/5 transition-all flex items-center gap-2"
                      >
                        <Save size={16} />
                        Save Draft
                      </button>
                    </div>

                    {essayDraft && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-6 bg-navy-900/80 rounded-2xl border border-white/10"
                      >
                        <h5 className="text-[10px] font-bold uppercase text-emerald-400 tracking-widest mb-4">AI Generated Draft</h5>
                        <div className="prose prose-invert prose-sm max-w-none">
                          <p className="whitespace-pre-wrap text-slate-300 leading-relaxed">{essayDraft}</p>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

