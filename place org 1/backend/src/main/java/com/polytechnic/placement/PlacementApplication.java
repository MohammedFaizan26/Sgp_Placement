package com.polytechnic.placement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@org.springframework.scheduling.annotation.EnableAsync
public class PlacementApplication {
	public static void main(String[] args) {
		SpringApplication.run(PlacementApplication.class, args);
	}
}
