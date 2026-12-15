package com.campusconnect.config;

import com.campusconnect.service.CustomUserDetailsService;
import com.campusconnect.service.JwtService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    private final CustomUserDetailsService customUserDetailsService;
    private final JwtService jwtService;

    public SecurityConfig(
            CustomUserDetailsService customUserDetailsService,
            JwtService jwtService) {

        this.customUserDetailsService = customUserDetailsService;
        this.jwtService = jwtService;
    }

    // =========================================================
    // PASSWORD ENCODER
    // =========================================================

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // =========================================================
    // AUTHENTICATION PROVIDER
    // =========================================================

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(customUserDetailsService);

        provider.setPasswordEncoder(passwordEncoder());

        return provider;
    }

    // =========================================================
    // AUTHENTICATION MANAGER
    // =========================================================

    @Bean
    public AuthenticationManager authenticationManager() {
        return new ProviderManager(authenticationProvider());
    }

    // =========================================================
    // JWT FILTER
    // =========================================================

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter() {

        return new JwtAuthenticationFilter(
                jwtService,
                customUserDetailsService
        );
    }

    // =========================================================
    // CORS CONFIGURATION
    // =========================================================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of("http://localhost:5173")
        );

        configuration.setAllowedMethods(
                List.of(
                        "GET",
                        "POST",
                        "PUT",
                        "DELETE",
                        "PATCH",
                        "OPTIONS"
                )
        );

        configuration.setAllowedHeaders(
                List.of("*")
        );

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/**",
                configuration
        );

        return source;
    }

    // =========================================================
    // SECURITY FILTER CHAIN
    // =========================================================

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                // CSRF disabled because JWT + REST API
                .csrf(csrf -> csrf.disable())

                // CORS enabled for frontend
                .cors(cors ->
                        cors.configurationSource(
                                corsConfigurationSource()
                        )
                )

                // Stateless JWT authentication
                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                // Our authentication provider
                .authenticationProvider(
                        authenticationProvider()
                )

                .authorizeHttpRequests(auth -> auth

                        // =================================================
                        // PUBLIC APIs
                        // =================================================

                        .requestMatchers(
                                "/api/auth/login",
                                "/api/students/register",
                                "/api/colleges/register",
                                "/api/recruiters/register"
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/courses",
                                "/api/courses/**",
                                "/api/jobs",
                                "/api/jobs/**",
                                "/api/colleges",
                                "/api/colleges/**",
                                "/api/recruiters",
                                "/api/recruiters/search",
                                "/api/recruiters/*"
                        ).permitAll()


                        // =================================================
                        // AI ASSISTANT
                        // =================================================

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/ai/chat"
                        ).authenticated()


                        // =================================================
                        // RAG KNOWLEDGE MANAGEMENT
                        // =================================================

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/ai/rag/knowledge",
                                "/api/ai/rag/upload"
                        ).hasAnyRole(
                                "COLLEGE",
                                "RECRUITER",
                                "ADMIN"
                        )

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/ai/rag/documents"
                        ).hasAnyRole(
                                "COLLEGE",
                                "RECRUITER",
                                "ADMIN"
                        )

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/ai/rag/documents/**"
                        ).hasAnyRole(
                                "COLLEGE",
                                "RECRUITER",
                                "ADMIN"
                        )

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/ai/rag/documents/**"
                        ).hasAnyRole(
                                "COLLEGE",
                                "RECRUITER",
                                "ADMIN"
                        )

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/ai/rag/load-demo-data"
                        ).hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/ai/rag/search"
                        ).authenticated()


                        // =================================================
                        // STUDENT APIs
                        // =================================================

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/job-applications",
                                "/api/admission-applications"
                        ).hasRole("STUDENT")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/job-applications/**"
                        ).hasAnyRole(
                                "STUDENT",
                                "RECRUITER",
                                "ADMIN"
                        )

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/admission-applications/**"
                        ).hasAnyRole(
                                "STUDENT",
                                "COLLEGE",
                                "ADMIN"
                        )
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/students/profile"
                        ).hasRole("STUDENT")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/students/profile"
                        ).hasRole("STUDENT")


                        // =================================================
                        // COLLEGE APIs
                        // =================================================

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/courses"
                        ).hasRole("COLLEGE")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/admission-applications/*/status"
                        ).hasRole("COLLEGE")


                        // =================================================
                        // RECRUITER APIs
                        // =================================================

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/jobs"
                        ).hasRole("RECRUITER")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/job-applications/*/status"
                        ).hasRole("RECRUITER")


                        // =================================================
                        // ADMIN APIs
                        // =================================================

                        // User management
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/users",
                                "/api/users/**"
                        ).hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/users",
                                "/api/users/**"
                        ).hasRole("ADMIN")


                        // =================================================
                        // EVERYTHING ELSE
                        // =================================================

                        .anyRequest().authenticated()
                )

                // JWT filter before Spring's username/password filter
                .addFilterBefore(
                        jwtAuthenticationFilter(),
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}