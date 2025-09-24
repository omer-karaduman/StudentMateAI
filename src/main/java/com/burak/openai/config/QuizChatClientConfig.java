package com.burak.openai.config;

import com.burak.openai.advisor.TokenUsageAuditAdvisor;
import com.burak.openai.rag.PIIMaskingDocumentPostProcessor;
import com.burak.openai.rag.UserDocumentRetriever;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.SimpleLoggerAdvisor;
import org.springframework.ai.chat.client.advisor.api.Advisor;
import org.springframework.ai.chat.prompt.ChatOptions;
import org.springframework.ai.rag.advisor.RetrievalAugmentationAdvisor;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;

import java.util.List;

@Configuration
public class QuizChatClientConfig {
	
	@Value("classpath:/promptTemplates/quizSystemPromptTemplate.st")
	Resource quizSystemTemplate;
	
	// Autowire VectorStore (defined in UserDocumentChatClientConfig)
	@Autowired
	private VectorStore vectorStore;
	
	@Bean("quizChatClient")
	public ChatClient quizChatClient(ChatClient.Builder chatClientBuilder) {
		
		
		var quizRAGAdvisor = RetrievalAugmentationAdvisor.builder()
			.documentRetriever(UserDocumentRetriever.builder()
				.vectorStore(vectorStore)
				.topK(20)  // More documents for quiz generation
				.similarityThreshold(0.5)  // Low threshold for more content
				.build())
			.documentPostProcessors(PIIMaskingDocumentPostProcessor.builder())
			.build();
		
		// Chat options optimized for quiz generation
		ChatOptions quizChatOptions = ChatOptions.builder()
			.model("gpt-4o-mini")          // Fast and economical
			.temperature(0.1)        // Very low for consistent JSON output
			.maxTokens(2500)         // Control response token limit
			.topP(0.9)               // More deterministic results
			.frequencyPenalty(0.0)   // No repetition reduction
			.presencePenalty(0.0)    // No new topic encouragement
			.build();
		
		return chatClientBuilder
			.defaultOptions(quizChatOptions)
			.defaultSystem(quizSystemTemplate)
			.defaultAdvisors(List.of( quizRAGAdvisor))
			.build();
	}
	
	/**
	 * Minimal token usage client for quiz fallback
	 */
	@Bean("quizFallbackChatClient")
	public ChatClient quizFallbackChatClient(ChatClient.Builder chatClientBuilder) {
		
		// Basic advisor only
		
		// Very limited options for minimal token usage
		ChatOptions fallbackOptions = ChatOptions.builder()
			.model("gpt-4o-mini")
			.temperature(0.5)        // Maximum deterministic
			.maxTokens(1000)         // Very low limit
			.topP(0.8)
			.build();
		
		return chatClientBuilder
			.defaultOptions(fallbackOptions)
			.defaultSystem("""
                You are a quiz generator. Create simple multiple choice questions in JSON format.
                Always return valid JSON structure.
                """)
			.build();
	}
	
	/**
	 * Special client for quiz content analysis (document summarization)
	 */
	@Bean("quizContentAnalyzerClient")
	public ChatClient quizContentAnalyzerClient(ChatClient.Builder chatClientBuilder) {
		
		// RAG advisor for content analysis
		var contentAnalyzerRAGAdvisor = RetrievalAugmentationAdvisor.builder()
			.documentRetriever(UserDocumentRetriever.builder()
				.vectorStore(vectorStore)
				.topK(15)  // Moderate level document retrieval
				.similarityThreshold(0.4)
				.build())
			.build();
		
		// Optimized options for content summarization
		ChatOptions contentOptions = ChatOptions.builder()
			.model("gpt-4o-mini")
			.temperature(0.5)
			.maxTokens(1500)  // Sufficient for summaries
			.build();
		
		return chatClientBuilder
			.defaultOptions(contentOptions)
			.defaultSystem("""
                You are a document content analyzer for quiz generation.
                Summarize document content focusing on key facts, concepts,
                definitions, processes, and important details that can be
                used for quiz questions. Be concise and structured.
                """)
			.defaultAdvisors(List.of(contentAnalyzerRAGAdvisor))
			.build();
	}
}