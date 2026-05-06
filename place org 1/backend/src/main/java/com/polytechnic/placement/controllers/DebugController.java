package com.polytechnic.placement.controllers;

import com.polytechnic.placement.repository.UserRepository;
import com.polytechnic.placement.repository.PrincipalRepository;
import com.polytechnic.placement.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/debug")
public class DebugController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PrincipalRepository principalRepository;

    @Autowired
    private StudentRepository studentRepository;


    @GetMapping("/users")
    public Map<String, Object> debugUsers() {
        System.out.println("DEBUG: Fetching all users from database...");
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> users = userRepository.findAll().stream().map(u -> {
            System.out.println("User Table Entry: ID=" + u.getId() + ", Username=" + u.getUsername() + ", Roles=" + u.getRoles().stream().map(r -> r.getName().name()).collect(Collectors.toList()));
            Map<String, Object> m = new HashMap<>();
            m.put("id", u.getId());
            m.put("username", u.getUsername());
            m.put("roles", u.getRoles().stream().map(r -> r.getName().name()).collect(Collectors.toList()));
            return m;
        }).collect(Collectors.toList());
        
        List<Map<String, Object>> principals = principalRepository.findAll().stream().map(p -> {
            System.out.println("Principal Table Entry: ID=" + p.getId() + ", Email=" + p.getEmail() + ", Role=" + p.getRole());
            Map<String, Object> m = new HashMap<>();
            m.put("id", p.getId());
            m.put("email", p.getEmail());
            m.put("role", p.getRole());
            m.put("name", p.getName());
            return m;
        }).collect(Collectors.toList());
        
        result.put("users_count", userRepository.count());
        result.put("principals_count", principalRepository.count());
        result.put("students_count", studentRepository.count());

        List<Map<String, Object>> students = studentRepository.findAll().stream().map(s -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", s.getId());
            m.put("fullName", s.getFullName());
            m.put("branch", s.getBranch());
            m.put("enrollmentNumber", s.getEnrollmentNumber());
            m.put("userId", s.getUser() != null ? s.getUser().getId() : null);
            return m;
        }).collect(Collectors.toList());
        
        result.put("students_table", students);
        result.put("users_table", users);
        result.put("principals_table", principals);
        return result;
    }

    @Autowired
    private com.polytechnic.placement.services.StudentService studentService;

    @GetMapping("/repair-students")
    public Map<String, Object> repairStudents() {
        Map<String, Object> result = new HashMap<>();
        long countBefore = studentRepository.count();
        studentService.synchronizeStudents();
        long countAfter = studentRepository.count();

        result.put("message", "Repaired student profiles");
        result.put("count", countAfter - countBefore);
        result.put("total", countAfter);
        return result;
    }
}
