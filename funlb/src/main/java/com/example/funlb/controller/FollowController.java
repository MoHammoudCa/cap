package com.example.funlb.controller;

import com.example.funlb.dto.FollowRequest;
import com.example.funlb.entity.Follow;
import com.example.funlb.service.FollowService;
import com.example.funlb.security.CurrentUser;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/follows")
public class FollowController {

    @Autowired
    private FollowService followService;

    @Autowired
    private CurrentUser currentUser;

    @PostMapping
    public Follow createFollow(@RequestBody FollowRequest request) {
        currentUser.mustBe(request.getFollowerId());
        return followService.createFollow(request.getFollowerId(), request.getFollowedId());
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteFollow(
            @RequestParam UUID followerId,
            @RequestParam UUID followedId) {
        // you can unfollow someone, or remove a follower of yours
        if (!currentUser.is(followedId)) currentUser.mustBe(followerId);
        followService.deleteFollow(followerId, followedId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Boolean>> checkFollowStatus(
            @RequestParam UUID followerId,
            @RequestParam UUID followedId) {
        currentUser.mustBe(followerId);
        boolean isFollowing = followService.isFollowing(followerId, followedId);
        return ResponseEntity.ok(Collections.singletonMap("isFollowing", isFollowing));
    }

    @GetMapping("/count/{userId}")
    public ResponseEntity<Map<String, Long>> getFollowersCount(@PathVariable UUID userId) {
        long count = followService.getFollowersCount(userId);
        return ResponseEntity.ok(Collections.singletonMap("count", count));
    }

    @GetMapping("/following-count/{userId}")
    public ResponseEntity<Map<String, Long>> getFollowingCount(@PathVariable UUID userId) {
        long count = followService.getFollowingCount(userId);
        return ResponseEntity.ok(Collections.singletonMap("count", count));
    }

    @GetMapping("/followers/{userId}")
    public ResponseEntity<List<UUID>> getFollowersIds(@PathVariable UUID userId) {
        List<UUID> followersIds = followService.getFollowersIds(userId);
        return ResponseEntity.ok(followersIds);
    }

    @GetMapping("/following/{userId}")
    public ResponseEntity<List<UUID>> getFollowingIds(@PathVariable UUID userId) {
        List<UUID> followingIds = followService.getFollowingIds(userId);
        return ResponseEntity.ok(followingIds);
    }
}