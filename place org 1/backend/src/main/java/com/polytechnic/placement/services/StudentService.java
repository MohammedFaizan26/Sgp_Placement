package com.polytechnic.placement.services;

import com.polytechnic.placement.models.Student;
import com.polytechnic.placement.models.User;
import com.polytechnic.placement.repository.StudentRepository;
import com.polytechnic.placement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class StudentService {
  @Autowired
  StudentRepository studentRepository;

  @Autowired
  UserRepository userRepository;

  public Student saveOrUpdateStudent(Long userId, Student studentDetails) {
    User user = userRepository.findById(userId)
        .orElseThrow(() -> new RuntimeException("User not found"));

    Optional<Student> existingStudent = studentRepository.findByUser(user);
    Student student;
    if (existingStudent.isPresent()) {
      student = existingStudent.get();
    } else {
      student = new Student();
      student.setUser(user);
    }

    student.setFullName(studentDetails.getFullName());
    student.setEnrollmentNumber(studentDetails.getEnrollmentNumber());
    
    // Auto-detect branch from enrollment number
    if (student.getEnrollmentNumber() != null) {
        String reg = student.getEnrollmentNumber().toUpperCase();
        if (reg.contains("CS")) student.setBranch("Computer Science");
        else if (reg.contains("ME")) student.setBranch("Mechanical Engineering");
        else if (reg.contains("EE")) student.setBranch("Electrical Engineering");
        else if (reg.contains("MT")) student.setBranch("Metallurgy");
        else if (reg.contains("CE") || reg.contains("CV")) student.setBranch("Civil Engineering");
        else student.setBranch(studentDetails.getBranch());
    } else {
        student.setBranch(studentDetails.getBranch());
    }

    student.setSemester(studentDetails.getSemester());
    student.setPhone(studentDetails.getPhone());
    student.setSkills(studentDetails.getSkills());
    student.setProjects(studentDetails.getProjects());
    student.setEducationDetails(studentDetails.getEducationDetails());

    // Map new fields
    student.setGender(studentDetails.getGender());
    student.setDob(studentDetails.getDob());
    student.setPreference(studentDetails.getPreference());
    student.setSslcPercentage(studentDetails.getSslcPercentage());
    student.setSslcYear(studentDetails.getSslcYear());
    student.setPucPercentage(studentDetails.getPucPercentage());
    student.setPucYear(studentDetails.getPucYear());
    student.setItiPercentage(studentDetails.getItiPercentage());
    student.setItiYear(studentDetails.getItiYear());
    student.setDiplomaSem1(studentDetails.getDiplomaSem1());
    student.setDiplomaSem2(studentDetails.getDiplomaSem2());
    student.setDiplomaSem3(studentDetails.getDiplomaSem3());
    student.setDiplomaSem4(studentDetails.getDiplomaSem4());
    student.setDiplomaAggregate(studentDetails.getDiplomaAggregate());
    student.setCurrentBacklogs(studentDetails.getCurrentBacklogs());
    student.setHistoryBacklogs(studentDetails.getHistoryBacklogs());
    student.setAltPhone(studentDetails.getAltPhone());
    student.setEmail(studentDetails.getEmail());
    student.setAddress(studentDetails.getAddress());
    student.setAchievements(studentDetails.getAchievements());
    student.setProfileImage(studentDetails.getProfileImage());

    return studentRepository.save(student);
  }

  public Optional<Student> getStudentByUserId(Long userId) {
    User user = userRepository.findById(userId)
        .orElseThrow(() -> new RuntimeException("User not found"));
    return studentRepository.findByUser(user);
  }

  public List<Student> getAllStudents() {
    synchronizeStudents();
    return studentRepository.findAll();
  }

  public List<Student> getStudentsByBranch(String branch) {
    synchronizeStudents();
    return studentRepository.findByBranch(branch);
  }

  @org.springframework.transaction.annotation.Transactional
  public void synchronizeStudents() {
    try {
        List<User> users = userRepository.findAll();
        System.out.println("DEBUG: Sync started. Found " + users.size() + " users.");
        
        for (User u : users) {
            try {
                boolean isStudent = u.getRoles().stream()
                    .anyMatch(r -> r.getName().equals(com.polytechnic.placement.models.ERole.ROLE_STUDENT));
                
                if (isStudent) {
                    if (!studentRepository.findByUser(u).isPresent()) {
                        System.out.println("DEBUG: Repairing student: " + u.getUsername());
                        Student s = new Student();
                        s.setUser(u);
                        s.setEnrollmentNumber(u.getUsername());
                        s.setFullName(u.getUsername() != null ? u.getUsername() : "Unknown");
                        
                        String reg = (u.getUsername() != null ? u.getUsername().toUpperCase() : "");
                        if (reg.contains("CS")) s.setBranch("Computer Science");
                        else if (reg.contains("ME")) s.setBranch("Mechanical Engineering");
                        else if (reg.contains("EE")) s.setBranch("Electrical Engineering");
                        else if (reg.contains("MT")) s.setBranch("Metallurgy");
                        else if (reg.contains("CE") || reg.contains("CV")) s.setBranch("Civil Engineering");
                        else s.setBranch("Unknown");
                        
                        studentRepository.save(s);
                    }
                }
            } catch (Exception e) {
                System.err.println("DEBUG: Failed to sync individual user ID " + u.getId() + ": " + e.getMessage());
            }
        }
    } catch (Exception e) {
        System.err.println("DEBUG: Global sync failure: " + e.getMessage());
        e.printStackTrace();
    }
  }

  public Student getStudentById(Long id) {
    return studentRepository.findById(id)
        .orElseThrow(() -> new RuntimeException("Student not found"));
  }
}
