package in.mercyhills.admitflow;
import jakarta.validation.constraints.*;
public record MeritListRequest(@NotBlank String course,@NotBlank String quota,@Min(2020) @Max(2100) int academicYear){}
