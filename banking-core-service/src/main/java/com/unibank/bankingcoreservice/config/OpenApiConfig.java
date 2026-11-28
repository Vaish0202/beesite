package com.unibank.bankingcoreservice.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI bankingCoreOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Banking Core Service API")
                        .description("Account linking, beneficiaries, payments, and closure requests for the Unified Banking Platform")
                        .version("v1"));
    }
}