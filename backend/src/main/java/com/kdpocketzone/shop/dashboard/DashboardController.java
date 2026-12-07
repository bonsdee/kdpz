package com.kdpocketzone.shop.dashboard;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping("/dashboard")
    public DashboardSummary summary(@RequestParam(defaultValue = "7") int days) {
        return service.summary(days);
    }

    /** Used by the admin login screen to check the username and password. */
    @GetMapping("/me")
    public Map<String, String> me(java.security.Principal principal) {
        return Map.of("username", principal.getName());
    }
}
