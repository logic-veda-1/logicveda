package in.mercyhills.admitflow;
import jakarta.validation.constraints.*;
public record InterviewScoreRequest(@NotBlank String panelMember,@NotNull @DecimalMin("0.0") @DecimalMax("100.0") Double score){}
