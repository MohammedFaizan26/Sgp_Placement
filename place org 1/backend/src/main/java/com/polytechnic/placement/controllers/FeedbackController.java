package com.polytechnic.placement.controllers;

import com.polytechnic.placement.models.Feedback;
import com.polytechnic.placement.repository.FeedbackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    @Autowired
    private FeedbackRepository feedbackRepository;

    @PostMapping("/submit")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<?> submitFeedback(@RequestBody Feedback feedback) {
        System.out.println("Received feedback submission request for company: " + feedback.getCompanyName());
        try {
            feedback.setId(null); // Ensure new entry
            Feedback savedFeedback = feedbackRepository.save(feedback);
            return ResponseEntity.ok(savedFeedback);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error submitting feedback: " + e.getMessage());
        }
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('TPO') or hasRole('PRINCIPAL') or hasRole('HOD')")
    public ResponseEntity<List<Feedback>> getAllFeedbacks() {
        return ResponseEntity.ok(feedbackRepository.findAll());
    }
}
