@Service
@RequiredArgsConstructor
public class FraudService {

    private final FraudRuleEngine ruleEngine;
    private final FraudScoreRepository fraudScoreRepository;
    private final MlFraudClient mlFraudClient;

    public FraudScoreResponse score(FraudScoreRequest request) {
        var mlResult = mlFraudClient.scoreViaMl(request);

        int score;
        String riskLevel;
        List<String> reasons;
        String modelVersion;

        if (mlResult.isPresent()) {
            Map<String, Object> ml = mlResult.get();
            score = (Integer) ml.get("score");
            riskLevel = (String) ml.get("riskLevel");
            reasons = (List<String>) ml.get("reasons");
            modelVersion = (String) ml.get("modelVersion");
        } else {
            FraudRuleEngine.RuleResult result = ruleEngine.evaluate(request);
            score = result.score();
            riskLevel = ruleEngine.classify(score);
            reasons = result.reasons();
            modelVersion = "rule-based-v1";
        }

        FraudScore entity = FraudScore.builder()
                .paymentRequestId(request.getPaymentRequestId())
                .userId(request.getUserId())
                .score(score)
                .riskLevel(riskLevel)
                .reasons(String.join("; ", reasons))
                .modelVersion(modelVersion)
                .build();

        FraudScore saved = fraudScoreRepository.save(entity);

        return FraudScoreResponse.builder()
                .id(saved.getId())
                .score(saved.getScore())
                .riskLevel(saved.getRiskLevel())
                .reasons(reasons)
                .modelVersion(saved.getModelVersion())
                .build();
    }
}