package com.polytechnic.placement.controllers;

import com.polytechnic.placement.models.ERole;
import com.polytechnic.placement.models.Role;
import com.polytechnic.placement.models.User;
import com.polytechnic.placement.models.Student;
import com.polytechnic.placement.models.Principal;
import com.polytechnic.placement.payload.request.ForgotPasswordRequest;
import com.polytechnic.placement.payload.request.LoginRequest;
import com.polytechnic.placement.payload.request.SignupRequest;
import com.polytechnic.placement.payload.response.JwtResponse;
import com.polytechnic.placement.payload.response.MessageResponse;
import com.polytechnic.placement.repository.RoleRepository;
import com.polytechnic.placement.repository.UserRepository;
import com.polytechnic.placement.repository.StudentRepository;
import com.polytechnic.placement.security.jwt.JwtUtils;
import com.polytechnic.placement.security.services.UserDetailsImpl;
import com.polytechnic.placement.services.ApprovedStaffService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {
  @Autowired
  AuthenticationManager authenticationManager;

  @Autowired
  UserRepository userRepository;
  
  @Autowired
  StudentRepository studentRepository;

  @Autowired
  RoleRepository roleRepository;

  @Autowired
  com.polytechnic.placement.repository.PrincipalRepository principalRepository;

  @Autowired
  PasswordEncoder encoder;

  @Autowired
  JwtUtils jwtUtils;

  @Autowired
  ApprovedStaffService approvedStaffService;

  @Autowired
  com.polytechnic.placement.services.EmailService emailService;

  @PostMapping("/signin")
  public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
    try {
      String username = loginRequest.getUsername();
      // We pass the username as is, our UserDetailsServiceImpl now handles case-insensitive lookup
      Authentication authentication = authenticationManager.authenticate(
          new UsernamePasswordAuthenticationToken(username, loginRequest.getPassword()));

      SecurityContextHolder.getContext().setAuthentication(authentication);
      String jwt = jwtUtils.generateJwtToken(authentication);
      
      UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
      List<String> roles = userDetails.getAuthorities().stream()
          .map(item -> item.getAuthority())
          .collect(Collectors.toList());

      return ResponseEntity.ok(new JwtResponse(jwt,
          userDetails.getId(),
          userDetails.getUsername(),
          roles,
          userDetails.getBranch()));
    } catch (RuntimeException e) {
      return ResponseEntity
          .status(401)
          .body(new MessageResponse(e.getMessage()));
    } catch (Exception e) {
      return ResponseEntity
          .status(401)
          .body(new MessageResponse("Error: Invalid username or password"));
    }
  }

  @PostMapping("/signup")
  public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
    String username = signUpRequest.getUsername();
    Set<String> strRoles = signUpRequest.getRole();
    boolean isStaffRole = false;

    if (strRoles != null && !strRoles.isEmpty()) {
        for (String r : strRoles) {
            String rl = r.toLowerCase();
            if (rl.equals("hod") || rl.equals("tpo") || rl.equals("principal")) {
                isStaffRole = true;
                break;
            }
        }
    }

    // If it's a staff role, handle as email (lowercase) and check approval
    if (isStaffRole) {
        username = username.toLowerCase();
        // TEMPORARY: Bypassing approval check to allow setup
        /*
        if (!approvedStaffService.isStaffApproved(username)) {
            if (!approvedStaffService.isStaffApproved(username)) {
                return ResponseEntity
                    .badRequest()
                    .body(new MessageResponse("Error: Your email is not approved for staff registration. Please contact the administrator."));
            }
        }
        */
        System.out.println("Processing registration for staff: " + username);
    }

    if (userRepository.existsByUsername(username)) {
      return ResponseEntity
          .badRequest()
          .body(new MessageResponse("Error: Register Number/Username is already in use!"));
    }

    if (userRepository.existsByEmail(signUpRequest.getEmail())) {
      return ResponseEntity
          .badRequest()
          .body(new MessageResponse("Error: Email is already in use!"));
    }

    Set<Role> roles = new HashSet<>();

    // Only students can self-register
    if (strRoles == null || strRoles.isEmpty()) {
      // Default to student role for self-registration
      Role userRole = roleRepository.findByName(ERole.ROLE_STUDENT)
          .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
      roles.add(userRole);
    } else {
      // Check what role the user is trying to register as
      for (String roleStr : strRoles) {
        String roleLower = roleStr.toLowerCase();
        
        switch (roleLower) {
          case "hod":
            Role hodRole = roleRepository.findByName(ERole.ROLE_HOD)
                .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
            roles.add(hodRole);
            break;
          case "tpo":
            Role tpoRole = roleRepository.findByName(ERole.ROLE_TPO)
                .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
            roles.add(tpoRole);
            break;
          case "principal":
            Role principalRole = roleRepository.findByName(ERole.ROLE_PRINCIPAL)
                .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
            roles.add(principalRole);
            break;
          default:
            Role userRole = roleRepository.findByName(ERole.ROLE_STUDENT)
                .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
            roles.add(userRole);
        }
      }
    }

    // Create new user's account
    User user = new User(username,
        signUpRequest.getEmail(),
        encoder.encode(signUpRequest.getPassword()));
    
    user.setPlainPassword(signUpRequest.getPassword());

    user.setRoles(roles);
    User savedUser = userRepository.save(user);

    // If student, create initial profile and auto-detect branch
    if (roles.stream().anyMatch(r -> r.getName().equals(ERole.ROLE_STUDENT))) {
        System.out.println("DEBUG: Creating student profile for: " + username);
        Student student = new Student();
        student.setUser(savedUser);
        student.setEnrollmentNumber(username);
        student.setEmail(signUpRequest.getEmail());
        
        String reg = username.toUpperCase();
        if (reg.contains("CS") || reg.contains("COMPUTER")) {
            System.out.println("DEBUG: Branch detected: Computer Science");
            student.setBranch("Computer Science");
            user.setBranch("Computer Science");
        }
        else if (reg.contains("ME") || reg.contains("MECHANICAL")) {
            student.setBranch("Mechanical Engineering");
            user.setBranch("Mechanical Engineering");
        }
        else if (reg.contains("EE") || reg.contains("ELECTRICAL")) {
            student.setBranch("Electrical Engineering");
            user.setBranch("Electrical Engineering");
        }
        else if (reg.contains("MT") || reg.contains("METALLURGY") || reg.contains("MN")) {
            student.setBranch("Metallurgy");
            user.setBranch("Metallurgy");
        }
        else if (reg.contains("CE") || reg.contains("CV") || reg.contains("CIVIL")) {
            student.setBranch("Civil Engineering");
            user.setBranch("Civil Engineering");
        }
        
        userRepository.save(user); // Save user again with branch
        studentRepository.save(student);
        System.out.println("DEBUG: Student profile saved successfully.");
        
        // Send confirmation email
        try {
            emailService.sendRegistrationEmail(signUpRequest.getEmail(), "Student", username);
        } catch (Exception e) {
            System.err.println("WARN: Failed to send registration email: " + e.getMessage());
        }
    }

    return ResponseEntity.ok(new MessageResponse("User registered successfully!"));
  }

  @PostMapping("/forgot-password")
  public ResponseEntity<?> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
    String usernameOrEmail = request.getUsernameOrEmail();
    
    User user = userRepository.findByUsername(usernameOrEmail)
        .orElseGet(() -> userRepository.findByEmail(usernameOrEmail).orElse(null));

    String emailTo = null;
    String passwordToSend = null;

    if (user != null) {
      emailTo = user.getEmail();
      passwordToSend = user.getPlainPassword();
    } else {
      Principal principal = principalRepository.findByEmail(usernameOrEmail)
          .orElseGet(() -> principalRepository.findByEmail(usernameOrEmail.toLowerCase()).orElse(null));
      
      if (principal != null) {
        emailTo = principal.getEmail();
        passwordToSend = principal.getPlainPassword();
      }
    }

    if (emailTo == null) {
      return ResponseEntity
          .badRequest()
          .body(new MessageResponse("Error: User not found with given Register Number or Email!"));
    }

    boolean isLegacy = (passwordToSend == null || passwordToSend.isEmpty() || passwordToSend.startsWith("$2a$"));

    if (isLegacy) {
        // Handle legacy users or cases where plain password contains a hash
        String temporaryPassword = generateRandomPassword();
        if (user != null) {
            user.setPassword(encoder.encode(temporaryPassword));
            user.setPlainPassword(temporaryPassword);
            userRepository.save(user);
        } else {
            Principal p = principalRepository.findByEmail(emailTo).get();
            p.setPassword(encoder.encode(temporaryPassword));
            p.setPlainPassword(temporaryPassword);
            principalRepository.save(p);
        }
        passwordToSend = temporaryPassword;
        try {
            emailService.sendForgotPasswordEmail(emailTo, passwordToSend);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(new MessageResponse("Error: User found but failed to send email: " + e.getMessage()));
        }
        return ResponseEntity.ok(new MessageResponse("A recovery password has been generated and sent to your email."));
    }

    // Send the original password
    try {
        emailService.sendForgotPasswordEmail(emailTo, passwordToSend);
    } catch (Exception e) {
        return ResponseEntity.status(500).body(new MessageResponse("Error: Failed to send email: " + e.getMessage()));
    }

    return ResponseEntity.ok(new MessageResponse("Your original password has been sent to your registered email!"));
  }

  private String generateRandomPassword() {
    String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    StringBuilder sb = new StringBuilder();
    java.util.Random random = new java.util.Random();
    for (int i = 0; i < 8; i++) {
        sb.append(chars.charAt(random.nextInt(chars.length())));
    }
    return sb.toString();
  }
  @GetMapping("/users")
  public ResponseEntity<?> getAllUsers() {
      List<String> users = userRepository.findAll().stream()
          .map(u -> "ID: " + u.getId() + " | Username: '" + (u.getUsername() != null ? u.getUsername() : "NULL") + "'")
          .collect(Collectors.toList());
      
      List<String> principals = principalRepository.findAll().stream()
          .map(p -> "ID: " + p.getId() + " | Email: '" + p.getEmail() + "' (PRINCIPAL)")
          .collect(Collectors.toList());

      users.addAll(principals);
      return ResponseEntity.ok(users);
  }
}
