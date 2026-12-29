package com.example.funlb.security;

import com.example.funlb.entity.User;
import com.example.funlb.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

/** Who is making this request, taken from their login token and never from the request itself. */
@Component
public class CurrentUser {

    private final UserRepository userRepository;

    public CurrentUser(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public boolean isLoggedIn() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken);
    }

    public User get() {
        User user = isLoggedIn()
                ? userRepository.findByEmail(SecurityContextHolder.getContext().getAuthentication().getName())
                : null;
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Log in first");
        }
        return user;
    }

    public UUID id() {
        return get().getId();
    }

    public boolean is(UUID userId) {
        return id().equals(userId);
    }

    public void mustBe(UUID userId) {
        if (!is(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This isn't yours");
        }
    }
}
