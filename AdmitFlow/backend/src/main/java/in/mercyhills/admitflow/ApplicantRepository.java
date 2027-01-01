package in.mercyhills.admitflow;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface ApplicantRepository extends JpaRepository<Applicant,Long>{
 boolean existsByApplicationNumber(String applicationNumber);
 List<Applicant> findByEligibilityStatus(String eligibilityStatus);
 Applicant findByApplicationNumber(String applicationNumber);
}
