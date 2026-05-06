package com.polytechnic.placement.payload.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class AddApprovedStaffRequest {
  @NotBlank
  @Email
  private String email;

  @NotBlank
  private String role; // "hod" or "tpo"

  private String fullName;

  private String department;

  private String phone;

  public AddApprovedStaffRequest() {
  }

  public AddApprovedStaffRequest(String email, String role, String fullName, String department, String phone) {
    this.email = email;
    this.role = role;
    this.fullName = fullName;
    this.department = department;
    this.phone = phone;
  }

  public String getEmail() {
    return email;
  }

  public void setEmail(String email) {
    this.email = email;
  }

  public String getRole() {
    return role;
  }

  public void setRole(String role) {
    this.role = role;
  }

  public String getFullName() {
    return fullName;
  }

  public void setFullName(String fullName) {
    this.fullName = fullName;
  }

  public String getDepartment() {
    return department;
  }

  public void setDepartment(String department) {
    this.department = department;
  }

  public String getPhone() {
    return phone;
  }

  public void setPhone(String phone) {
    this.phone = phone;
  }
}
