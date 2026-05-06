package com.polytechnic.placement.controllers;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.polytechnic.placement.models.*;
import com.polytechnic.placement.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import com.polytechnic.placement.payload.response.MessageResponse;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/archive")
public class ArchiveController {

    @Autowired
    private ArchiveRepository archiveRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JobPostingRepository jobPostingRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @PostMapping("/store")
    @PreAuthorize("hasRole('TPO')")
    @Transactional
    public ResponseEntity<?> archiveAndClearData(@RequestParam String year) {
        try {
            if (archiveRepository.existsByArchiveYear(year)) {
                return ResponseEntity.badRequest().body(new MessageResponse("Error: Archive for year " + year + " already exists!"));
            }

            List<Student> students = studentRepository.findAll();
            List<JobPosting> jobs = jobPostingRepository.findAll();
            List<Feedback> feedbacks = feedbackRepository.findAll();

            List<Application> applications = applicationRepository.findAll();

            Map<String, Object> companyDataMap = new HashMap<>();
            companyDataMap.put("jobs", jobs);
            companyDataMap.put("feedbacks", feedbacks);
            companyDataMap.put("applications", applications);

            Archive archive = new Archive();
            archive.setArchiveYear(year);
            archive.setStudentData(objectMapper.writeValueAsString(students));
            archive.setCompanyData(objectMapper.writeValueAsString(companyDataMap));

            archiveRepository.save(archive);

            // Delete existing records
            applicationRepository.deleteAll();
            studentRepository.deleteAll();
            jobPostingRepository.deleteAll();
            feedbackRepository.deleteAll();

            // Also delete users who have the ROLE_STUDENT role
            List<User> allUsers = userRepository.findAll();
            for (User u : allUsers) {
                boolean isStudent = u.getRoles().stream()
                        .anyMatch(r -> r.getName().equals(ERole.ROLE_STUDENT));
                if (isStudent) {
                    userRepository.delete(u);
                }
            }

            return ResponseEntity.ok(new MessageResponse("Data successfully archived and cleared for year " + year));
        } catch (JsonProcessingException e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(new MessageResponse("Error processing JSON data"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(new MessageResponse("Error archiving data: " + e.getMessage()));
        }
    }

    @GetMapping("/years")
    @PreAuthorize("hasRole('TPO')")
    public ResponseEntity<?> getArchiveYears() {
        List<String> years = archiveRepository.findAll().stream()
                .map(Archive::getArchiveYear)
                .toList();
        return ResponseEntity.ok(years);
    }

    @GetMapping("/data/{year}")
    @PreAuthorize("hasRole('TPO')")
    public ResponseEntity<?> getArchiveData(@PathVariable String year) {
        return archiveRepository.findByArchiveYear(year)
                .map(archive -> ResponseEntity.ok(archive))
                .orElse(ResponseEntity.notFound().build());
    }
}
