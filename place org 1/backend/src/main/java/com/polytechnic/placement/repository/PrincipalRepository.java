package com.polytechnic.placement.repository;

import com.polytechnic.placement.models.Principal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PrincipalRepository extends JpaRepository<Principal, Long> {
  Optional<Principal> findByEmail(String email);
  Optional<Principal> findByName(String name);
  Boolean existsByEmail(String email);
}
