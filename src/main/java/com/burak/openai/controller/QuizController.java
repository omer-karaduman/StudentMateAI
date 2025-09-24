package com.burak.openai.controller;

import com.burak.openai.model.QuizResponse;
import com.burak.openai.model.QuizSettings;
import com.burak.openai.model.AnswerEvaluation;
import com.burak.openai.model.QuizResultRequest;
import com.burak.openai.model.QuizResultResponse;
import com.burak.openai.model.QuizMistakeAnalysis;
import com.burak.openai.model.WrongAnswer;
import com.burak.openai.rag.UserDocumentRetriever;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.ChatOptions;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/quiz")
@CrossOrigin(origins = "http://localhost:3000")
public class QuizController {
	
	private final ChatClient quizChatClient;
	private final ChatClient quizFallbackChatClient;
	private final ChatClient quizContentAnalyzerClient;
	private final ObjectMapper objectMapper;
	
	public QuizController(@Qualifier("quizChatClient") ChatClient quizChatClient,
	                      @Qualifier("quizFallbackChatClient") ChatClient quizFallbackChatClient,
	                      @Qualifier("quizContentAnalyzerClient") ChatClient quizContentAnalyzerClient,
	                      ObjectMapper objectMapper) {
		this.quizChatClient = quizChatClient;
		this.quizFallbackChatClient = quizFallbackChatClient;
		this.quizContentAnalyzerClient = quizContentAnalyzerClient;
		this.objectMapper = objectMapper;
	}
	
	@PostMapping("/generate-structured")
	public ResponseEntity<String> generateStructuredQuiz(@RequestBody Map<String, Object> request) {
		// Parse quiz settings
		QuizSettings settings = parseQuizSettings(request);
		String username = (String) request.getOrDefault("username", "burak");
		
		System.out.println("=== SPECIALIZED QUIZ GENERATION ===");
		System.out.println("Username: " + username);
		System.out.println("Quiz Settings: " + settings);
		
		try {
			// Set current username for retriever
			UserDocumentRetriever.setCurrentUsername(username);
			
			// PHASE 1: Content Analysis with specialized client
			System.out.println("Phase 1: Analyzing document content with quizContentAnalyzerClient...");
			String documentContent = quizContentAnalyzerClient.prompt()
				.user("Summarize the main topics, important concepts, definitions and information that could be used for quiz questions from this document.")
				.call()
				.content();
			
			System.out.println("Document content length: " + documentContent.length());
			System.out.println("First 300 chars: " + documentContent.substring(0, Math.min(300, documentContent.length())));
			
			// If document content is not found or insufficient
			if (documentContent.length() < 100 ||
				documentContent.contains("I don't know") ||
				documentContent.toLowerCase().contains("not found") ||
				documentContent.toLowerCase().contains("no information")) {
				
				System.out.println("ERROR: No valid document content found");
				return ResponseEntity.ok("{\"error\": \"Document content not found. Please upload a document first.\"}");
			}
			
			// PHASE 2: Quiz generation with specialized quiz client
			System.out.println("Phase 2: Generating quiz with quizChatClient...");
			
			// Truncate content for token optimization
			String truncatedContent = documentContent.length() > 800 ?
				documentContent.substring(0, 800) + "..." : documentContent;
			
			String optimizedQuizPrompt = String.format("""
				Create %d quiz questions (%d multiple choice, %d written) at %s difficulty from this content:
				
				%s
				
				RULES:
				1. Multiple choice: 4 options (A,B,C,D), set "type":"multiple_choice"
				2. Written: no options (null), set "type":"written" 
				3. Return JSON only
				
				EXAMPLE:
				{
				  "questions": [
				    {
				      "question": "What is...?",
				      "options": {"A": "opt1", "B": "opt2", "C": "opt3", "D": "opt4"},
				      "answer": "A",
				      "type": "multiple_choice"
				    },
				    {
				      "question": "Explain...",
				      "options": null,
				      "answer": "Expected answer",
				      "type": "written"
				    }
				  ]
				}
				""", settings.totalQuestions(), settings.multipleChoiceCount(), 
				     settings.writtenCount(), settings.difficulty(), truncatedContent);

			// Quiz client ile structured output
			QuizResponse quizResponse = quizChatClient.prompt()
				.user(optimizedQuizPrompt)
				.call()
				.entity(QuizResponse.class);
			
			if (quizResponse.questions() != null && !quizResponse.questions().isEmpty()) {
				System.out.println("Quiz generated successfully with " + quizResponse.questions().size() + " questions");
				String jsonResponse = objectMapper.writeValueAsString(quizResponse);
				return ResponseEntity.ok(jsonResponse);
			} else {
				System.out.println("Empty quiz response, trying fallback...");
				return generateFallbackQuiz(username, settings.totalQuestions(), settings.difficulty(), truncatedContent);
			}
			
		} catch (Exception e) {
			System.err.println("=== QUIZ GENERATION ERROR ===");
			System.err.println("Error type: " + e.getClass().getSimpleName());
			System.err.println("Error message: " + e.getMessage());
			e.printStackTrace();
			
			// Fallback approach
			return generateEmergencyFallbackQuiz(username, settings.totalQuestions());
		} finally {
			UserDocumentRetriever.clearCurrentUsername();
		}
	}
	
	/**
	 * Fallback with specialized fallback client
	 */
	private ResponseEntity<String> generateFallbackQuiz(String username, int questionCount, String difficulty, String content) {
		try {
			System.out.println("=== FALLBACK QUIZ GENERATION with quizFallbackChatClient ===");
			UserDocumentRetriever.setCurrentUsername(username);
			
			// Very simple prompt for fallback client
			String fallbackPrompt = String.format("""
				Create %d simple quiz questions from this content:
				%s
				
				JSON format:
				{"questions":[{"question":"Question?","options":{"A":"Option1","B":"Option2","C":"Option3","D":"Option4"},"answer":"A"}]}
				
				Return only JSON.
				""", questionCount,
				content.length() > 800 ? content.substring(0, 800) : content);
			
			String rawResponse = quizFallbackChatClient.prompt()
				.user(fallbackPrompt)
				.call()
				.content();
			
			// Extract and validate JSON
			String jsonPart = extractJsonFromResponse(rawResponse);
			QuizResponse testParse = objectMapper.readValue(jsonPart, QuizResponse.class);
			
			System.out.println("Fallback quiz generated successfully");
			return ResponseEntity.ok(objectMapper.writeValueAsString(testParse));
			
		} catch (Exception fallbackEx) {
			System.err.println("Fallback approach failed: " + fallbackEx.getMessage());
			return generateEmergencyFallbackQuiz(username, questionCount);
		} finally {
			UserDocumentRetriever.clearCurrentUsername();
		}
	}
	
	/**
	 * Emergency fallback - hardcoded quiz when everything fails
	 */
	private ResponseEntity<String> generateEmergencyFallbackQuiz(String username, int questionCount) {
		System.out.println("=== EMERGENCY FALLBACK QUIZ ===");
		System.out.println("Creating emergency fallback with " + questionCount + " questions");
		
		StringBuilder questions = new StringBuilder();
		// Create the requested number of questions (no Math.min limit)
		for (int i = 1; i <= questionCount; i++) {
			if (i > 1) questions.append(",");
			questions.append(String.format("""
				{
				  "question": "General question %d about the document (Due to technical issue)",
				  "options": {
				    "A": "Important information from this document",
				    "B": "Other information from this document",
				    "C": "Different information from this document", 
				    "D": "Additional information from this document"
				  },
				  "answer": "A",
				  "type": "multiple_choice"
				}
				""", i));
		}
		
		String emergencyQuiz = String.format("""
			{
			  "questions": [%s],
			  "note": "Simple quiz created due to technical issue. Please clear chat history and try again."
			}
			""", questions.toString());
		
		return ResponseEntity.ok(emergencyQuiz);
	}
	
	/**
	 * Extract JSON from response string
	 */
	private String extractJsonFromResponse(String response) {
		if (response == null) return "{}";
		
		int start = response.indexOf("{");
		int end = response.lastIndexOf("}");
		
		if (start != -1 && end != -1 && end > start) {
			return response.substring(start, end + 1);
		}
		
		return "{}";
	}
	
	// Legacy endpoints - redirect to main structured endpoint
	@PostMapping("/generate-rag")
	public ResponseEntity<String> generateQuizWithRAG(@RequestBody Map<String, Object> request) {
		return generateStructuredQuiz(request);
	}
	
	@PostMapping("/generate")
	public ResponseEntity<String> generateQuiz(@RequestBody Map<String, Object> request) {
		return generateStructuredQuiz(request);
	}
	
	@PostMapping("/evaluate-answer")
	public ResponseEntity<String> evaluateAnswer(@RequestBody Map<String, Object> request) {
		try {
			String question = (String) request.get("question");
			String userAnswer = (String) request.get("userAnswer");
			String expectedAnswer = (String) request.get("expectedAnswer");
			String username = (String) request.getOrDefault("username", "burak");
			
			System.out.println("=== ANSWER EVALUATION ===");
			System.out.println("Question: " + question);
			System.out.println("User Answer: " + userAnswer);
			System.out.println("Expected Answer: " + expectedAnswer);
			
			// Set current username for retriever
			UserDocumentRetriever.setCurrentUsername(username);
			
			String evaluationPrompt = String.format("""
				Evaluate the answer given to the following quiz question:
				
				QUESTION: %s
				
				USER ANSWER: %s
				
				EXPECTED CORRECT ANSWER: %s
				
				EVALUATION CRITERIA:
				1. If answer is completely correct: 100 points
				2. If answer is mostly correct: 80-90 points
				3. If answer is partially correct: 50-70 points
				4. If answer is mostly wrong: 20-40 points
				5. If answer is completely wrong: 0-10 points
				
				Return in JSON format:
				{
				  "score": score (0-100),
				  "feedback": "Detailed feedback message",
				  "correctAnswer": "Correct answer",
				  "userAnswer": "User answer",
				  "isCorrect": true/false
				}
				
				Return only JSON.
				""", question, userAnswer, expectedAnswer);
			
			AnswerEvaluation evaluation = quizChatClient.prompt()
				.user(evaluationPrompt)
				.call()
				.entity(AnswerEvaluation.class);
			
			String jsonResponse = objectMapper.writeValueAsString(evaluation);
			return ResponseEntity.ok(jsonResponse);
			
		} catch (Exception e) {
			System.err.println("Answer evaluation error: " + e.getMessage());
			e.printStackTrace();
			
			// Fallback evaluation
			String fallbackEvaluation = String.format("""
				{
				  "score": 50,
				  "feedback": "Your answer has been evaluated. Detailed analysis could not be performed due to technical issues.",
				  "correctAnswer": "%s",
				  "userAnswer": "%s",
				  "isCorrect": false
				}
				""", request.get("expectedAnswer"), request.get("userAnswer"));
			
			return ResponseEntity.ok(fallbackEvaluation);
		} finally {
			UserDocumentRetriever.clearCurrentUsername();
		}
	}
	
	/**
	 * Parse quiz settings from request parameters
	 */
	private QuizSettings parseQuizSettings(Map<String, Object> request) {
		try {
			System.out.println("=== PARSING QUIZ SETTINGS ===");
			System.out.println("Request keys: " + request.keySet());
			System.out.println("Full request: " + request);
			
			// Check if settings object is provided
			@SuppressWarnings("unchecked")
			Map<String, Object> settingsMap = (Map<String, Object>) request.get("quizSettings");
			
			if (settingsMap != null) {
				System.out.println("Settings map found: " + settingsMap);
				
				// Safe integer parsing - handle both Integer and String values
				int totalQuestions = parseIntValue(settingsMap.get("totalQuestions"), 5);
				int multipleChoiceCount = parseIntValue(settingsMap.get("multipleChoiceCount"), 3);
				int writtenCount = parseIntValue(settingsMap.get("writtenCount"), 2);
				String difficulty = (String) settingsMap.getOrDefault("difficulty", "medium");
				
				System.out.println("Raw parsed values - Total: " + totalQuestions + 
								   ", MC: " + multipleChoiceCount + 
								   ", Written: " + writtenCount + 
								   ", Difficulty: " + difficulty);
				
				// Create and validate settings
				QuizSettings rawSettings = new QuizSettings(totalQuestions, multipleChoiceCount, writtenCount, difficulty);
				QuizSettings validatedSettings = rawSettings.validate();
				
				System.out.println("Validated settings: " + validatedSettings);
				
				return validatedSettings;
			}
			
			// Fallback to individual parameters (backward compatibility)
			Object questionCountObj = request.get("questionCount");
			String difficulty = (String) request.getOrDefault("difficulty", "medium");
			
			if (questionCountObj != null) {
				int questionCount = parseIntValue(questionCountObj, 5);
				System.out.println("Using fallback with questionCount: " + questionCount + ", difficulty: " + difficulty);
				return QuizSettings.withTotalQuestions(questionCount, difficulty);
			}
			
			// Return default settings
			System.out.println("Using default settings");
			return QuizSettings.defaultSettings();
			
		} catch (Exception e) {
			System.err.println("Error parsing quiz settings: " + e.getMessage());
			e.printStackTrace();
			return QuizSettings.defaultSettings();
		}
	}
	
	/**
	 * Helper method to safely parse integer values from Object (can be Integer or String)
	 */
	private int parseIntValue(Object value, int defaultValue) {
		if (value == null) return defaultValue;
		
		if (value instanceof Integer) {
			return (Integer) value;
		} else if (value instanceof String) {
			try {
				return Integer.parseInt((String) value);
			} catch (NumberFormatException e) {
				System.err.println("Cannot parse string value to int: " + value);
				return defaultValue;
			}
		} else if (value instanceof Number) {
			return ((Number) value).intValue();
		}
		
		System.err.println("Unknown value type for int parsing: " + value.getClass());
		return defaultValue;
	}
	
	// ==================== QUIZ EVALUATION ENDPOINTS ====================
	
	@PostMapping("/evaluate")
	public ResponseEntity<QuizResultResponse> evaluateQuiz(@RequestBody QuizResultRequest request) {
		try {
			List<WrongAnswer> wrongAnswers = new ArrayList<>();
			
			// Identify wrong answers
			for (int i = 0; i < request.getQuestions().size(); i++) {
				var question = request.getQuestions().get(i);
				Integer studentAnswer = request.getAnswers().get(i);
				
				if (studentAnswer == null || !studentAnswer.equals(question.getCorrectAnswer())) {
					WrongAnswer wrongAnswer = new WrongAnswer(
						i + 1, // questionNumber (1-based)
						question.getQuestion(),
						getAnswerText(question.getOptions(), question.getCorrectAnswer()),
						studentAnswer != null ? getAnswerText(question.getOptions(), studentAnswer) : "Not answered"
					);
					wrongAnswers.add(wrongAnswer);
				}
			}
			
			// Calculate correct answer count
			int correctCount = request.getQuestions().size() - wrongAnswers.size();
			
			QuizResultResponse response = new QuizResultResponse(
				request.getQuestions().size(),
				correctCount,
				wrongAnswers.size(),
				wrongAnswers
			);
			
			return ResponseEntity.ok(response);
			
		} catch (Exception e) {
			System.err.println("Quiz evaluation error: " + e.getMessage());
			e.printStackTrace();
			return ResponseEntity.internalServerError().build();
		}
	}
	
	@PostMapping("/analyzeMistakes")
	public ResponseEntity<QuizMistakeAnalysis> analyzeMistakes(@RequestBody Map<String, Object> request) {
		try {
			@SuppressWarnings("unchecked")
			List<Map<String, Object>> wrongAnswers = (List<Map<String, Object>>) request.get("wrongAnswers");
			String username = (String) request.getOrDefault("username", "burak");
			
			if (wrongAnswers == null || wrongAnswers.isEmpty()) {
				return ResponseEntity.ok(new QuizMistakeAnalysis(
					"🎉 **Congratulations!** You answered all questions correctly. Excellent performance! Keep up the great work!"
				));
			}
			
			// Set current username for retriever
			UserDocumentRetriever.setCurrentUsername(username);
			
			// Create clean, structured analysis prompt
			String formattedWrongAnswers = formatWrongAnswersForAnalysis(wrongAnswers);
			
			StringBuilder promptBuilder = new StringBuilder();
			promptBuilder.append("You are an expert educational tutor providing personalized quiz analysis.\n\n");
			
			promptBuilder.append("STUDENT'S INCORRECT ANSWERS:\n");
			promptBuilder.append(formattedWrongAnswers);
			promptBuilder.append("\n\n");
			
			promptBuilder.append("ANALYSIS REQUIREMENTS:\n\n");
			promptBuilder.append("For EACH incorrect answer, provide a detailed analysis with the following structure:\n\n");
			
			promptBuilder.append("QUESTION-BY-QUESTION ANALYSIS:\n\n");
			for (int i = 0; i < wrongAnswers.size(); i++) {
				int questionNum = (Integer) wrongAnswers.get(i).get("questionNumber");
				promptBuilder.append("Question ").append(questionNum).append(" Analysis:\n");
				promptBuilder.append("• Concept Tested: [What specific topic/concept is this question assessing?]\n");
				promptBuilder.append("• Mistake Analysis: [Why did the student likely choose the wrong answer?]\n");
				promptBuilder.append("• Knowledge Gap: [What understanding is missing?]\n");
				promptBuilder.append("• Learning Focus: [Specific content to review from the document]\n");
				promptBuilder.append("• Study Strategy: [How to approach learning this concept]\n\n");
			}
			
			promptBuilder.append("OVERALL ASSESSMENT:\n\n");
			promptBuilder.append("• Common Patterns: [Identify recurring themes in mistakes]\n");
			promptBuilder.append("• Priority Topics: [Most important areas to review immediately]\n");
			promptBuilder.append("• Document Sections: [Specific sections/pages to re-read]\n");
			promptBuilder.append("• Action Plan: [5 concrete next steps for improvement]\n\n");
			
			promptBuilder.append("MOTIVATIONAL CONCLUSION:\n");
			promptBuilder.append("• Acknowledge strengths and progress\n");
			promptBuilder.append("• Provide encouraging, confidence-building advice\n");
			promptBuilder.append("• Emphasize learning opportunities from mistakes\n\n");
			
			promptBuilder.append("FORMAT INSTRUCTIONS:\n");
			promptBuilder.append("- Use clear bullet points (•) for all lists\n");
			promptBuilder.append("- Keep formatting simple and clean\n");
			promptBuilder.append("- Make each section distinct and easy to read\n");
			promptBuilder.append("- Be specific and actionable in all recommendations\n");
			promptBuilder.append("- Use encouraging but precise language");
			
			String analysis = quizChatClient.prompt()
				.user(promptBuilder.toString())
				.call()
				.content();
			
			return ResponseEntity.ok(new QuizMistakeAnalysis(analysis));
			
		} catch (Exception e) {
			System.err.println("Mistake analysis error: " + e.getMessage());
			e.printStackTrace();
			return ResponseEntity.internalServerError()
				.body(new QuizMistakeAnalysis("An error occurred during analysis. Please try again."));
		} finally {
			UserDocumentRetriever.clearCurrentUsername();
		}
	}
	
	private String getAnswerText(Map<String, String> options, int answerIndex) {
		String[] keys = {"A", "B", "C", "D"};
		if (answerIndex >= 0 && answerIndex < keys.length) {
			String key = keys[answerIndex];
			return key + ") " + options.get(key);
		}
		return "Unknown answer";
	}
	
	/**
	 * Helper method to format wrong answers for better analysis
	 */
	private String formatWrongAnswersForAnalysis(List<Map<String, Object>> wrongAnswers) {
		StringBuilder formatted = new StringBuilder();
		
		for (int i = 0; i < wrongAnswers.size(); i++) {
			Map<String, Object> wrongAnswer = wrongAnswers.get(i);
			
			formatted.append("Question ").append(wrongAnswer.get("questionNumber")).append(":\n");
			formatted.append("• Question: ").append(wrongAnswer.get("questionText")).append("\n");
			formatted.append("• Correct Answer: ").append(wrongAnswer.get("correctAnswer")).append("\n");
			formatted.append("• Student's Answer: ").append(wrongAnswer.get("studentAnswer")).append("\n");
			
			if (i < wrongAnswers.size() - 1) {
				formatted.append("\n");
			}
		}
		
		return formatted.toString();
	}
}