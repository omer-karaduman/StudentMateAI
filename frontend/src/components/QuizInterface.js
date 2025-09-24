import React, { useState, useEffect } from 'react';
import { chatService } from '../services/api';

const QuizInterface = ({ document, onBack, onStartOver }) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [showSettings, setShowSettings] = useState(true);
    const [quizSettings, setQuizSettings] = useState({
        totalQuestions: 5,
        multipleChoiceCount: 3,
        writtenCount: 2,
        difficulty: 'medium'
    });
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [writtenAnswers, setWrittenAnswers] = useState({});
    const [showResults, setShowResults] = useState(false);
    const [quizResult, setQuizResult] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [mistakeAnalysis, setMistakeAnalysis] = useState(null);
    const [writtenEvaluations, setWrittenEvaluations] = useState({});

    useEffect(() => {
        // Quiz will be generated when user clicks start quiz button
    }, []);

    // Function to render formatted analysis
    const renderAnalysis = (analysisText) => {
        const sections = analysisText.split(/(?=QUESTION-BY-QUESTION ANALYSIS:|OVERALL ASSESSMENT:|MOTIVATIONAL CONCLUSION:)/);
        
        return (
            <div className="space-y-6">
                {sections.map((section, index) => {
                    if (!section.trim()) return null;
                    
                    if (section.includes('QUESTION-BY-QUESTION ANALYSIS:')) {
                        return renderQuestionAnalysis(section, index);
                    } else if (section.includes('OVERALL ASSESSMENT:')) {
                        return renderOverallAssessment(section, index);
                    } else if (section.includes('MOTIVATIONAL CONCLUSION:')) {
                        return renderMotivationalConclusion(section, index);
                    }
                    return null;
                })}
            </div>
        );
    };

    // Render individual question analysis
    const renderQuestionAnalysis = (section, index) => {
        const questions = section.split(/(?=Question \d+ Analysis:)/).filter(q => q.trim());
        
        return (
            <div key={index} className="glass-effect p-4 rounded-xl border border-blue-400/30">
                <h4 className="text-lg font-semibold text-blue-300 mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Question-by-Question Analysis
                </h4>
                <div className="space-y-4">
                    {questions.map((question, qIndex) => {
                        if (!question.includes('Question') || !question.includes('Analysis:')) return null;
                        
                        const lines = question.split('\n').filter(line => line.trim());
                        const questionTitle = lines[0];
                        const bulletPoints = lines.slice(1).filter(line => line.trim().startsWith('•'));
                        
                        return (
                            <div key={qIndex} className="bg-slate-800/50 p-4 rounded-lg border border-slate-700/50">
                                <h5 className="font-medium text-slate-100 mb-3">{questionTitle}</h5>
                                <div className="space-y-2">
                                    {bulletPoints.map((point, pIndex) => (
                                        <div key={pIndex} className="flex items-start space-x-2">
                                            <span className="text-blue-400 mt-1">•</span>
                                            <span className="text-slate-200 text-sm leading-relaxed">
                                                {point.replace('•', '').trim()}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    // Render overall assessment
    const renderOverallAssessment = (section, index) => {
        const lines = section.split('\n').filter(line => line.trim());
        const bulletPoints = lines.slice(1).filter(line => line.trim().startsWith('•'));
        
        return (
            <div key={index} className="glass-effect p-4 rounded-xl border border-green-400/30">
                <h4 className="text-lg font-semibold text-green-300 mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Overall Assessment
                </h4>
                <div className="space-y-2">
                    {bulletPoints.map((point, pIndex) => (
                        <div key={pIndex} className="flex items-start space-x-2">
                            <span className="text-green-400 mt-1">•</span>
                            <span className="text-slate-200 text-sm leading-relaxed">
                                {point.replace('•', '').trim()}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    // Render motivational conclusion
    const renderMotivationalConclusion = (section, index) => {
        const lines = section.split('\n').filter(line => line.trim());
        const bulletPoints = lines.slice(1).filter(line => line.trim().startsWith('•'));
        
        return (
            <div key={index} className="glass-effect p-4 rounded-xl border border-purple-400/30">
                <h4 className="text-lg font-semibold text-purple-300 mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    Motivational Message
                </h4>
                <div className="space-y-2">
                    {bulletPoints.map((point, pIndex) => (
                        <div key={pIndex} className="flex items-start space-x-2">
                            <span className="text-purple-400 mt-1">•</span>
                            <span className="text-slate-200 text-sm leading-relaxed">
                                {point.replace('•', '').trim()}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const generateQuiz = async () => {
        setIsGenerating(true);
        setShowSettings(false);
        try {
            console.log('Starting quiz generation with settings:', quizSettings);

            const response = await chatService.generateQuizWithSettings('burak', quizSettings);
            console.log('Raw API response:', response);

            try {
                const quizData = typeof response === 'string' ? JSON.parse(response) : response;
                console.log('Parsed quiz data:', quizData);

                if (quizData.error) {
                    console.error('Quiz error:', quizData.error);
                    setQuestions(getDefaultQuestions());
                    return;
                }

                if (quizData.questions && Array.isArray(quizData.questions)) {
                    const convertedQuestions = quizData.questions.map((q, index) => {
                        console.log(`Converting question ${index + 1}:`, q);

                        // Written question check
                        if (q.type === 'written') {
                            return {
                                question: q.question,
                                type: 'written',
                                expectedAnswer: q.answer,
                                options: null,
                                correctAnswer: null,
                                explanation: `Expected answer: ${q.answer}`,
                                originalOptions: null
                            };
                        }

                        // Multiple choice question
                        const answerLetter = q.answer;
                        const correctAnswerIndex = answerLetter === 'A' ? 0 :
                            answerLetter === 'B' ? 1 :
                                answerLetter === 'C' ? 2 : 3;

                        return {
                            question: q.question,
                            type: 'multiple_choice',
                            options: [
                                `A) ${q.options.A}`,
                                `B) ${q.options.B}`,
                                `C) ${q.options.C}`,
                                `D) ${q.options.D}`
                            ],
                            correctAnswer: correctAnswerIndex,
                            explanation: `Correct answer: ${answerLetter}) ${q.options[answerLetter]}`,
                            originalOptions: q.options
                        };
                    });

                    console.log('Converted questions:', convertedQuestions);
                    setQuestions(convertedQuestions);
                    console.log('Quiz loaded successfully with', convertedQuestions.length, 'questions');
                } else {
                    console.error('Invalid quiz format - no questions array:', quizData);
                    setQuestions(getDefaultQuestions());
                }
            } catch (parseError) {
                console.error('Quiz parse error:', parseError);
                console.log('Failed to parse response:', response);
                setQuestions(getDefaultQuestions());
            }
        } catch (error) {
            console.error('Quiz generation network error:', error);
            setQuestions(getDefaultQuestions());
        } finally {
            setIsGenerating(false);
        }
    };

    const getDefaultQuestions = () => [
        {
            question: "There was an issue during document upload. Please try again.",
            type: 'multiple_choice',
            options: [
                "A) Re-upload the document",
                "B) Refresh the page",
                "C) Try a different document",
                "D) Get support"
            ],
            correctAnswer: 0,
            explanation: "Please re-upload your document and try again.",
            originalOptions: { A: "Re-upload the document", B: "Refresh the page", C: "Try a different document", D: "Get support" }
        }
    ];

    const handleSettingsChange = (field, value) => {
        const newValue = parseInt(value) || value;
        let newSettings = { ...quizSettings };
        
        if (field === 'totalQuestions') {
            // Toplam soru sayısı değiştiğinde oranları koru
            const total = newValue;
            const currentTotal = newSettings.multipleChoiceCount + newSettings.writtenCount;
            
            if (currentTotal > 0) {
                const mcRatio = newSettings.multipleChoiceCount / currentTotal;
                newSettings.totalQuestions = total;
                newSettings.multipleChoiceCount = Math.round(total * mcRatio);
                newSettings.writtenCount = total - newSettings.multipleChoiceCount;
            } else {
                // İlk kez ayarlanıyorsa default dağılım
                newSettings.totalQuestions = total;
                newSettings.multipleChoiceCount = Math.floor(total * 0.6); // %60 çoktan seçmeli
                newSettings.writtenCount = total - newSettings.multipleChoiceCount;
            }
        } else if (field === 'multipleChoiceCount') {
            // Çoktan seçmeli soru sayısı değiştiğinde yazılı soruları ayarla
            const mcCount = Math.min(newValue, newSettings.totalQuestions);
            newSettings.multipleChoiceCount = mcCount;
            newSettings.writtenCount = newSettings.totalQuestions - mcCount;
        } else if (field === 'writtenCount') {
            // Yazılı soru sayısı değiştiğinde çoktan seçmeli soruları ayarla
            const writtenCount = Math.min(newValue, newSettings.totalQuestions);
            newSettings.writtenCount = writtenCount;
            newSettings.multipleChoiceCount = newSettings.totalQuestions - writtenCount;
        } else {
            // Zorluk seviyesi gibi diğer alanlar
            newSettings[field] = newValue;
        }
        
        setQuizSettings(newSettings);
    };

    const startQuiz = () => {
        generateQuiz();
    };

    const resetToSettings = () => {
        setShowSettings(true);
        setQuestions([]);
        setCurrentQuestionIndex(0);
        setSelectedAnswers({});
        setWrittenAnswers({});
        setShowResults(false);
        setQuizResult(null);
        setMistakeAnalysis(null);
        setWrittenEvaluations({});
    };

    const renderQuizSettings = () => (
        <div className="min-h-screen flex items-center justify-center p-6 relative page-enter">
            {/* Animated Background Elements - Same as LandingPage */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
            </div>

            <div className="text-center max-w-2xl mx-auto relative z-10">
                {/* Header */}
                <div className="mb-8 content-animate">
                    <div className="w-16 h-16 mx-auto mb-4 glass-effect rounded-full flex items-center justify-center neon-glow">
                        <svg className="w-8 h-8 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <h1 className="text-4xl font-bold gradient-text mb-2">Quiz Settings</h1>
                    <p className="text-lg text-indigo-200/80">Customize your quiz experience</p>
                </div>

                {/* Settings Card */}
                <div className="card neon-glow p-8 mb-8 content-animate">
                    <div className="space-y-8">
                        {/* Total Questions */}
                        <div>
                            <label className="block text-lg font-medium text-indigo-200 mb-3">
                                Total Questions: <span className="text-purple-300 font-bold">{quizSettings.totalQuestions}</span>
                            </label>
                            <input
                                type="range"
                                min="3"
                                max="15"
                                value={quizSettings.totalQuestions}
                                onChange={(e) => handleSettingsChange('totalQuestions', e.target.value)}
                                className="w-full h-4 bg-gradient-to-r from-purple-900/40 to-pink-900/40 rounded-lg appearance-none cursor-pointer slider"
                                style={{
                                    background: `linear-gradient(to right, 
                                        #7c3aed 0%, 
                                        #7c3aed ${(quizSettings.totalQuestions - 3) / 12 * 100}%, 
                                        rgba(139, 92, 246, 0.2) ${(quizSettings.totalQuestions - 3) / 12 * 100}%, 
                                        rgba(139, 92, 246, 0.2) 100%)`
                                }}
                            />
                            <div className="flex justify-between text-sm text-purple-300/70 mt-2">
                                <span>3</span>
                                <span>15</span>
                            </div>
                        </div>

                        {/* Question Distribution */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-base font-medium text-indigo-200 mb-3">
                                    Multiple Choice: <span className="text-cyan-300 font-bold">{quizSettings.multipleChoiceCount}</span>
                                </label>
                                <input
                                    type="range"
                                    min="0"
                                    max={quizSettings.totalQuestions}
                                    value={quizSettings.multipleChoiceCount}
                                    onChange={(e) => handleSettingsChange('multipleChoiceCount', e.target.value)}
                                    className="w-full h-4 rounded-lg appearance-none cursor-pointer slider"
                                    style={{
                                        background: `linear-gradient(to right, 
                                            #06b6d4 0%, 
                                            #06b6d4 ${quizSettings.multipleChoiceCount / quizSettings.totalQuestions * 100}%, 
                                            rgba(6, 182, 212, 0.2) ${quizSettings.multipleChoiceCount / quizSettings.totalQuestions * 100}%, 
                                            rgba(6, 182, 212, 0.2) 100%)`
                                    }}
                                />
                            </div>
                            
                            <div>
                                <label className="block text-base font-medium text-indigo-200 mb-3">
                                    Written Questions: <span className="text-emerald-300 font-bold">{quizSettings.writtenCount}</span>
                                </label>
                                <input
                                    type="range"
                                    min="0"
                                    max={quizSettings.totalQuestions}
                                    value={quizSettings.writtenCount}
                                    onChange={(e) => handleSettingsChange('writtenCount', e.target.value)}
                                    className="w-full h-4 rounded-lg appearance-none cursor-pointer slider"
                                    style={{
                                        background: `linear-gradient(to right, 
                                            #10b981 0%, 
                                            #10b981 ${quizSettings.writtenCount / quizSettings.totalQuestions * 100}%, 
                                            rgba(16, 185, 129, 0.2) ${quizSettings.writtenCount / quizSettings.totalQuestions * 100}%, 
                                            rgba(16, 185, 129, 0.2) 100%)`
                                    }}
                                />
                            </div>
                        </div>

                        {/* Difficulty Level */}
                        <div>
                            <label className="block text-lg font-medium text-indigo-200 mb-4">
                                Difficulty Level
                            </label>
                            <div className="grid grid-cols-3 gap-4">
                                <button
                                    onClick={() => handleSettingsChange('difficulty', 'easy')}
                                    className={`py-4 px-4 rounded-xl font-medium transition-all duration-300 flex flex-col items-center space-y-2 ${
                                        quizSettings.difficulty === 'easy'
                                            ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30 scale-105'
                                            : 'glass-effect text-green-300 hover:bg-green-600/20 hover:text-white hover:scale-105'
                                    }`}
                                >
                                    <div className="text-2xl">🌱</div>
                                    <span>Easy</span>
                                </button>
                                <button
                                    onClick={() => handleSettingsChange('difficulty', 'medium')}
                                    className={`py-4 px-4 rounded-xl font-medium transition-all duration-300 flex flex-col items-center space-y-2 ${
                                        quizSettings.difficulty === 'medium'
                                            ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/30 scale-105'
                                            : 'glass-effect text-amber-300 hover:bg-amber-600/20 hover:text-white hover:scale-105'
                                    }`}
                                >
                                    <div className="text-2xl">⚡</div>
                                    <span>Medium</span>
                                </button>
                                <button
                                    onClick={() => handleSettingsChange('difficulty', 'hard')}
                                    className={`py-4 px-4 rounded-xl font-medium transition-all duration-300 flex flex-col items-center space-y-2 ${
                                        quizSettings.difficulty === 'hard'
                                            ? 'bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-lg shadow-red-500/30 scale-105'
                                            : 'glass-effect text-red-300 hover:bg-red-600/20 hover:text-white hover:scale-105'
                                    }`}
                                >
                                    <div className="text-2xl">🔥</div>
                                    <span>Hard</span>
                                </button>
                            </div>
                        </div>

                        {/* Summary */}
                        <div className="glass-effect rounded-lg p-6">
                            <h3 className="text-lg font-semibold text-indigo-200 mb-4 flex items-center">
                                <div className="mr-3 p-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg">
                                    <svg className="w-5 h-5 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                                Quiz Summary
                            </h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-gradient-to-r from-purple-500/20 to-indigo-500/20 rounded-lg">
                                        <svg className="w-6 h-6 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-indigo-300 font-medium">Total Questions</div>
                                        <div className="text-indigo-100 text-lg font-bold">{quizSettings.totalQuestions}</div>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <div className={`p-2 rounded-lg ${
                                        quizSettings.difficulty === 'easy' ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20' :
                                        quizSettings.difficulty === 'medium' ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20' :
                                        'bg-gradient-to-r from-red-500/20 to-rose-500/20'
                                    }`}>
                                        <svg className={`w-6 h-6 ${
                                            quizSettings.difficulty === 'easy' ? 'text-green-300' :
                                            quizSettings.difficulty === 'medium' ? 'text-amber-300' :
                                            'text-red-300'
                                        }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-indigo-300 font-medium">Difficulty</div>
                                        <div className={`text-lg font-bold capitalize ${
                                            quizSettings.difficulty === 'easy' ? 'text-green-200' :
                                            quizSettings.difficulty === 'medium' ? 'text-amber-200' :
                                            'text-red-200'
                                        }`}>{quizSettings.difficulty}</div>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-lg">
                                        <svg className="w-6 h-6 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-cyan-300 font-medium">Multiple Choice</div>
                                        <div className="text-cyan-100 text-lg font-bold">{quizSettings.multipleChoiceCount}</div>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-gradient-to-r from-emerald-500/20 to-green-500/20 rounded-lg">
                                        <svg className="w-6 h-6 text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-emerald-300 font-medium">Written</div>
                                        <div className="text-emerald-100 text-lg font-bold">{quizSettings.writtenCount}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 content-animate">
                    <button
                        onClick={onBack}
                        className="flex-1 py-4 px-6 glass-effect text-indigo-200 rounded-lg hover:bg-indigo-600/20 transition-all duration-300 font-medium flex items-center justify-center space-x-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        <span>Back</span>
                    </button>
                    <button
                        onClick={startQuiz}
                        className="flex-1 py-4 px-6 btn-primary font-medium flex items-center justify-center space-x-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                        <span>Start Quiz</span>
                    </button>
                </div>
            </div>
        </div>
    );

    const handleAnswerSelect = (optionIndex) => {
        setSelectedAnswers({
            ...selectedAnswers,
            [currentQuestionIndex]: optionIndex
        });
    };

    const handleWrittenAnswerChange = (value) => {
        setWrittenAnswers({
            ...writtenAnswers,
            [currentQuestionIndex]: value
        });
    };

    const nextQuestion = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };

    const prevQuestion = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const finishQuiz = async () => {
        setIsAnalyzing(true);

        try {
            // Evaluate written questions
            const evaluations = {};
            for (let i = 0; i < questions.length; i++) {
                const question = questions[i];
                if (question.type === 'written') {
                    const userAnswer = writtenAnswers[i] || '';
                    const evaluation = await chatService.evaluateWrittenAnswer(
                        question.question,
                        userAnswer,
                        question.expectedAnswer,
                        'burak'
                    );
                    evaluations[i] = evaluation;
                }
            }
            setWrittenEvaluations(evaluations);

            // Calculate general results
            const result = calculateMixedResults(evaluations);
            setQuizResult(result);
            setShowResults(true);

        } catch (error) {
            console.error('Quiz evaluation error:', error);
            const manualResult = calculateMixedResults({});
            setQuizResult(manualResult);
            setShowResults(true);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const calculateMixedResults = (writtenEvals) => {
        let totalScore = 0;
        let totalPossible = 0;
        const wrongAnswers = [];

        questions.forEach((question, index) => {
            if (question.type === 'written') {
                // Written question evaluation
                const evaluation = writtenEvals[index];
                if (evaluation) {
                    totalScore += evaluation.score;
                    totalPossible += 100;
                    
                    if (!evaluation.isCorrect) {
                        wrongAnswers.push({
                            question: question.question,
                            userAnswer: evaluation.userAnswer,
                            correctAnswer: evaluation.correctAnswer,
                            explanation: evaluation.feedback,
                            type: 'written',
                            score: evaluation.score
                        });
                    }
                } else {
                    totalPossible += 100;
                }
            } else {
                // Multiple choice question evaluation
                totalPossible += 100;
                const userAnswer = selectedAnswers[index];
                if (userAnswer === question.correctAnswer) {
                    totalScore += 100;
                } else {
                    totalScore += 0;
                    wrongAnswers.push({
                        question: question.question,
                        userAnswer: question.options[userAnswer] || 'No answer provided',
                        correctAnswer: question.options[question.correctAnswer],
                        explanation: question.explanation,
                        type: 'multiple_choice',
                        score: 0
                    });
                }
            }
        });

        return {
            score: totalScore,
            totalPossible: totalPossible,
            percentage: Math.round((totalScore / totalPossible) * 100),
            wrongAnswers: wrongAnswers,
            writtenEvaluations: writtenEvals
        };
    };

    const calculateManualResults = () => {
        return calculateMixedResults({});
    };

    const restartQuiz = () => {
        setCurrentQuestionIndex(0);
        setSelectedAnswers({});
        setWrittenAnswers({});
        setWrittenEvaluations({});
        setShowResults(false);
        setQuizResult(null);
        setMistakeAnalysis(null);
        generateQuiz();
    };

    const analyzeMistakes = async () => {
        if (!quizResult || !quizResult.wrongAnswers || quizResult.wrongAnswers.length === 0) {
            setMistakeAnalysis("Congratulations! You answered all questions correctly. No analysis needed!");
            return;
        }

        setIsAnalyzing(true);
        try {
            // Prepare wrong answers for analysis
            const wrongAnswersForAnalysis = quizResult.wrongAnswers.map((mistake, index) => ({
                questionNumber: index + 1,
                questionText: mistake.question,
                correctAnswer: mistake.correctAnswer,
                studentAnswer: mistake.userAnswer
            }));

            const analysis = await chatService.analyzeMistakes(wrongAnswersForAnalysis, 'burak');
            setMistakeAnalysis(analysis.analysis);
        } catch (error) {
            console.error('Mistake analysis error:', error);
            setMistakeAnalysis("Sorry, there was an error analyzing your mistakes. Please try again later.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    if (isGenerating) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-6">
                        <div className="w-full h-full border-4 border-indigo-300/30 border-t-indigo-400 rounded-full animate-spin"></div>
                    </div>
                    <h2 className="text-2xl font-semibold text-indigo-100 mb-2">
                        Preparing Quiz
                    </h2>
                    <p className="text-indigo-300">
                        Generating questions from your document<span className="loading-dots"></span>
                    </p>
                </div>
            </div>
        );
    }

    if (showResults) {
        return (
            <div className="min-h-screen p-6">
                {/* Header */}
                <div className="glass-effect border-b border-indigo-400/30 p-4 backdrop-blur-xl mb-8">
                    <div className="max-w-4xl mx-auto flex items-center justify-between">
                        <div className="flex items-center">
                            <button
                                onClick={onBack}
                                className="mr-4 p-2 hover:bg-indigo-500/20 rounded-full transition-all duration-300 text-indigo-200 hover:text-white"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <h1 className="text-xl font-bold text-indigo-100">Quiz Results</h1>
                        </div>
                        <button onClick={onStartOver} className="btn-secondary text-sm">
                            New Document
                        </button>
                    </div>
                </div>

                <div className="max-w-4xl mx-auto">
                    {/* Score Card */}
                    <div className="card p-8 mb-8 text-center neon-glow">
                        <div className="mb-6">
                            <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center text-3xl font-bold mb-4 ${
                                quizResult.percentage >= 80 ? 'bg-green-500/20 text-green-400 border border-green-400/30' :
                                    quizResult.percentage >= 60 ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-400/30' :
                                        'bg-red-500/20 text-red-400 border border-red-400/30'
                            }`}>
                                {quizResult.percentage}%
                            </div>
                            <h2 className="text-2xl font-bold text-indigo-100 mb-2">
                                Quiz Completed!
                            </h2>
                            <p className="text-lg text-indigo-300">
                                {quizResult.score} / {quizResult.totalPossible} points ({quizResult.percentage}%)
                            </p>
                        </div>

                        <div className="flex justify-center space-x-4 flex-wrap">
                            <button onClick={restartQuiz} className="btn-primary">
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                New Quiz
                            </button>
                            {quizResult.wrongAnswers && quizResult.wrongAnswers.length > 0 && (
                                <button 
                                    onClick={analyzeMistakes} 
                                    disabled={isAnalyzing}
                                    className="btn-secondary bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border-blue-400/30"
                                >
                                    {isAnalyzing ? (
                                        <>
                                            <div className="w-4 h-4 mr-2 border-2 border-blue-300/30 border-t-blue-300 rounded-full animate-spin"></div>
                                            Analyzing...
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                            </svg>
                                            Analyze Mistakes
                                        </>
                                    )}
                                </button>
                            )}
                            <button onClick={resetToSettings} className="btn-secondary">
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                Quiz Settings
                            </button>
                            <button onClick={onBack} className="btn-secondary">
                                Go Back
                            </button>
                        </div>
                    </div>

                    {/* Wrong Answers */}
                    {quizResult.wrongAnswers && quizResult.wrongAnswers.length > 0 && (
                        <div className="card p-6 mb-8">
                            <h3 className="text-xl font-semibold text-indigo-100 mb-4 flex items-center">
                                <svg className="w-5 h-5 mr-2 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Incorrect Answers
                            </h3>
                            <div className="space-y-4">
                                {quizResult.wrongAnswers.map((mistake, index) => (
                                    <div key={index} className="glass-effect p-4 rounded-xl border border-red-400/30">
                                        <div className="flex items-center mb-2">
                                            <p className="font-medium text-indigo-100 flex-1">{mistake.question}</p>
                                            {mistake.type === 'written' && (
                                                <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full">
                                                    Written Question - {mistake.score}/100 points
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-sm space-y-1">
                                            <p className="text-red-300">
                                                <span className="font-medium">Your answer:</span> {mistake.userAnswer}
                                            </p>
                                            <p className="text-green-300">
                                                <span className="font-medium">Correct answer:</span> {mistake.correctAnswer}
                                            </p>
                                            {mistake.explanation && (
                                                <p className="text-indigo-300 mt-2">{mistake.explanation}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* AI Analysis */}
                    {mistakeAnalysis && (
                        <div className="card p-6">
                            <h3 className="text-xl font-semibold text-indigo-100 mb-4 flex items-center">
                                <svg className="w-5 h-5 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                </svg>
                                AI Analysis
                            </h3>
                            {renderAnalysis(mistakeAnalysis)}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    const currentQuestion = questions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex === questions.length - 1;
    
    // Calculate answered question count (both multiple choice and written)
    const answeredQuestions = questions.filter((question, index) => {
        if (question.type === 'written') {
            return writtenAnswers[index] && writtenAnswers[index].trim().length > 0;
        } else {
            return selectedAnswers[index] !== undefined;
        }
    }).length;
    
    const allQuestionsAnswered = answeredQuestions === questions.length;

    if (showSettings) {
        return renderQuizSettings();
    }

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header */}
            <div className="glass-effect border-b border-indigo-400/30 p-4 backdrop-blur-xl">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center">
                        <button
                            onClick={onBack}
                            className="mr-4 p-2 hover:bg-indigo-500/20 rounded-full transition-all duration-300 text-indigo-200 hover:text-white"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <div>
                            <h1 className="text-xl font-bold text-indigo-100 flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                </svg>
                                Quiz
                            </h1>
                            <p className="text-sm text-indigo-300">{document.name}</p>
                        </div>
                    </div>
                    <button onClick={onStartOver} className="btn-secondary text-sm">
                        New Document
                    </button>
                </div>
            </div>

            {/* Progress */}
            <div className="glass-effect border-b border-indigo-400/30 p-4">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-indigo-300">
                            Question {currentQuestionIndex + 1} / {questions.length}
                        </span>
                        <span className="text-sm text-indigo-300">
                            {answeredQuestions} answered
                        </span>
                    </div>
                    <div className="w-full bg-indigo-900/30 rounded-full h-2">
                        <div
                            className="bg-gradient-to-r from-indigo-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            {/* Question */}
            <div className="flex-1 p-6">
                <div className="max-w-4xl mx-auto">
                    <div className="card p-8 mb-8">
                        <h2 className="text-xl md:text-2xl font-semibold text-indigo-100 mb-6 leading-relaxed">
                            {currentQuestion.question}
                        </h2>

                        {currentQuestion.type === 'written' ? (
                            // Written answer area
                            <div className="space-y-4">
                                <div className="flex items-center mb-2">
                                    <svg className="w-5 h-5 mr-2 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                    </svg>
                                    <span className="text-indigo-300 text-sm font-medium">Written Answer Question</span>
                                </div>
                                <textarea
                                    value={writtenAnswers[currentQuestionIndex] || ''}
                                    onChange={(e) => handleWrittenAnswerChange(e.target.value)}
                                    placeholder="Cevabınızı buraya yazın..."
                                    className="w-full p-4 rounded-xl border-2 border-indigo-400/30 bg-white/5 text-indigo-100 placeholder-indigo-400/50 focus:border-indigo-400 focus:bg-indigo-500/10 transition-all duration-300 min-h-[120px] resize-none"
                                    rows="5"
                                />
                                <p className="text-xs text-indigo-400/70">
                                    This answer will be evaluated and scored by AI.
                                </p>
                            </div>
                        ) : (
                            // Multiple choice questions
                            <div className="space-y-3">
                                {currentQuestion.options.map((option, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleAnswerSelect(index)}
                                        className={`
                                            w-full p-4 text-left rounded-xl border-2 transition-all duration-300
                                            ${selectedAnswers[currentQuestionIndex] === index
                                            ? 'border-indigo-400 bg-indigo-500/20 text-white shadow-lg neon-glow'
                                            : 'border-indigo-400/30 bg-white/5 text-indigo-200 hover:border-indigo-400/50 hover:bg-indigo-500/10'
                                        }
                                        `}
                                    >
                                        <span className="block text-sm md:text-base">{option}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Navigation */}
                    <div className="flex justify-between items-center">
                        <button
                            onClick={prevQuestion}
                            disabled={currentQuestionIndex === 0}
                            className={`
                                btn-secondary ${currentQuestionIndex === 0 ? 'opacity-50 cursor-not-allowed' : ''}
                            `}
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Previous
                        </button>

                        <div className="flex space-x-2">
                            {questions.map((question, index) => {
                                const isAnswered = question.type === 'written' 
                                    ? (writtenAnswers[index] && writtenAnswers[index].trim().length > 0)
                                    : (selectedAnswers[index] !== undefined);
                                
                                return (
                                    <button
                                        key={index}
                                        onClick={() => setCurrentQuestionIndex(index)}
                                        className={`
                                            w-8 h-8 rounded-full text-sm font-medium transition-all duration-300
                                            ${index === currentQuestionIndex
                                            ? 'bg-indigo-500 text-white shadow-lg'
                                            : isAnswered
                                                ? 'bg-green-500/30 text-green-300 border border-green-400/30'
                                                : 'bg-white/10 text-indigo-300 border border-indigo-400/30'
                                        }
                                        `}
                                    >
                                        {index + 1}
                                    </button>
                                );
                            })}
                        </div>

                        {isLastQuestion ? (
                            <button
                                onClick={finishQuiz}
                                disabled={!allQuestionsAnswered || isAnalyzing}
                                className={`
                                    btn-primary ${!allQuestionsAnswered ? 'opacity-50 cursor-not-allowed' : ''}
                                `}
                            >
                                {isAnalyzing ? (
                                    <>
                                        <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Evaluating...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        Finish
                                    </>
                                )}
                            </button>
                        ) : (
                            <button
                                onClick={nextQuestion}
                                disabled={currentQuestionIndex === questions.length - 1}
                                className="btn-secondary"
                            >
                                Next
                                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuizInterface;