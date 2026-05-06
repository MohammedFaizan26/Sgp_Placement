package com.polytechnic.placement.controllers;

import com.polytechnic.placement.models.ApprovedStaff;
import com.polytechnic.placement.models.User;
import com.polytechnic.placement.payload.request.AddApprovedStaffRequest;
import com.polytechnic.placement.payload.response.MessageResponse;
import com.polytechnic.placement.repository.UserRepository;
import com.polytechnic.placement.services.ApprovedStaffService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/staff")
public class StaffController {

  @Autowired
  private ApprovedStaffService approvedStaffService;

  @Autowired
  private UserRepository userRepository;

  @PostMapping("/add-approved-staff")
  @PreAuthorize("hasRole('PRINCIPAL')")
  public ResponseEntity<?> addApprovedStaff(@Valid @RequestBody AddApprovedStaffRequest request, Authentication authentication) {
    try {
      // Get current principal user if they exist in the regular users table
      User principal = userRepository.findByUsername(authentication.getName()).orElse(null);

      // Check if staff email already exists
      if (approvedStaffService.emailExists(request.getEmail())) {
        return ResponseEntity
            .badRequest()
            .body(new MessageResponse("Error: Email is already registered as approved staff!"));
      }

      // Validate role
      String role = request.getRole().toUpperCase();
      if (!role.equals("HOD") && !role.equals("TPO")) {
        return ResponseEntity
            .badRequest()
            .body(new MessageResponse("Error: Invalid role. Only HOD or TPO are allowed."));
      }

      // Add the approved staff
      String rolePrefix = "ROLE_" + role;
      approvedStaffService.addApprovedStaff(
          request.getEmail(),
          rolePrefix,
          request.getFullName(),
          request.getDepartment(),
          request.getPhone(),
          principal
      );

      return ResponseEntity.ok(new MessageResponse("Staff account created successfully! They can now register with this email."));
    } catch (Exception e) {
      return ResponseEntity
          .badRequest()
          .body(new MessageResponse("Error: " + e.getMessage()));
    }
  }

  @GetMapping("/approved-staff")
  @PreAuthorize("hasRole('PRINCIPAL')")
  public ResponseEntity<?> getAllApprovedStaff() {
    try {
      List<ApprovedStaff> staffList = approvedStaffService.getAllApprovedStaff();
      return ResponseEntity.ok(staffList);
    } catch (Exception e) {
      return ResponseEntity
          .badRequest()
          .body(new MessageResponse("Error: " + e.getMessage()));
    }
  }

  @GetMapping("/approved-staff/role/{role}")
  @PreAuthorize("hasRole('PRINCIPAL')")
  public ResponseEntity<?> getApprovedStaffByRole(@PathVariable String role) {
    try {
      String rolePrefix = "ROLE_" + role.toUpperCase();
      List<ApprovedStaff> staffList = approvedStaffService.getApprovedStaffByRole(rolePrefix);
      return ResponseEntity.ok(staffList);
    } catch (Exception e) {
      return ResponseEntity
          .badRequest()
          .body(new MessageResponse("Error: " + e.getMessage()));
    }
  }

  @DeleteMapping("/approved-staff/{id}")
  @PreAuthorize("hasRole('PRINCIPAL')")
  public ResponseEntity<?> deleteApprovedStaff(@PathVariable Long id) {
    try {
      approvedStaffService.deleteApprovedStaff(id);
      return ResponseEntity.ok(new MessageResponse("Approved staff account deleted successfully!"));
    } catch (Exception e) {
      return ResponseEntity
          .badRequest()
          .body(new MessageResponse("Error: " + e.getMessage()));
    }
  }
}
