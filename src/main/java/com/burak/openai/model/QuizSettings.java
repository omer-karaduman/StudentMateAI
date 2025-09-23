package com.burak.openai.model;

/**
 * Quiz configuration settings for customizing quiz generation
 */
public record QuizSettings(
    int totalQuestions,      // Total number of questions (default: 5)
    int multipleChoiceCount, // Number of multiple choice questions (default: 3)
    int writtenCount,        // Number of written questions (default: 2)
    String difficulty        // Difficulty level: "easy", "medium", "hard" (default: "medium")
) {
    
    /**
     * Default quiz settings
     */
    public static QuizSettings defaultSettings() {
        return new QuizSettings(5, 3, 2, "medium");
    }
    
    /**
     * Validate quiz settings
     */
    public QuizSettings validate() {
        System.out.println("Validating settings: " + this);
        
        // Use the provided totalQuestions as the target
        int validTotal = Math.max(1, totalQuestions);
        int validMultipleChoice = Math.max(0, multipleChoiceCount);
        int validWritten = Math.max(0, writtenCount);
        
        // If individual counts exceed total, scale them down proportionally
        int sumCounts = validMultipleChoice + validWritten;
        if (sumCounts > validTotal && validTotal > 0) {
            double ratio = (double) validTotal / sumCounts;
            validMultipleChoice = (int) Math.floor(validMultipleChoice * ratio);
            validWritten = validTotal - validMultipleChoice;
        }
        
        // If individual counts are less than total, add to multiple choice
        if (sumCounts < validTotal) {
            validMultipleChoice += (validTotal - sumCounts);
        }
        
        // Validate difficulty
        String validDifficulty = switch (difficulty != null ? difficulty.toLowerCase() : "medium") {
            case "easy", "medium", "hard" -> difficulty.toLowerCase();
            default -> "medium";
        };
        
        QuizSettings result = new QuizSettings(validTotal, validMultipleChoice, validWritten, validDifficulty);
        System.out.println("Validated result: " + result);
        return result;
    }
    
    /**
     * Create settings with total questions distributed automatically
     */
    public static QuizSettings withTotalQuestions(int total, String difficulty) {
        if (total <= 0) return defaultSettings();
        
        // Distribute questions: 60% multiple choice, 40% written (minimum 0 each)
        int multipleChoice = (int) Math.ceil(total * 0.6);
        int written = total - multipleChoice;
        
        // Allow zero written questions if total is small
        if (written < 0) written = 0;
        if (multipleChoice > total) multipleChoice = total;
        
        return new QuizSettings(total, multipleChoice, written, difficulty);
    }
}