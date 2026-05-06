package com.polytechnic.placement.services;

import com.polytechnic.placement.models.Application;
import com.polytechnic.placement.models.JobPosting;
import com.polytechnic.placement.models.Student;
import com.polytechnic.placement.repository.ApplicationRepository;
import com.polytechnic.placement.repository.JobPostingRepository;
import com.polytechnic.placement.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class PlacementService {

    @Autowired
    private JobPostingRepository jobPostingRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private StudentRepository studentRepository;

    // --- Job Posting Management ---

    public JobPosting createJobPosting(JobPosting jobPosting) {
        if (jobPosting.getCircularFile() != null) {
            System.out.println("Creating job with circular file (length: " + jobPosting.getCircularFile().length() + ")");
        }
        return jobPostingRepository.save(jobPosting);
    }

    public List<JobPosting> getAllJobPostings() {
        return getAllJobPostings(null);
    }

    public List<JobPosting> getAllJobPostings(String branch) {
        List<JobPosting> jobs = jobPostingRepository.findAllByOrderByStartDateDesc();
        
        if (branch == null || branch.isEmpty()) {
            jobs.forEach(job -> {
                job.setApplicantCount(applicationRepository.countByJobPosting(job));
            });
            return jobs;
        }

        List<JobPosting> filteredJobs = new java.util.ArrayList<>();
        for (JobPosting job : jobs) {
            boolean isApplicable = false;
            String jobBranch = job.getBranch();
            
            if (jobBranch == null || jobBranch.trim().isEmpty() || jobBranch.equalsIgnoreCase("All")) {
                isApplicable = true;
            } else {
                // Check if user branch is in job branch list (flexible check)
                String[] branches = jobBranch.split(",");
                for (String b : branches) {
                     String trimmedB = b.trim();
                     // Check containment both ways to handle "Mechanical" vs "Mechanical Engineering"
                     // Also handle potential nulls safely (though branch is checked not null above)
                     if (trimmedB.equalsIgnoreCase(branch) || 
                         branch.toLowerCase().contains(trimmedB.toLowerCase()) || 
                         trimmedB.toLowerCase().contains(branch.toLowerCase())) {
                          isApplicable = true;
                          break;
                     }
                }
            }
            
            if (isApplicable) {
                job.setApplicantCount(applicationRepository.countByJobPostingAndStudent_Branch(job, branch));
                filteredJobs.add(job);
            }
        }
        return filteredJobs;
    }
    
    public JobPosting updateJobPosting(Long id, JobPosting jobPostingDetails) {
        JobPosting job = jobPostingRepository.findById(id).orElseThrow(() -> new RuntimeException("Job not found"));
        job.setCompanyName(jobPostingDetails.getCompanyName());
        job.setRole(jobPostingDetails.getRole());
        job.setDescription(jobPostingDetails.getDescription());
        job.setStartDate(jobPostingDetails.getStartDate());
        job.setDeadline(jobPostingDetails.getDeadline());
        job.setStatus(jobPostingDetails.getStatus());
        job.setBranch(jobPostingDetails.getBranch());
        job.setType(jobPostingDetails.getType());
        if(jobPostingDetails.getLogoUrl() != null) {
            job.setLogoUrl(jobPostingDetails.getLogoUrl());
        }
        if(jobPostingDetails.getGoogleFormUrl() != null) {
            job.setGoogleFormUrl(jobPostingDetails.getGoogleFormUrl());
        }
        if(jobPostingDetails.getCircularFile() != null) {
            System.out.println("Updating circular file (length: " + jobPostingDetails.getCircularFile().length() + ")");
            job.setCircularFile(jobPostingDetails.getCircularFile());
        } else {
            System.out.println("No circular file provided in update");
        }
        return jobPostingRepository.save(job);
    }

    @Transactional
    public void deleteJobPosting(Long id) {
        JobPosting job = jobPostingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        
        // Delete all associated applications first
        List<Application> applications = applicationRepository.findByJobPosting(job);
        applicationRepository.deleteAll(applications);
        
        // Delete the job posting
        jobPostingRepository.delete(job);
    }

    // --- Application Management ---

    public Application applyForJob(Long studentId, Long jobId) {
        Student student = studentRepository.findById(studentId).orElseThrow(() -> new RuntimeException("Student not found"));
        JobPosting job = jobPostingRepository.findById(jobId).orElseThrow(() -> new RuntimeException("Job not found"));

        // Check already applied
        Optional<Application> existing = applicationRepository.findByStudentAndJobPosting(student, job);
        if(existing.isPresent()) {
            // If already applied, return existing (or throw error, but here let's just return it to be idempotent)
             return existing.get();
        }

        Application application = new Application();
        application.setStudent(student);
        application.setJobPosting(job);
        application.setAppliedDate(LocalDate.now());
        application.setStatus("REGISTERED"); // Default status to match portal terminology

        return applicationRepository.save(application);
    }

    public List<Application> getStudentApplications(Long studentId) {
        Student student = studentRepository.findById(studentId).orElseThrow(() -> new RuntimeException("Student not found"));
        return applicationRepository.findByStudent(student);
    }
    
    public List<Application> getJobApplications(Long jobId) {
         JobPosting job = jobPostingRepository.findById(jobId).orElseThrow(() -> new RuntimeException("Job not found"));
         return applicationRepository.findByJobPosting(job);
    }

    public List<Application> getJobApplications(Long jobId, String branch) {
         JobPosting job = jobPostingRepository.findById(jobId).orElseThrow(() -> new RuntimeException("Job not found"));
         return applicationRepository.findByJobPostingAndStudent_Branch(job, branch);
    }

    public List<Application> getAllApplications() {
        return applicationRepository.findAll();
    }

    public List<Application> getAllApplications(String branch) {
        if (branch == null || branch.isEmpty()) {
            return getAllApplications();
        }
        return applicationRepository.findByStudent_Branch(branch);
    }

    // TPO: Update status by Register Number
    public Application updateApplicationStatus(Long jobId, String enrollmentNumber, String status) {
        JobPosting job = jobPostingRepository.findById(jobId).orElseThrow(() -> new RuntimeException("Job not found"));
        
        Optional<Application> appOpt = applicationRepository.findByStudent_EnrollmentNumberAndJobPosting(enrollmentNumber, job);
        
        if(appOpt.isPresent()) {
            Application app = appOpt.get();
            app.setStatus(status);
            return applicationRepository.save(app);
        } else {
             // Create application if found student
            Optional<Student> studentOpt = studentRepository.findByEnrollmentNumber(enrollmentNumber);
            if(studentOpt.isPresent()) {
                 Application newApp = new Application();
                 newApp.setStudent(studentOpt.get());
                 newApp.setJobPosting(job);
                 newApp.setAppliedDate(LocalDate.now()); // Or assume manual entry date
                 newApp.setStatus(status);
                 return applicationRepository.save(newApp);
            }
            throw new RuntimeException("Student with Register No: " + enrollmentNumber + " not found!");
        }
    }

    // --- Statistics ---

    public java.util.Map<String, Object> getTPOStats() {
        return getTPOStats(null);
    }

    public java.util.Map<String, Object> getTPOStats(String branch) {
        java.util.Map<String, Object> stats = new java.util.HashMap<>();
        if (branch != null && !branch.isEmpty()) {
            stats.put("totalCompanies", jobPostingRepository.count());
            stats.put("totalApplications", applicationRepository.countByStudent_Branch(branch));
            // You might need countByStudent_BranchAndStatus for these:
            stats.put("totalShortlisted", applicationRepository.findAll().stream().filter(a -> a.getStatus().equals("SHORTLISTED") && a.getStudent().getBranch().equals(branch)).count());
            stats.put("totalOffers", applicationRepository.findAll().stream().filter(a -> a.getStatus().equals("SELECTED") && a.getStudent().getBranch().equals(branch)).count());
        } else {
            stats.put("totalCompanies", jobPostingRepository.count());
            stats.put("totalApplications", applicationRepository.count());
            stats.put("totalShortlisted", applicationRepository.countByStatus("SHORTLISTED"));
            stats.put("totalOffers", applicationRepository.countByStatus("SELECTED"));
        }
        return stats;
    }

    public java.util.Map<String, Object> getStudentStats(Long studentId) {
        Student student = studentRepository.findById(studentId).orElseThrow(() -> new RuntimeException("Student not found"));
        java.util.Map<String, Object> stats = new java.util.HashMap<>();
        stats.put("myApplications", applicationRepository.countByStudent(student));
        stats.put("shortlisted", applicationRepository.countByStudentAndStatus(student, "SHORTLISTED"));
        stats.put("offers", applicationRepository.countByStudentAndStatus(student, "SELECTED"));
        return stats;
    }
}
