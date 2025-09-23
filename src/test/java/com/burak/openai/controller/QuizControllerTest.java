package com.burak.openai.controller;

import com.burak.openai.model.QuizSettings;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import static org.junit.jupiter.api.Assertions.*;

import java.lang.reflect.Method;
import java.util.HashMap;
import java.util.Map;

class QuizControllerTest {
    
    private QuizController quizController;
    private Method parseQuizSettingsMethod;
    private Method parseIntValueMethod;
    
    @BeforeEach
    void setUp() throws Exception {
        // QuizController mock oluştur - gerçek dependency'ler olmadan
        quizController = new QuizController(null, null, null, null);
        
        // Private method'lara erişim için reflection kullan
        parseQuizSettingsMethod = QuizController.class.getDeclaredMethod("parseQuizSettings", Map.class);
        parseQuizSettingsMethod.setAccessible(true);
        
        parseIntValueMethod = QuizController.class.getDeclaredMethod("parseIntValue", Object.class, int.class);
        parseIntValueMethod.setAccessible(true);
    }
    
    @Test
    void testParseIntValue_Integer() throws Exception {
        int result = (int) parseIntValueMethod.invoke(quizController, 5, 10);
        assertEquals(5, result);
    }
    
    @Test
    void testParseIntValue_String() throws Exception {
        int result = (int) parseIntValueMethod.invoke(quizController, "7", 10);
        assertEquals(7, result);
    }
    
    @Test
    void testParseIntValue_InvalidString() throws Exception {
        int result = (int) parseIntValueMethod.invoke(quizController, "invalid", 10);
        assertEquals(10, result); // Should return default value
    }
    
    @Test
    void testParseIntValue_Null() throws Exception {
        int result = (int) parseIntValueMethod.invoke(quizController, null, 10);
        assertEquals(10, result); // Should return default value
    }
    
    @Test
    void testParseQuizSettings_WithValidQuizSettings() throws Exception {
        // Arrange: Quiz settings ile request oluştur
        Map<String, Object> request = new HashMap<>();
        Map<String, Object> quizSettings = new HashMap<>();
        quizSettings.put("totalQuestions", 8);
        quizSettings.put("multipleChoiceCount", 4);
        quizSettings.put("writtenCount", 4);
        quizSettings.put("difficulty", "hard");
        request.put("quizSettings", quizSettings);
        
        // Act
        QuizSettings result = (QuizSettings) parseQuizSettingsMethod.invoke(quizController, request);
        
        // Assert
        assertNotNull(result);
        assertEquals(8, result.totalQuestions());
        assertEquals(4, result.multipleChoiceCount());
        assertEquals(4, result.writtenCount());
        assertEquals("hard", result.difficulty());
    }
    
    @Test
    void testParseQuizSettings_WithStringValues() throws Exception {
        // Arrange: String değerler ile
        Map<String, Object> request = new HashMap<>();
        Map<String, Object> quizSettings = new HashMap<>();
        quizSettings.put("totalQuestions", "6");
        quizSettings.put("multipleChoiceCount", "2");
        quizSettings.put("writtenCount", "4");
        quizSettings.put("difficulty", "easy");
        request.put("quizSettings", quizSettings);
        
        // Act
        QuizSettings result = (QuizSettings) parseQuizSettingsMethod.invoke(quizController, request);
        
        // Assert
        assertNotNull(result);
        assertEquals(6, result.totalQuestions());
        assertEquals(2, result.multipleChoiceCount());
        assertEquals(4, result.writtenCount());
        assertEquals("easy", result.difficulty());
    }
    
    @Test
    void testParseQuizSettings_WithZeroWrittenCount() throws Exception {
        // Arrange: Açık uçlu soru sayısı 0
        Map<String, Object> request = new HashMap<>();
        Map<String, Object> quizSettings = new HashMap<>();
        quizSettings.put("totalQuestions", 5);
        quizSettings.put("multipleChoiceCount", 5);
        quizSettings.put("writtenCount", 0);
        quizSettings.put("difficulty", "medium");
        request.put("quizSettings", quizSettings);
        
        // Act
        QuizSettings result = (QuizSettings) parseQuizSettingsMethod.invoke(quizController, request);
        
        // Assert
        assertNotNull(result);
        assertEquals(5, result.totalQuestions());
        assertEquals(5, result.multipleChoiceCount());
        assertEquals(0, result.writtenCount());
        assertEquals("medium", result.difficulty());
    }
    
    @Test
    void testParseQuizSettings_FallbackToQuestionCount() throws Exception {
        // Arrange: QuizSettings yok, sadece questionCount var
        Map<String, Object> request = new HashMap<>();
        request.put("questionCount", 10);
        request.put("difficulty", "hard");
        
        // Act
        QuizSettings result = (QuizSettings) parseQuizSettingsMethod.invoke(quizController, request);
        
        // Assert
        assertNotNull(result);
        assertEquals(10, result.totalQuestions());
        assertTrue(result.multipleChoiceCount() > 0);
        assertTrue(result.writtenCount() >= 0);
        assertEquals("hard", result.difficulty());
    }
    
    @Test
    void testParseQuizSettings_DefaultSettings() throws Exception {
        // Arrange: Boş request
        Map<String, Object> request = new HashMap<>();
        
        // Act
        QuizSettings result = (QuizSettings) parseQuizSettingsMethod.invoke(quizController, request);
        
        // Assert
        assertNotNull(result);
        assertEquals(5, result.totalQuestions()); // Default
        assertEquals(3, result.multipleChoiceCount()); // Default
        assertEquals(2, result.writtenCount()); // Default
        assertEquals("medium", result.difficulty()); // Default
    }
    
    @Test
    void testQuizSettings_Validation() {
        // Arrange: Invalid settings
        QuizSettings invalidSettings = new QuizSettings(8, 5, 5, "medium"); // 5+5=10 > 8
        
        // Act
        QuizSettings validatedSettings = invalidSettings.validate();
        
        // Assert
        assertNotNull(validatedSettings);
        assertEquals(8, validatedSettings.totalQuestions());
        assertEquals(validatedSettings.multipleChoiceCount() + validatedSettings.writtenCount(), 8);
    }
    
    @Test
    void testQuizSettings_WithTotalQuestions() {
        // Test static method
        QuizSettings settings = QuizSettings.withTotalQuestions(7, "hard");
        
        assertNotNull(settings);
        assertEquals(7, settings.totalQuestions());
        assertEquals("hard", settings.difficulty());
        assertEquals(settings.multipleChoiceCount() + settings.writtenCount(), 7);
    }
}