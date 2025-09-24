package com.burak.openai.model;

public record AnswerEvaluation(
	int score,           // Score between 0-100
	String feedback,     // Feedback message
	String correctAnswer, // Correct answer
	String userAnswer,   // User's given answer
	boolean isCorrect    // Whether answer is correct or not
) {
}