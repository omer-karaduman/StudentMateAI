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

        // Ana quiz generation method - structured output kullanır
    generateQuizRAG: async (username = 'burak', questionCount = 5, difficulty = 'orta') => {
        try {
            console.log('Calling structured quiz API with:', { username, questionCount, difficulty });

            const response = await api.post('/quiz/generate-structured', {
                username: username,
                questionCount: questionCount,
                difficulty: difficulty
            });

            console.log('Structured quiz API response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Structured quiz error:', error);
            console.log('Falling back to regular quiz generation...');
            
            // Fallback to regular quiz generation
            const fallbackResponse = await api.post('/quiz/generate', {
                username: username,
                questionCount: questionCount,
                difficulty: difficulty
            });

            console.log('Fallback quiz API response:', fallbackResponse.data);
            return fallbackResponse.data;
        }
    },

    // NEW: Quiz generation with custom settings
    generateQuizRAGWithSettings: async (username = 'burak', quizSettings) => {
        try {
            console.log('Calling structured quiz API with settings:', { username, quizSettings });

            const response = await api.post('/quiz/generate-structured', {
                username: username,
                quizSettings: quizSettings
            });

            console.log('Structured quiz API response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Structured quiz with settings error:', error);
            console.log('Falling back to regular quiz generation...');
            
            // Fallback to regular quiz generation with settings
            const fallbackResponse = await api.post('/quiz/generate', {
                username: username,
                questionCount: quizSettings.totalQuestions,
                difficulty: quizSettings.difficulty
            });

            console.log('Fallback quiz API response:', fallbackResponse.data);
            return fallbackResponse.data;
        }
    },

    // Fallback method - aynı endpoint'i kullanır
    generateQuiz: async (username = 'burak', questionCount = 5, difficulty = 'orta') => {
        try {
            console.log('Calling fallback quiz API with:', { username, questionCount, difficulty });

            // generate-structured endpoint'i kullan (backend'de tüm endpoint'ler aynı method'a yönlendiriliyor)
            const response = await api.post('/quiz/generate-structured', {
                username: username,
                questionCount: questionCount,
                difficulty: difficulty
            });

            console.log('Fallback quiz API response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Quiz generation error:', error);
            throw error;
        }
    },

    // YENİ: Quiz değerlendirmesi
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

    // YENİ: Yazılı cevap değerlendirmesi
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

    // YENİ: Yanlış cevap analizi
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
    }





};

export default api;