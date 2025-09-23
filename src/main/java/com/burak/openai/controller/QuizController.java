package com.burak.openai.controller;

import com.burak.openai.model.QuizResponse;
import com.burak.openai.model.AnswerEvaluation;
import com.burak.openai.rag.UserDocumentRetriever;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.ChatOptions;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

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
		String username = (String) request.getOrDefault("username", "burak");
		Integer questionCount = (Integer) request.getOrDefault("questionCount", 5);
		String difficulty = (String) request.getOrDefault("difficulty", "orta");
		
		System.out.println("=== SPECIALIZED QUIZ GENERATION ===");
		System.out.println("Username: " + username);
		System.out.println("Question Count: " + questionCount);
		System.out.println("Difficulty: " + difficulty);
		
		try {
			// Set current username for retriever
			UserDocumentRetriever.setCurrentUsername(username);
			
			// PHASE 1: Content Analysis with specialized client
			System.out.println("Phase 1: Analyzing document content with quizContentAnalyzerClient...");
			String documentContent = quizContentAnalyzerClient.prompt()
				.user("Bu dokümandaki ana konuları, önemli kavramları, tanımları ve quiz sorusu olabilecek bilgileri özetle.")
				.call()
				.content();
			
			System.out.println("Document content length: " + documentContent.length());
			System.out.println("First 300 chars: " + documentContent.substring(0, Math.min(300, documentContent.length())));
			
			// Eğer doküman içeriği bulunamadıysa
			if (documentContent.length() < 100 ||
				documentContent.contains("Bu sorunun cevabı") ||
				documentContent.contains("I don't know") ||
				documentContent.toLowerCase().contains("bulunmuyor")) {
				
				System.out.println("ERROR: No valid document content found");
				return ResponseEntity.ok("{\"error\": \"Doküman içeriği bulunamadı. Lütfen önce bir doküman yükleyin.\"}");
			}
			
			// PHASE 2: Quiz generation with specialized quiz client
			System.out.println("Phase 2: Generating quiz with quizChatClient...");
			
			// Token optimizasyonu için content'i kısalt
			String truncatedContent = documentContent.length() > 1500 ?
				documentContent.substring(0, 1500) + "..." : documentContent;
			
			String optimizedQuizPrompt = String.format("""
				Create %d mixed quiz questions at %s difficulty level from the following document content.
				
				DOCUMENT CONTENT:
				%s
				
				QUESTION TYPES:
				- First %d questions: Multiple choice ("type": "multiple_choice")
				- Last %d questions: Written answer ("type": "written")
				
				QUALITY RULES:
				1. Questions must test SPECIFIC information from the document
				2. Each question should be detailed and explanatory
				3. Correct answer must definitely be mentioned in the document
				4. For written questions, set options to null
				5. Return in JSON format
				
				MULTIPLE CHOICE EXAMPLE:
				{
				  "question": "What is the detailed question about the concept mentioned in the document?",
				  "options": {
				    "A": "Correct option",
				    "B": "Wrong but logical option",
				    "C": "Another wrong option",
				    "D": "Final wrong option"
				  },
				  "answer": "A",
				  "type": "multiple_choice"
				}
				
				WRITTEN QUESTION EXAMPLE:
				{
				  "question": "Explain the important topic mentioned in the document?",
				  "options": null,
				  "answer": "The correct explanation from the document",
				  "type": "written"
				}
				
				Create %d questions. Return only JSON.
				""", questionCount, difficulty, truncatedContent, questionCount - 2, 2, questionCount);
			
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
				return generateFallbackQuiz(username, questionCount, difficulty, truncatedContent);
			}
			
		} catch (Exception e) {
			System.err.println("=== QUIZ GENERATION ERROR ===");
			System.err.println("Error type: " + e.getClass().getSimpleName());
			System.err.println("Error message: " + e.getMessage());
			e.printStackTrace();
			
			// Fallback approach
			return generateEmergencyFallbackQuiz(username, questionCount);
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
		
		StringBuilder questions = new StringBuilder();
		for (int i = 1; i <= Math.min(questionCount, 3); i++) {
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
				  "answer": "A"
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
	
	// Diğer endpoint'ler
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
}