package com.kdpocketzone.shop;

import com.kdpocketzone.shop.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class KdPocketZoneApplication {
    public static void main(String[] args) {
        SpringApplication.run(KdPocketZoneApplication.class, args);
    }
}
