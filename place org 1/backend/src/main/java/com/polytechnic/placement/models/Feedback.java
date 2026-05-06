package com.polytechnic.placement.models;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "feedbacks")
public class Feedback {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String companyName;
    private String recruiterName;
    private String designation;
    private String email;
    private LocalDate visitDate;
    private String phoneNumber;

    // Student Attributes (1-5)
    private Integer academicProficiency;
    private Integer technicalKnowledge;
    private Integer communicationSkills;
    private Integer theoreticalKnowledge;
    private Integer practicalKnowledge;
    private Integer confidence;
    private Integer attitude;
    private Integer behaviorGrooming;
    private Integer resumePreparation;
    private Integer selectionProcessPreparedness;
    private Integer writtenTestPerformance;
    private Integer interviewPerformance;

    // Administrative Attributes (1-5)
    private Integer infrastructureFacilities;
    private Integer coordinationPlacementOfficer;

    @Column(columnDefinition = "TEXT")
    private String overallExperience;

    @Column(columnDefinition = "TEXT")
    private String suggestions;

    public Feedback() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getRecruiterName() { return recruiterName; }
    public void setRecruiterName(String recruiterName) { this.recruiterName = recruiterName; }
    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public LocalDate getVisitDate() { return visitDate; }
    public void setVisitDate(LocalDate visitDate) { this.visitDate = visitDate; }
    public Integer getAcademicProficiency() { return academicProficiency; }
    public void setAcademicProficiency(Integer academicProficiency) { this.academicProficiency = academicProficiency; }
    public Integer getTechnicalKnowledge() { return technicalKnowledge; }
    public void setTechnicalKnowledge(Integer technicalKnowledge) { this.technicalKnowledge = technicalKnowledge; }
    public Integer getCommunicationSkills() { return communicationSkills; }
    public void setCommunicationSkills(Integer communicationSkills) { this.communicationSkills = communicationSkills; }
    public Integer getTheoreticalKnowledge() { return theoreticalKnowledge; }
    public void setTheoreticalKnowledge(Integer theoreticalKnowledge) { this.theoreticalKnowledge = theoreticalKnowledge; }
    public Integer getPracticalKnowledge() { return practicalKnowledge; }
    public void setPracticalKnowledge(Integer practicalKnowledge) { this.practicalKnowledge = practicalKnowledge; }
    public Integer getConfidence() { return confidence; }
    public void setConfidence(Integer confidence) { this.confidence = confidence; }
    public Integer getAttitude() { return attitude; }
    public void setAttitude(Integer attitude) { this.attitude = attitude; }
    public Integer getBehaviorGrooming() { return behaviorGrooming; }
    public void setBehaviorGrooming(Integer behaviorGrooming) { this.behaviorGrooming = behaviorGrooming; }
    public Integer getResumePreparation() { return resumePreparation; }
    public void setResumePreparation(Integer resumePreparation) { this.resumePreparation = resumePreparation; }
    public Integer getSelectionProcessPreparedness() { return selectionProcessPreparedness; }
    public void setSelectionProcessPreparedness(Integer selectionProcessPreparedness) { this.selectionProcessPreparedness = selectionProcessPreparedness; }
    public Integer getWrittenTestPerformance() { return writtenTestPerformance; }
    public void setWrittenTestPerformance(Integer writtenTestPerformance) { this.writtenTestPerformance = writtenTestPerformance; }
    public Integer getInterviewPerformance() { return interviewPerformance; }
    public void setInterviewPerformance(Integer interviewPerformance) { this.interviewPerformance = interviewPerformance; }
    public Integer getInfrastructureFacilities() { return infrastructureFacilities; }
    public void setInfrastructureFacilities(Integer infrastructureFacilities) { this.infrastructureFacilities = infrastructureFacilities; }
    public Integer getCoordinationPlacementOfficer() { return coordinationPlacementOfficer; }
    public void setCoordinationPlacementOfficer(Integer coordinationPlacementOfficer) { this.coordinationPlacementOfficer = coordinationPlacementOfficer; }
    public String getOverallExperience() { return overallExperience; }
    public void setOverallExperience(String overallExperience) { this.overallExperience = overallExperience; }
    public String getSuggestions() { return suggestions; }
    public void setSuggestions(String suggestions) { this.suggestions = suggestions; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
}
