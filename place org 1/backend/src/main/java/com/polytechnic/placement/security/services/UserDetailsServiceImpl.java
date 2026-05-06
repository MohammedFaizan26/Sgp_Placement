package com.polytechnic.placement.security.services;

import com.polytechnic.placement.models.User;
import com.polytechnic.placement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {
  @Autowired
  UserRepository userRepository;

  @Autowired
  com.polytechnic.placement.repository.PrincipalRepository principalRepository;

  @Override
  @Transactional
  public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    username = username.trim();
    System.out.println("DEBUG: loadUserByUsername called with trimmed: '" + username + "'");

    // 1. Try exact match
    User user = userRepository.findByUsername(username).orElse(null);
    if (user == null) {
        user = userRepository.findByUsername(username.toLowerCase()).orElse(null);
    }
    if (user == null) {
        user = userRepository.findByUsername(username.toUpperCase()).orElse(null);
    }

    if (user != null) {
      System.out.println("User found in users table: " + user.getUsername());
      return UserDetailsImpl.build(user);
    }

    // If not found, try Principals table
    com.polytechnic.placement.models.Principal principal = principalRepository.findByEmail(username).orElse(null);
    if (principal == null) {
        principal = principalRepository.findByEmail(username.toLowerCase()).orElse(null);
    }
    if (principal == null) {
        principal = principalRepository.findByEmail(username.toUpperCase()).orElse(null);
    }
    
    // Fallback: check principal by name (Admin ID)
    if (principal == null) {
        principal = principalRepository.findByName(username).orElse(null);
    }

    if (principal != null) {
      System.out.println("User found in principals table: " + principal.getEmail());
      return UserDetailsImpl.build(principal);
    }

    System.out.println("User not found in any table: '" + username + "'");
    throw new UsernameNotFoundException("User Not Found with: " + username);
  }
}
