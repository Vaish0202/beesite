package com.unibank.fraud.client;

import com.unibank.fraud.dto.FraudScoreRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Map;
import java.util.Optional;

@Component
public class MlFraudClient {

    private static final Logger log = LoggerFactory.getLogger(MlFraudClient.class);

    private final RestClient restClient;
    private final String baseUrl;

    public MlFraudClient(RestClient.Builder builder, @Value("${ml-service.base-url}") String baseUrl) {
        this.restClient = builder.build();
        this.baseUrl = baseUrl;
    }

    // Returns empty if the ML service is unreachable — caller falls back to
    // the rule engine. ML scoring is an enhancement, never a hard dependency.
    @SuppressWarnings("unchecked")
    public Optional<Map<String, Object>> scoreViaMl(FraudScoreRequest request) {
        try {
            Map<String, Object> response = restClient.post()
                    .uri(baseUrl + "/score")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(Map.class);
            return Optional.ofNullable(response);
        } catch (Exception e) {
            log.warn("ML fraud service unavailable, falling back to rule-based scoring: {}", e.getMessage());
            return Optional.empty();
        }
    }
}