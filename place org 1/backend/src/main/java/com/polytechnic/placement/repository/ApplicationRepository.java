package com.polytechnic.placement.repository;

import com.polytechnic.placement.models.Application;
import com.polytechnic.placement.models.JobPosting;
import com.polytechnic.placement.models.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByStudent(Student student);
    List<Application> findByJobPosting(JobPosting jobPosting);
    long countByJobPosting(JobPosting jobPosting);
    long countByJobPostingAndStudent_Branch(JobPosting jobPosting, String branch);
    Optional<Application> findByStudentAndJobPosting(Student student, JobPosting jobPosting);
    Optional<Application> findByStudent_EnrollmentNumberAndJobPosting(String enrollmentNumber, JobPosting jobPosting);
    List<Application> findByJobPostingAndStudent_Branch(JobPosting jobPosting, String branch);
    List<Application> findByStudent_Branch(String branch);
    
    long countByStatus(String status);
    long countByStudentAndStatus(Student student, String status);
    long countByStudent(Student student);
    long countByStudent_Branch(String branch);
}
