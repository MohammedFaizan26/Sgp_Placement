package com.polytechnic.placement.repository;

import com.polytechnic.placement.models.Student;
import com.polytechnic.placement.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
  Optional<Student> findByUser(User user);
  Optional<Student> findByEnrollmentNumber(String enrollmentNumber);
  java.util.List<Student> findByBranch(String branch);
}
