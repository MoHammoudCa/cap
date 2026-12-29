package com.example.funlb.controller;

import com.example.funlb.dto.UserDTO;
import com.example.funlb.entity.User;
import com.example.funlb.repository.UserRepository;
import com.example.funlb.security.CurrentUser;
import com.example.funlb.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private CurrentUser currentUser;

    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable UUID id) {
        UserDTO user = userService.getUserById(id);
        if (user != null) {
            if (!currentUser.isLoggedIn()) user.setEmail(null);
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(
            @PathVariable UUID id,
            @RequestBody User userDetails) {
        currentUser.mustBe(id);
        User user = currentUser.get();
        // the login token is tied to the email and nobody picks their own role, so neither is changed here
        if (userDetails.getName() != null && !userDetails.getName().isBlank()) {
            user.setName(userDetails.getName());
        }
        user.setProfilePicture(userDetails.getProfilePicture());
        userRepository.save(user);
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable UUID id) {
        currentUser.mustBe(id);
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}