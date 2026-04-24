package com.example.user_registration.controller;

import com.example.user_registration.entity.User;
import com.example.user_registration.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    private static final String UPLOAD_DIR = System.getProperty("user.dir") + "/uploads/";

    @PostMapping("/upload-image")
    public ResponseEntity<?> uploadImage(@RequestParam("image") MultipartFile image) {
        try {
            File uploadFolder = new File(UPLOAD_DIR);
            if (!uploadFolder.exists()) {
                uploadFolder.mkdirs();
            }
            String imageName = System.currentTimeMillis() + "_" + image.getOriginalFilename();
            File dest = new File(UPLOAD_DIR + imageName);
            image.transferTo(dest.getAbsoluteFile());
            return ResponseEntity.ok(imageName);
        } catch (IOException e) {
            e.printStackTrace(); // this will print exact error in STS console
            return ResponseEntity.badRequest().body("Image upload failed: " + e.getMessage());
        }
    
    }

    // Step 2 - Register user with raw JSON
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        try {
            User saved = userService.saveUser(user);
            return ResponseEntity.ok(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Get all users
    @GetMapping("/all")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    // Search users by name or email
    @GetMapping("/search")
    public ResponseEntity<List<User>> search(@RequestParam String keyword) {
        return ResponseEntity.ok(userService.searchUsers(keyword));
    }

    // Filter by gender
    @GetMapping("/filter/gender")
    public ResponseEntity<List<User>> filterByGender(@RequestParam String gender) {
        return ResponseEntity.ok(userService.filterByGender(gender));
    }

    // Filter by skill
    @GetMapping("/filter/skill")
    public ResponseEntity<List<User>> filterBySkill(@RequestParam String skill) {
        return ResponseEntity.ok(userService.filterBySkill(skill));
    }

    // Get expert users
    @GetMapping("/experts")
    public ResponseEntity<List<User>> getExperts() {
        return ResponseEntity.ok(userService.getExpertUsers());
    }

    // Get single user
    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(userService.getUserById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Update user
    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody User user) {
        try {
            return ResponseEntity.ok(userService.updateUser(id, user));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Delete user
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            userService.deleteUser(id);
            return ResponseEntity.ok("User deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}