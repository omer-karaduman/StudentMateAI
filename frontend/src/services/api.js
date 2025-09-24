import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const chatService = {
    sendMessage: async (message, username = 'burak') => {
        try {
            const response = await api.post('/user-documents/chat', {
                message: message,
                username: username
            });
            return response.data;
        } catch (error) {
            console.error('Chat error:', error);
            throw error;
        }
    },

    uploadDocument: async (file, username = 'burak') => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('username', username);

        try {
            const response = await api.post('/documents/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error) {
            console.error('Upload error:', error);
            throw error;
        }
    },

    // Main quiz generation method - supports both legacy params and custom settings
    generateQuiz: async (username = 'burak', questionCountOrSettings = 5, difficulty = 'medium') => {
        try {
            let payload = { username };
            
            // Check if first param is settings object or question count
            if (typeof questionCountOrSettings === 'object' && questionCountOrSettings !== null) {
                // New settings-based API
                payload.quizSettings = questionCountOrSettings;
                console.log('Calling structured quiz API with settings:', payload);
            } else {
                // Legacy parameter-based API
                payload.questionCount = questionCountOrSettings;
                payload.difficulty = difficulty;
                console.log('Calling structured quiz API with legacy params:', payload);
            }

            const response = await api.post('/quiz/generate-structured', payload);
            console.log('Quiz API response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Quiz generation error:', error);
            throw error;
        }
    },

    // Alias for backward compatibility
    generateQuizRAG: async (username = 'burak', questionCount = 5, difficulty = 'medium') => {
        return chatService.generateQuiz(username, questionCount, difficulty);
    },

    // Settings-based quiz generation (preferred method)
    generateQuizWithSettings: async (username = 'burak', quizSettings) => {
        return chatService.generateQuiz(username, quizSettings);
    },

    // Quiz evaluation
    evaluateQuiz: async (questions, answers, username = 'burak') => {
        try {
            console.log('Evaluating quiz with:', { questions: questions.length, answers });

            const response = await api.post('/quiz/evaluate', {
                questions: questions,
                answers: answers,
                username: username
            });

            console.log('Quiz evaluation response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Quiz evaluation error:', error);
            throw error;
        }
    },

    // Written answer evaluation
    evaluateWrittenAnswer: async (question, userAnswer, expectedAnswer, username = 'burak') => {
        try {
            console.log('Evaluating written answer:', { question, userAnswer, expectedAnswer });

            const response = await api.post('/quiz/evaluate-answer', {
                question: question,
                userAnswer: userAnswer,
                expectedAnswer: expectedAnswer,
                username: username
            });

            console.log('Written answer evaluation response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Written answer evaluation error:', error);
            throw error;
        }
    },

    // Mistake analysis
    analyzeMistakes: async (wrongAnswers, username = 'burak') => {
        try {
            console.log('Analyzing mistakes with:', { wrongAnswers: wrongAnswers.length });

            const response = await api.post('/quiz/analyzeMistakes', {
                wrongAnswers: wrongAnswers,
                username: username
            });

            console.log('Mistake analysis response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Mistake analysis error:', error);
            throw error;
        }
    },

    generateFlashCards: async (message, username = 'burak', cardCount = 10) => {
        try {
            console.log('Generating flashcards with:', { message, username, cardCount });

            const response = await api.post('/flashcards/generate', {
                message: message,
                username: username,
                cardCount: cardCount
            });

            console.log('FlashCard API response:', response.data);
            return response.data;
        } catch (error) {
            console.error('FlashCard generation error:', error);
            throw error;
        }
    },

    // AI Analysis Methods (from Burak's repo)
    evaluateQuiz: async (questions, selectedAnswers, username = 'burak') => {
        try {
            console.log('Evaluating quiz with AI analysis:', { questions, selectedAnswers, username });
            
            const response = await api.post('/quiz-result/evaluate', {
                questions,
                selectedAnswers,
                username
            });
            
            console.log('Quiz evaluation response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Quiz evaluation error:', error);
            throw error;
        }
    },

    analyzeMistakes: async (wrongAnswers, username = 'burak') => {
        try {
            console.log('Analyzing mistakes with AI:', { wrongAnswers, username });
            
            const response = await api.post('/quiz-result/analyze-mistakes', {
                wrongAnswers,
                username
            });
            
            console.log('Mistake analysis response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Mistake analysis error:', error);
            throw error;
        }
    }
};

export default api;