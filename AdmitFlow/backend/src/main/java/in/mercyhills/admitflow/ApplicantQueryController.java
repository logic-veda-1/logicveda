package in.mercyhills.admitflow;
import org.springframework.web.bind.annotation.*;import org.springframework.security.access.prepost.PreAuthorize;import java.util.*;
@RestController @RequestMapping("/api/applicants") public class ApplicantQueryController {private final ApplicantRepository applicants;public ApplicantQueryController(ApplicantRepository a){applicants=a;}
 @GetMapping @PreAuthorize("hasAnyRole('ADMIN','OFFICE','PRINCIPAL')") public List<ApplicantSummary> all(){return applicants.findAll().stream().map(ApplicantSummary::from).toList();}}
