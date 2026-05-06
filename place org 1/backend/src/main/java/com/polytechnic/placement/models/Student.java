package com.polytechnic.placement.models;

import jakarta.persistence.*;

@Entity
@Table(name = "students")
public class Student {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @OneToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "user_id")
  @com.fasterxml.jackson.annotation.JsonIgnore
  private User user;

  private String fullName;
  private String enrollmentNumber;
  private String branch;
  private String semester;
  private String phone;
  
  // New Fields
  private String gender;
  private String dob;
  private String preference;
  private String sslcPercentage;
  private String sslcYear;
  private String pucPercentage;
  private String pucYear;
  private String itiPercentage;
  private String itiYear;
  private String diplomaSem1;
  private String diplomaSem2;
  private String diplomaSem3;
  private String diplomaSem4;
  private String diplomaAggregate;
  private String currentBacklogs;
  private String historyBacklogs;
  private String altPhone;
  private String email;
  
  @Column(columnDefinition = "TEXT")
  private String address;

  @Column(columnDefinition = "TEXT")
  private String skills;

  @Column(columnDefinition = "TEXT")
  private String projects;

  @Column(columnDefinition = "TEXT")
  private String achievements;

  @Column(columnDefinition = "TEXT")
  private String educationDetails;

  @Lob
  @Column(columnDefinition = "LONGTEXT")
  private String profileImage;

  public Student() {
  }

  public Long getId() {
    return id;
  }

  public void setId(Long id) {
    this.id = id;
  }

  public User getUser() {
    return user;
  }

  public void setUser(User user) {
    this.user = user;
  }

  public String getFullName() {
    return fullName;
  }

  public void setFullName(String fullName) {
    this.fullName = fullName;
  }

  public String getEnrollmentNumber() {
    return enrollmentNumber;
  }

  public void setEnrollmentNumber(String enrollmentNumber) {
    this.enrollmentNumber = enrollmentNumber;
  }

  public String getBranch() {
    return branch;
  }

  public void setBranch(String branch) {
    this.branch = branch;
  }

  public String getSemester() {
    return semester;
  }

  public void setSemester(String semester) {
    this.semester = semester;
  }

  public String getPhone() {
    return phone;
  }

  public void setPhone(String phone) {
    this.phone = phone;
  }

  public String getGender() {
    return gender;
  }

  public void setGender(String gender) {
    this.gender = gender;
  }

  public String getDob() {
    return dob;
  }

  public void setDob(String dob) {
    this.dob = dob;
  }

  public String getPreference() {
    return preference;
  }

  public void setPreference(String preference) {
    this.preference = preference;
  }

  public String getSslcPercentage() {
    return sslcPercentage;
  }

  public void setSslcPercentage(String sslcPercentage) {
    this.sslcPercentage = sslcPercentage;
  }

  public String getSslcYear() {
    return sslcYear;
  }

  public void setSslcYear(String sslcYear) {
    this.sslcYear = sslcYear;
  }

  public String getPucPercentage() {
    return pucPercentage;
  }

  public void setPucPercentage(String pucPercentage) {
    this.pucPercentage = pucPercentage;
  }

  public String getPucYear() {
    return pucYear;
  }

  public void setPucYear(String pucYear) {
    this.pucYear = pucYear;
  }

  public String getItiPercentage() {
    return itiPercentage;
  }

  public void setItiPercentage(String itiPercentage) {
    this.itiPercentage = itiPercentage;
  }

  public String getItiYear() {
    return itiYear;
  }

  public void setItiYear(String itiYear) {
    this.itiYear = itiYear;
  }

  public String getDiplomaSem1() {
    return diplomaSem1;
  }

  public void setDiplomaSem1(String diplomaSem1) {
    this.diplomaSem1 = diplomaSem1;
  }

  public String getDiplomaSem2() {
    return diplomaSem2;
  }

  public void setDiplomaSem2(String diplomaSem2) {
    this.diplomaSem2 = diplomaSem2;
  }

  public String getDiplomaSem3() {
    return diplomaSem3;
  }

  public void setDiplomaSem3(String diplomaSem3) {
    this.diplomaSem3 = diplomaSem3;
  }

  public String getDiplomaSem4() {
    return diplomaSem4;
  }

  public void setDiplomaSem4(String diplomaSem4) {
    this.diplomaSem4 = diplomaSem4;
  }

  public String getDiplomaAggregate() {
    return diplomaAggregate;
  }

  public void setDiplomaAggregate(String diplomaAggregate) {
    this.diplomaAggregate = diplomaAggregate;
  }

  public String getCurrentBacklogs() {
    return currentBacklogs;
  }

  public void setCurrentBacklogs(String currentBacklogs) {
    this.currentBacklogs = currentBacklogs;
  }

  public String getHistoryBacklogs() {
    return historyBacklogs;
  }

  public void setHistoryBacklogs(String historyBacklogs) {
    this.historyBacklogs = historyBacklogs;
  }

  public String getAltPhone() {
    return altPhone;
  }

  public void setAltPhone(String altPhone) {
    this.altPhone = altPhone;
  }

  public String getEmail() {
    return email;
  }

  public void setEmail(String email) {
    this.email = email;
  }

  public String getAddress() {
    return address;
  }

  public void setAddress(String address) {
    this.address = address;
  }

  public String getSkills() {
    return skills;
  }

  public void setSkills(String skills) {
    this.skills = skills;
  }

  public String getProjects() {
    return projects;
  }

  public void setProjects(String projects) {
    this.projects = projects;
  }

  public String getAchievements() {
    return achievements;
  }

  public void setAchievements(String achievements) {
    this.achievements = achievements;
  }

  public String getEducationDetails() {
    return educationDetails;
  }

  public void setEducationDetails(String educationDetails) {
    this.educationDetails = educationDetails;
  }

  public String getProfileImage() {
    return profileImage;
  }

  public void setProfileImage(String profileImage) {
    this.profileImage = profileImage;
  }
}
