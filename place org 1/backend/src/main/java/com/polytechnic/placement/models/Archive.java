package com.polytechnic.placement.models;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "archives")
public class Archive {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String archiveYear;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String studentData;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String companyData;

    private LocalDateTime archivedAt;

    public Archive() {
        this.archivedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getArchiveYear() {
        return archiveYear;
    }

    public void setArchiveYear(String archiveYear) {
        this.archiveYear = archiveYear;
    }

    public String getStudentData() {
        return studentData;
    }

    public void setStudentData(String studentData) {
        this.studentData = studentData;
    }

    public String getCompanyData() {
        return companyData;
    }

    public void setCompanyData(String companyData) {
        this.companyData = companyData;
    }

    public LocalDateTime getArchivedAt() {
        return archivedAt;
    }

    public void setArchivedAt(LocalDateTime archivedAt) {
        this.archivedAt = archivedAt;
    }
}
