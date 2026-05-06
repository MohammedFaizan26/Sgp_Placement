package com.polytechnic.placement.controllers;

import com.polytechnic.placement.models.Application;
import com.polytechnic.placement.models.JobPosting;
import com.polytechnic.placement.services.PlacementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.access.prepost.PreAuthorize;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/placements")
public class PlacementController {

    @Autowired
    private PlacementService placementService;

    // --- Job Postings ---

    @GetMapping("/jobs")
    public List<JobPosting> getAllJobs() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof com.polytechnic.placement.security.services.UserDetailsImpl) {
            com.polytechnic.placement.security.services.UserDetailsImpl userDetails = (com.polytechnic.placement.security.services.UserDetailsImpl) auth.getPrincipal();
            
            boolean isTPOorPrincipal = userDetails.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_TPO") || a.getAuthority().equals("ROLE_PRINCIPAL"));
            
            if (isTPOorPrincipal) {
                return placementService.getAllJobPostings();
            }
            
            // For HODs and Students, filter by branch if available
            if (userDetails.getBranch() != null && !userDetails.getBranch().isEmpty()) {
                System.out.println("Filtering jobs for " + userDetails.getUsername() + " (" + userDetails.getBranch() + ")");
                return placementService.getAllJobPostings(userDetails.getBranch());
            }
        }
        return placementService.getAllJobPostings();
    }

    @PostMapping("/jobs")
    public ResponseEntity<?> createJob(@RequestBody JobPosting jobPosting) {
        try {
            System.out.println("Received create request for Job: " + jobPosting.getCompanyName());
            return ResponseEntity.ok(placementService.createJobPosting(jobPosting));
        } catch (Exception e) {
            System.err.println("Error creating job: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @PutMapping("/jobs/{id}")
    public ResponseEntity<?> updateJob(@PathVariable Long id, @RequestBody JobPosting jobPosting) {
        try {
            System.out.println("Received update request for Job ID: " + id);
            return ResponseEntity.ok(placementService.updateJobPosting(id, jobPosting));
        } catch (Exception e) {
            System.err.println("Error updating job: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @DeleteMapping("/jobs/{id}")
    @PreAuthorize("hasRole('TPO')")
    public ResponseEntity<?> deleteJob(@PathVariable Long id) {
        System.out.println("TPO attempting to delete Company with ID: " + id);
        try {
            placementService.deleteJobPosting(id);
            System.out.println("Successfully deleted Company ID: " + id);
            return ResponseEntity.ok().body(Map.of("message", "Company deleted successfully"));
        } catch (Exception e) {
            System.err.println("Error deleting company ID " + id + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage() != null ? e.getMessage() : "Unknown server error"));
        }
    }

    // --- Applications ---

    @PostMapping("/jobs/{jobId}/apply")
    public ResponseEntity<?> applyForJob(@PathVariable Long jobId, @RequestBody Map<String, Long> request) {
        Long studentId = request.get("studentId");
        try {
            Application app = placementService.applyForJob(studentId, jobId);
            return ResponseEntity.ok(app);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/student/{studentId}/applications")
    @PreAuthorize("hasRole('STUDENT') or hasRole('HOD') or hasRole('TPO') or hasRole('PRINCIPAL')")
    public ResponseEntity<List<Application>> getStudentApplications(@PathVariable Long studentId) {
        return ResponseEntity.ok(placementService.getStudentApplications(studentId));
    }

    // TPO/HOD: Get all applications for a job (filtered by branch for HOD)
    @GetMapping("/jobs/{jobId}/applications")
    @PreAuthorize("hasRole('HOD') or hasRole('TPO') or hasRole('PRINCIPAL')")
    public ResponseEntity<List<Application>> getJobApplications(@PathVariable Long jobId) {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        com.polytechnic.placement.security.services.UserDetailsImpl userDetails = (com.polytechnic.placement.security.services.UserDetailsImpl) auth.getPrincipal();
        
        List<String> roles = userDetails.getAuthorities().stream()
                .map(item -> item.getAuthority())
                .toList();

        if (roles.contains("ROLE_HOD")) {
            String branch = userDetails.getBranch();
            if (branch != null && !branch.isEmpty()) {
                System.out.println("HOD fetching applications for branch: " + branch);
                return ResponseEntity.ok(placementService.getJobApplications(jobId, branch));
            } else {
                // Fallback if branch not set (should not happen with new DataInitializer)
                System.out.println("HOD has no branch set! Returning empty list.");
                return ResponseEntity.ok(java.util.Collections.emptyList());
            }
        }

        // TPO and Principal see all
        return ResponseEntity.ok(placementService.getJobApplications(jobId));
    }

    @GetMapping("/applications")
    @PreAuthorize("hasRole('HOD') or hasRole('TPO') or hasRole('PRINCIPAL')")
    public ResponseEntity<List<Application>> getAllApplications() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        com.polytechnic.placement.security.services.UserDetailsImpl userDetails = (com.polytechnic.placement.security.services.UserDetailsImpl) auth.getPrincipal();
        
        List<String> roles = userDetails.getAuthorities().stream()
                .map(item -> item.getAuthority())
                .toList();

        if (roles.contains("ROLE_HOD")) {
            return ResponseEntity.ok(placementService.getAllApplications(userDetails.getBranch()));
        }

        return ResponseEntity.ok(placementService.getAllApplications());
    }

    // TPO: Update status (Accept/Reject/Shortlist)
    @PostMapping("/jobs/{jobId}/status")
    @PreAuthorize("hasRole('TPO')")
    public ResponseEntity<?> updateStatus(@PathVariable Long jobId, @RequestBody Map<String, String> request) {
        String enrollmentNumber = request.get("enrollmentNumber");
        String status = request.get("status");
        try {
            Application app = placementService.updateApplicationStatus(jobId, enrollmentNumber, status);
            return ResponseEntity.ok(app);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/tpo/stats")
    @PreAuthorize("hasRole('HOD') or hasRole('TPO') or hasRole('PRINCIPAL')")
    public ResponseEntity<Map<String, Object>> getTPOStats(@RequestParam(required = false) String branch) {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        com.polytechnic.placement.security.services.UserDetailsImpl userDetails = (com.polytechnic.placement.security.services.UserDetailsImpl) auth.getPrincipal();
        
        boolean isHod = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_HOD"));
        
        String activeBranch = branch;
        if (isHod && (activeBranch == null || activeBranch.isEmpty())) {
            activeBranch = userDetails.getBranch();
        }
        
        return ResponseEntity.ok(placementService.getTPOStats(activeBranch));
    }

    @GetMapping("/student/{studentId}/stats")
    @PreAuthorize("hasRole('STUDENT') or hasRole('TPO') or hasRole('HOD')")
    public ResponseEntity<Map<String, Object>> getStudentStats(@PathVariable Long studentId) {
        return ResponseEntity.ok(placementService.getStudentStats(studentId));
    }
}
