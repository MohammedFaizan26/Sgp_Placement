package com.polytechnic.placement.config;

import com.polytechnic.placement.models.ERole;
import com.polytechnic.placement.models.Role;
import com.polytechnic.placement.models.User;
import com.polytechnic.placement.repository.RoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private com.polytechnic.placement.repository.PrincipalRepository principalRepository;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder encoder;

    @Autowired
    private com.polytechnic.placement.repository.UserRepository userRepository;

    @Autowired
    private com.polytechnic.placement.repository.ApprovedStaffRepository approvedStaffRepository;
    
    @Autowired
    private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws Exception {
        // Fix potential column length/type issue for new ROLE_RECRUITER
        try {
            jdbcTemplate.execute("ALTER TABLE roles MODIFY COLUMN name VARCHAR(50)");
            System.out.println("Modified roles table 'name' column to VARCHAR(50) successfully.");
        } catch (Exception e) {
            System.out.println("Could not modify roles table: " + e.getMessage());
        }

        if (roleRepository.count() == 0) {
            roleRepository.save(new Role(ERole.ROLE_STUDENT));
            roleRepository.save(new Role(ERole.ROLE_HOD));
            roleRepository.save(new Role(ERole.ROLE_TPO));
            roleRepository.save(new Role(ERole.ROLE_PRINCIPAL));
            roleRepository.save(new Role(ERole.ROLE_RECRUITER));
            System.out.println("Roles initialized in database.");
        } else {
             // Ensure existing DB gets new roles
             if (!roleRepository.findByName(ERole.ROLE_RECRUITER).isPresent()) {
                 roleRepository.save(new Role(ERole.ROLE_RECRUITER));
                 System.out.println("Added missing ROLE_RECRUITER.");
             }
        }

        // Initialize Principal with specified Admin ID
        com.polytechnic.placement.models.Principal principal = principalRepository.findByEmail("principal@sgp.com").orElse(null);
        if (principal == null) {
            principal = new com.polytechnic.placement.models.Principal(
                    "4592026", // Admin ID as name
                    "principal@sgp.com",
                    encoder.encode("admin@2026")
            );
            principal.setPlainPassword("admin@2026");
            principalRepository.save(principal);
            System.out.println("Default Principal account initialized with ID: 4592026");
        } else {
            principal.setName("4592026"); // Set the given Admin ID
            principal.setPassword(encoder.encode("admin@2026"));
            principal.setPlainPassword("admin@2026");
            principalRepository.save(principal);
        }

        // Initialize TPO
        User tpoUser = userRepository.findByUsername("4595857").orElseGet(() -> userRepository.findByEmail("tpo@sgp.com").orElse(null));
        if (tpoUser == null) {
            tpoUser = new User("4595857", "tpo@sgp.com", encoder.encode("admin@5857"));
        }
        Role tpoRole = roleRepository.findByName(ERole.ROLE_TPO)
            .orElseThrow(() -> new RuntimeException("Error: ROLE_TPO not found."));
        tpoUser.setUsername("4595857");
        tpoUser.setEmail("tpo@sgp.com");
        tpoUser.setRoles(java.util.Set.of(tpoRole));
        tpoUser.setPassword(encoder.encode("admin@5857"));
        tpoUser.setPlainPassword("admin@5857");
        userRepository.save(tpoUser);
        System.out.println("Default TPO user 4595857 initialized.");

        // Initialize Recruiter Role and User
        if (!roleRepository.findByName(ERole.ROLE_RECRUITER).isPresent()) {
            roleRepository.save(new Role(ERole.ROLE_RECRUITER));
            System.out.println("ROLE_RECRUITER initialized.");
        }

        User recruiterUser = userRepository.findByUsername("recruiter@gmail.com").orElse(null);
        if (recruiterUser == null) {
            recruiterUser = new User("recruiter@gmail.com", "recruiter@gmail.com", encoder.encode("Sgprecruiter@26"));
            Role recruiterRole = roleRepository.findByName(ERole.ROLE_RECRUITER)
                .orElseThrow(() -> new RuntimeException("Error: ROLE_RECRUITER not found."));
            recruiterUser.setRoles(java.util.Set.of(recruiterRole));
            recruiterUser.setPlainPassword("Sgprecruiter@26");
            userRepository.save(recruiterUser);
            System.out.println("Default Recruiter user 'recruiter@gmail.com' initialized.");
        } else if (recruiterUser.getEmail() == null) {
            recruiterUser.setEmail("recruiter@gmail.com");
            userRepository.save(recruiterUser);
        }

        // Initialize/Reset HOD users with new Admin IDs
        Role hodRoleRef = roleRepository.findByName(ERole.ROLE_HOD)
                .orElseThrow(() -> new RuntimeException("Error: ROLE_HOD not found."));

        class HodConfig {
            String id;
            String email;
            String pass;
            String branch;
            HodConfig(String id, String email, String pass, String branch) {
                this.id = id; this.email = email; this.pass = pass; this.branch = branch;
            }
        }

        HodConfig[] hodConfigs = {
            new HodConfig("4597577", "hod.cs@gmail.com", "admin@7577", "Computer Science"),
            new HodConfig("4592723", "hod.ee@gmail.com", "admin@2723", "Electrical Engineering"),
            new HodConfig("4592333", "hod.me@gmail.com", "admin@2333", "Mechanical Engineering"),
            new HodConfig("4596235", "hod.ce@gmail.com", "admin@6235", "Civil Engineering"),
            new HodConfig("4591932", "hod.mt@gmail.com", "admin@1932", "Metallurgy")
        };

        for (HodConfig config : hodConfigs) {
            User hodUser = userRepository.findByUsername(config.id)
                    .orElseGet(() -> userRepository.findByEmail(config.email).orElse(null));
            
            if (hodUser == null) {
                hodUser = new User(config.id, config.email, encoder.encode(config.pass));
            }
            
            // Update to assure it has ID as username and both email/password are correct
            hodUser.setUsername(config.id);
            hodUser.setEmail(config.email);
            hodUser.setPassword(encoder.encode(config.pass));
            hodUser.setPlainPassword(config.pass);
            hodUser.setRoles(java.util.Set.of(hodRoleRef));
            hodUser.setBranch(config.branch); // Set the branch
            userRepository.save(hodUser);
            System.out.println("HOD user '" + config.id + "' initialized for '" + config.branch + "'.");
        }

        System.out.println("--- DEBUG: DATABASE CONTENT ---");
        System.out.println("Users in 'users' table:");
        userRepository.findAll().forEach(u -> System.out.println("User: " + u.getUsername()));
        
        System.out.println("Users in 'principals' table:");
        principalRepository.findAll().forEach(p -> System.out.println("Principal: " + p.getEmail()));

        System.out.println("Emails in 'approved_staff' table:");
        approvedStaffRepository.findAll().forEach(a -> System.out.println("Approved Staff Email: " + a.getEmail() + " | Role: " + a.getRole()));
        
        System.out.println("--------------------------------");
    }
}
