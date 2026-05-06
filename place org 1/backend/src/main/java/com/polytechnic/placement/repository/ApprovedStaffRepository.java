package com.polytechnic.placement.repository;

import com.polytechnic.placement.models.ApprovedStaff;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApprovedStaffRepository extends JpaRepository<ApprovedStaff, Long> {
  Optional<ApprovedStaff> findByEmail(String email);

  List<ApprovedStaff> findByApprovedTrue();

  List<ApprovedStaff> findByRole(String role);

  Boolean existsByEmail(String email);
}
