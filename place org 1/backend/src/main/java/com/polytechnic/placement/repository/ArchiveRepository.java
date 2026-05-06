package com.polytechnic.placement.repository;

import com.polytechnic.placement.models.Archive;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ArchiveRepository extends JpaRepository<Archive, Long> {
    Optional<Archive> findByArchiveYear(String archiveYear);
    boolean existsByArchiveYear(String archiveYear);
}
