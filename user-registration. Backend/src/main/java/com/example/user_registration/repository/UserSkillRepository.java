package com.example.user_registration.repository;

import com.example.user_registration.entity.UserSkill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UserSkillRepository extends JpaRepository<UserSkill, Long> {

    List<UserSkill> findByUserId(Long userId);

    List<UserSkill> findBySkillNameIgnoreCase(String skillName);

    boolean existsByUserIdAndSkillNameIgnoreCase(Long userId, String skillName);
}