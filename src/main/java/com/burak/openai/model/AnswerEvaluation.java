package com.burak.openai.model;

public record AnswerEvaluation(
	int score,      // 0-100 arası puan
	String feedback, // Geri bildirim mesajı
	String correctAnswer, // Doğru cevap
	String userAnswer,    // Kullanıcının verdiği cevap
	boolean isCorrect     // Doğru mu yanlış mı
) {
}