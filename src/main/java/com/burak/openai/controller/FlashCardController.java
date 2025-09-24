package com.burak.openai.controller;

import com.burak.openai.model.FlashCardRequest;
import com.burak.openai.model.FlashCardResponse;
import com.burak.openai.rag.UserDocumentRetriever;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.ChatOptions;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/flashcards")
@CrossOrigin(origins = "http://localhost:3000")
public class FlashCardController {
	
	private final ChatClient chatClient;
	private final ObjectMapper objectMapper;
	
	public FlashCardController(@Qualifier("flashCardChatClient") ChatClient chatClient,
	                           ObjectMapper objectMapper) {
		this.chatClient = chatClient;
		this.objectMapper = objectMapper;
	}
	
	@PostMapping("/generate")
	public ResponseEntity<String> generateFlashCards(@RequestBody FlashCardRequest request) {
		String username = request.getUsername() != null ? request.getUsername() : "burak";
		String userMessage = request.getMessage();
		Integer cardCount = request.getCardCount() != null ? request.getCardCount() : 10;
		
		System.out.println("=== FLASHCARD GENERATION ===");
		System.out.println("Username: " + username);
		System.out.println("Request: " + userMessage);
		System.out.println("Card Count: " + cardCount);
		
		if (userMessage == null || userMessage.trim().isEmpty()) {
			return ResponseEntity.badRequest()
				.body("{\"error\": \"Message cannot be empty. Please specify what type of flashcard you want.\"}");
		}
		
		try {
			// Set current username for retriever
			UserDocumentRetriever.setCurrentUsername(username);
			
			// First, let's get the document content
					String contentQuery = "What topics, concepts, formulas, definitions and important information are in this document? "
				+ "Please list in detail all important points suitable for creating flash cards.";
			
			String documentContent = chatClient.prompt()
				.user(contentQuery)
				.call()
				.content();
			
			System.out.println("Document content length: " + documentContent.length());
			
			// If document content is not found
			if (documentContent.length() < 100 ||
				documentContent.contains("Bu sorunun cevabı") ||
				documentContent.contains("I don't know") ||
				documentContent.toLowerCase().contains("bulunmuyor")) {
				
				System.out.println("ERROR: No valid document content found");
				return ResponseEntity.ok("{\"error\": \"Document content not found. Please upload a document first.\"}");
			}
			
			// FlashCard generation prompt
			String flashCardPrompt = String.format("""
                Create %d FlashCards from the uploaded document content. User request: "%s"
                
                DOCUMENT CONTENT:
                %s
                
                FLASHCARD RULES:
                1. Each flashcard must have "front" (front side) and "back" (back side) parts
                2. Front part: Question, concept, formula name or term
                3. Back part: Explanation, definition, formula or answer
                4. Determine flashcard type according to user request (formula, word-meaning, question-answer etc.)
                5. All information must be taken from the document - do not use general knowledge
                6. Should be short and suitable for learning
                
                FLASHCARD TYPE EXAMPLES:
                
                FORMULA TYPE:
                - Front: "Power Formula"
                - Back: "P = V × I (Power = Voltage × Current)"
                
                WORD-MEANING TYPE:
                - Front: "Prokaryote"
                - Back: "Cell type without nucleus, with genetic material freely located in cytoplasm"
                
                QUESTION-ANSWER TYPE:
                - Front: "Where does photosynthesis occur?"
                - Back: "It occurs in the chloroplasts of plants"
                
                HISTORY TYPE:
                - Front: "1453"
                - Back: "The year Constantinople was conquered"
                
                Create %d flashcards suitable for user request and return in JSON format.
                """, cardCount, userMessage, documentContent, cardCount);
			
			System.out.println("Generating flashcards...");
			
			// Create flashcard with structured output
			FlashCardResponse flashCardResponse = chatClient.prompt()
				.options(ChatOptions.builder()
					.temperature(0.3)
					.model("gpt-3.5-turbo")
					.build())
				.user(flashCardPrompt)
				.call()
				.entity(FlashCardResponse.class);
			
			System.out.println("FlashCards generated successfully with " + flashCardResponse.flashcards().size() + " cards");
			
			// Convert to JSON and return
			String jsonResponse = objectMapper.writeValueAsString(flashCardResponse);
			System.out.println("Final JSON length: " + jsonResponse.length());
			
			return ResponseEntity.ok(jsonResponse);
			
		} catch (Exception e) {
			System.err.println("=== FLASHCARD GENERATION ERROR ===");
			e.printStackTrace();
			return ResponseEntity.internalServerError()
				.body("{\"error\": \"Error creating FlashCard: " + e.getMessage() + "\"}");
		} finally {
			UserDocumentRetriever.clearCurrentUsername();
		}
	}
}