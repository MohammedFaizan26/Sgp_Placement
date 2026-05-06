package com.polytechnic.placement.repository;

import com.polytechnic.placement.models.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    List<Feedback> findByCompanyNameContainingIgnoreCase(String companyName);
    List<Feedback> findByVisitDate(LocalDate visitDate);
}
