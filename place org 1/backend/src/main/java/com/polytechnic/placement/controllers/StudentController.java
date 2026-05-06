package com.polytechnic.placement.controllers;

import com.polytechnic.placement.models.Student;
import com.polytechnic.placement.services.ResumeService;
import com.polytechnic.placement.services.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/students")
public class StudentController {
  @Autowired
  StudentService studentService;

  @Autowired
  ResumeService resumeService;

  @PostMapping("/me/{userId}")
  @PreAuthorize("hasRole('STUDENT')")
  public ResponseEntity<?> updateMyProfile(@PathVariable Long userId, @RequestBody Student studentDetails) {
    return ResponseEntity.ok(studentService.saveOrUpdateStudent(userId, studentDetails));
  }

  @GetMapping("/me/{userId}")
  @PreAuthorize("hasRole('STUDENT')")
  public ResponseEntity<?> getMyProfile(@PathVariable Long userId) {
    return studentService.getStudentByUserId(userId)
        .map(ResponseEntity::ok)
        .orElse(ResponseEntity.notFound().build());
  }

  @GetMapping("/all")
  @PreAuthorize("hasRole('HOD') or hasRole('TPO') or hasRole('PRINCIPAL')")
  public List<Student> getAllStudents() {
    org.springframework.security.core.Authentication authentication = 
        org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
    
    com.polytechnic.placement.security.services.UserDetailsImpl userDetails = 
        (com.polytechnic.placement.security.services.UserDetailsImpl) authentication.getPrincipal();
        
    String branch = userDetails.getBranch();
    
    // If user has a specific branch assigned (and isn't 'All'), filter by it.
    if (branch != null && !branch.isEmpty() && !branch.equalsIgnoreCase("All")) {
        return studentService.getStudentsByBranch(branch);
    }
    
    return studentService.getAllStudents();
  }

  @GetMapping("/{id}")
  @PreAuthorize("hasRole('HOD') or hasRole('TPO') or hasRole('PRINCIPAL')")
  public ResponseEntity<Student> getStudentById(@PathVariable Long id) {
    return ResponseEntity.ok(studentService.getStudentById(id));
  }

  @GetMapping("/resume/{id}")
  @PreAuthorize("hasRole('STUDENT') or hasRole('HOD') or hasRole('TPO') or hasRole('PRINCIPAL')")
  public ResponseEntity<byte[]> downloadResume(@PathVariable Long id) {
    Student student = studentService.getStudentById(id);
    byte[] resumeBytes = resumeService.generateResume(student);

    return ResponseEntity.ok()
        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + student.getFullName() + "_Resume.pdf")
        .contentType(MediaType.APPLICATION_PDF)
        .body(resumeBytes);
  }
}
