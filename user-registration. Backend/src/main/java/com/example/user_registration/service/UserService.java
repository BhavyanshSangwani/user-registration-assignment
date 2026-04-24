package com.example.user_registration.service;

import com.example.user_registration.entity.User;
import com.example.user_registration.entity.UserSkill;
import com.example.user_registration.repository.UserRepository;
import com.example.user_registration.repository.UserSkillRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private UserSkillRepository skillRepo;

    // Save new user
    public User saveUser(User user) {

        if (userRepo.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        if (user.getSkills() == null || user.getSkills().isEmpty()) {
            throw new RuntimeException("At least one skill is required");
        }

        // check duplicate skills in incoming request
        long distinctCount = user.getSkills().stream()
                .map(s -> s.getSkillName().toLowerCase())
                .distinct()
                .count();

        if (distinctCount < user.getSkills().size()) {
            throw new RuntimeException("Duplicate skills are not allowed");
        }

        for (UserSkill skill : user.getSkills()) {
            skill.setSkillLevel(calculateLevel(skill.getExperienceYears()));
            skill.setUser(user);
        }

        return userRepo.save(user);
    }

    // Calculate skill level
    private String calculateLevel(int years) {
        if (years <= 1) return "Beginner";
        else if (years <= 4) return "Intermediate";
        else return "Expert";
    }

    // Get all users
    public List<User> getAllUsers() {
        return userRepo.findAll();
    }

    // Search by name or email
    public List<User> searchUsers(String keyword) {
        return userRepo.searchUsers(keyword);
    }

    // Filter by gender
    public List<User> filterByGender(String gender) {
        return userRepo.findByGender(gender);
    }

    // Filter by skill
    public List<User> filterBySkill(String skillName) {
        List<UserSkill> skills = skillRepo.findBySkillNameIgnoreCase(skillName);
        return skills.stream().map(UserSkill::getUser).distinct().toList();
    }

    // Get users with at least one Expert skill
    public List<User> getExpertUsers() {
        List<UserSkill> expertSkills = skillRepo.findBySkillNameIgnoreCase("Expert");
        return skillRepo.findAll().stream()
                .filter(s -> s.getSkillLevel().equals("Expert"))
                .map(UserSkill::getUser)
                .distinct()
                .toList();
    }

    // Get user by id
    public User getUserById(Long id) {
        return userRepo.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Update user
    public User updateUser(Long id, User updatedUser) {
        User existing = getUserById(id);
        existing.setFullName(updatedUser.getFullName());
        existing.setEmail(updatedUser.getEmail());
        existing.setPhone(updatedUser.getPhone());
        existing.setGender(updatedUser.getGender());
        existing.setHobbies(updatedUser.getHobbies());

        if (updatedUser.getSkills() != null && !updatedUser.getSkills().isEmpty()) {

            // check duplicate skills in update request
            long distinctCount = updatedUser.getSkills().stream()
                    .map(s -> s.getSkillName().toLowerCase())
                    .distinct()
                    .count();

            if (distinctCount < updatedUser.getSkills().size()) {
                throw new RuntimeException("Duplicate skills are not allowed");
            }

            for (UserSkill skill : updatedUser.getSkills()) {
                skill.setSkillLevel(calculateLevel(skill.getExperienceYears()));
                skill.setUser(existing);
            }
            existing.setSkills(updatedUser.getSkills());
        }

        return userRepo.save(existing);
    }

    // Delete user
    public void deleteUser(Long id) {
        userRepo.deleteById(id);
    }
}