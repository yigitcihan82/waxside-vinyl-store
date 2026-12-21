package com.waxside;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class WaxSideApplication {

    public static void main(String[] args) {
        SpringApplication.run(WaxSideApplication.class, args);
    }
}
