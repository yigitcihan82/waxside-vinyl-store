package com.waxside.service;

import com.waxside.dto.*;
import com.waxside.entity.Role;
import com.waxside.entity.User;
import com.waxside.exception.EmailAlreadyUsedException;
import com.waxside.exception.ResourceNotFoundException;
import com.waxside.repository.UserRepository;
import com.waxside.security.JwtService;
import com.waxside.security.TokenBlacklistService;
import com.waxside.security.UserPrincipal;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final TokenBlacklistService blacklist;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager, JwtService jwtService,
                       TokenBlacklistService blacklist) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.blacklist = blacklist;
    }

    /** New accounts are always USER; admins are only created by the seeder / DB. */
    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new EmailAlreadyUsedException(email);
        }
        User user = new User(req.fullName().trim(), email, passwordEncoder.encode(req.password()), Role.USER);
        userRepository.save(user);
        return issueToken(new UserPrincipal(user), user);
    }

    public AuthResponse login(LoginRequest req) {
        // Throws BadCredentialsException (-> 401 by GlobalExceptionHandler) on a wrong password.
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email().trim().toLowerCase(), req.password()));
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", principal.getId()));
        return issueToken(principal, user);
    }

    public void logout(String bearerHeader) {
        if (bearerHeader == null || !bearerHeader.startsWith("Bearer ")) return;
        try {
            Claims claims = jwtService.parse(bearerHeader.substring(7));
            blacklist.revoke(claims.getId(), claims.getExpiration().getTime());
        } catch (JwtException | IllegalArgumentException ignored) {
            // already invalid: nothing to revoke
        }
    }

    public UserResponse me(Long userId) {
        return userRepository.findById(userId).map(DtoMapper::toUser)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
    }

    private AuthResponse issueToken(UserPrincipal principal, User user) {
        String token = jwtService.generateToken(principal);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), DtoMapper.toUser(user));
    }
}
