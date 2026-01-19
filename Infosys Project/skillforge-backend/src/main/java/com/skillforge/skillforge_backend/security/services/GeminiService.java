package com.skillforge.skillforge_backend.security.services; 

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import java.util.*;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=";

    // --- MCQ GENERATION ---
    public String generateQuizJson(String topic, String difficulty, int count) {
        String prompt = "Generate a JSON array of " + count + " multiple-choice questions about " + topic + 
                        " at " + difficulty + " level. " +
                        "Rules: \n" +
                        "1. Use keys: questionText, optionA, optionB, optionC, optionD, rightAnswer. \n" +
                        "2. rightAnswer must be exactly 'A', 'B', 'C', or 'D'. \n" +
                        "3. IMPORTANT: Do not use backslashes or special escape characters. \n" +
                        "4. Return ONLY the JSON array. No text before or after.";

        return callGeminiApi(prompt);
    }

    // --- SHORT ANSWER GENERATION ---
    public String generateShortAnswerKeywordsJson(String topic, String difficulty, int count) {
        String prompt = "Generate a JSON array of " + count + " short-answer questions about " + topic + 
                        " at " + difficulty + " level. " +
                        "Rules: \n" +
                        "1. Use keys: 'questionText' and 'keywords'. \n" +
                        "2. 'keywords' must be a JSON array of the 3-5 most important technical terms needed in the answer. \n" +
                        "3. IMPORTANT: No backslashes or special escape characters. \n" +
                        "4. Return ONLY the JSON array.";

        return callGeminiApi(prompt);
    }

    // --- NEW: LONG ANSWER GENERATION ---
    public String generateLongAnswerJson(String topic, String difficulty, int count) {
        String prompt = "Generate a JSON array of " + count + " long-answer (essay-style) questions about " + topic + 
                        " at " + difficulty + " level. " +
                        "Rules: \n" +
                        "1. Use key: 'questionText' for the prompt. \n" +
                        "2. Do not include options, keywords, or correct answers. \n" +
                        "3. Focus on critical thinking and detailed explanations. \n" +
                        "4. Return ONLY the JSON array. No text before or after.";

        return callGeminiApi(prompt);
    }

    // --- PRIVATE HELPER TO HANDLE THE API COMMUNICATION ---
    private String callGeminiApi(String prompt) {
        RestTemplate restTemplate = new RestTemplate();
        
        Map<String, Object> textPart = Map.of("text", prompt);
        Map<String, Object> partMap = Map.of("parts", List.of(textPart));
        Map<String, Object> body = Map.of("contents", List.of(partMap));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(GEMINI_API_URL + apiKey.trim(), entity, Map.class);
            
            // --- ADDED NULL & SAFETY CHECKS ---
            Map responseBody = response.getBody();
            if (responseBody == null || !responseBody.containsKey("candidates")) {
                return "[]";
            }

            List candidates = (List) responseBody.get("candidates");
            if (candidates == null || candidates.isEmpty()) {
                return "[]";
            }

            Map firstCandidate = (Map) candidates.get(0);
            Map content = (Map) firstCandidate.get("content");
            if (content == null || !content.containsKey("parts")) {
                return "[]";
            }

            List resParts = (List) content.get("parts");
            if (resParts == null || resParts.isEmpty()) {
                System.err.println("!!! GEMINI API ERROR: resParts is null or empty");
                return "[]";
            }

            Map firstPart = (Map) resParts.get(0);
            return (String) firstPart.get("text");

        } catch (Exception e) {
            System.err.println("!!! GEMINI API ERROR: " + e.getMessage());
            return "[]"; // Return empty array so frontend doesn't crash
        }
    }
}