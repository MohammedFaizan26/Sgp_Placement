package com.polytechnic.placement.services;

import com.polytechnic.placement.models.ApprovedStaff;
import com.polytechnic.placement.models.User;
import com.polytechnic.placement.repository.ApprovedStaffRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ApprovedStaffService {

  @Autowired
  private ApprovedStaffRepository approvedStaffRepository;

  public ApprovedStaff addApprovedStaff(String email, String role, String fullName, String department, String phone, User principal) {
    ApprovedStaff approvedStaff = new ApprovedStaff(email, role, fullName, department, phone, principal);
    return approvedStaffRepository.save(approvedStaff);
  }

  public Optional<ApprovedStaff> getApprovedStaffByEmail(String email) {
    return approvedStaffRepository.findByEmail(email);
  }

  public Boolean isStaffApproved(String email) {
    Optional<ApprovedStaff> staff = approvedStaffRepository.findByEmail(email);
    return staff.isPresent() && staff.get().getApproved();
  }

  public List<ApprovedStaff> getAllApprovedStaff() {
    return approvedStaffRepository.findByApprovedTrue();
  }

  public List<ApprovedStaff> getApprovedStaffByRole(String role) {
    return approvedStaffRepository.findByRole(role);
  }

  public void deleteApprovedStaff(Long id) {
    approvedStaffRepository.deleteById(id);
  }

  public Boolean emailExists(String email) {
    return approvedStaffRepository.existsByEmail(email);
  }
}
