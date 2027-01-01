package in.mercyhills.admitflow;
import jakarta.validation.constraints.*;
public record EligibilityDecisionRequest(@NotBlank @Pattern(regexp="ELIGIBLE|FAILED|PENDING") String status,@NotBlank String reason){}
