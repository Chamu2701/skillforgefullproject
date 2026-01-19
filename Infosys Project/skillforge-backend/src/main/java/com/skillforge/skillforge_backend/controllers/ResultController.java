package com.skillforge.skillforge_backend.controllers;

import com.skillforge.skillforge_backend.models.QuizResult;
import com.skillforge.skillforge_backend.repository.ResultRepository;
import com.skillforge.skillforge_backend.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600, allowCredentials = "true")
@RestController
@RequestMapping("/api/results")
public class ResultController {

    @Autowired
    ResultRepository resultRepository;

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT') or hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<List<QuizResult>> getMyResults(Authentication authentication) {
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        // This returns all the marks for the logged-in student to power the progress bars
        return ResponseEntity.ok(resultRepository.findByUserId(userDetails.getId()));
    }
}