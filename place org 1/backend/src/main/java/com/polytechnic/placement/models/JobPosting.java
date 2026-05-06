package com.polytechnic.placement.models;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "job_postings")
public class JobPosting {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String companyName;
    private String role;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    private LocalDate startDate;
    private LocalDate deadline;
    
    // Status: OPEN, CLOSED
    private String status;
    
    private String logoUrl;

    public JobPosting() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getDeadline() { return deadline; }
    public void setDeadline(LocalDate deadline) { this.deadline = deadline; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }

    @Column(columnDefinition = "TEXT")
    private String googleFormUrl;

    public String getGoogleFormUrl() { return googleFormUrl; }
    public void setGoogleFormUrl(String googleFormUrl) { this.googleFormUrl = googleFormUrl; }
    @Transient
    private long applicantCount;

    public long getApplicantCount() { return applicantCount; }
    public void setApplicantCount(long applicantCount) { this.applicantCount = applicantCount; }

    private String branch;
    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }

    private String type; // PLACEMENT, INTERNSHIP
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    @Column(columnDefinition = "LONGTEXT")
    private String circularFile;

    public String getCircularFile() { return circularFile; }
    public void setCircularFile(String circularFile) { this.circularFile = circularFile; }
}
