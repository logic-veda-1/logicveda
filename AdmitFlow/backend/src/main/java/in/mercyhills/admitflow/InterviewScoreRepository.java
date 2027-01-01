package in.mercyhills.admitflow;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface InterviewScoreRepository extends JpaRepository<InterviewScore,Long>{ List<InterviewScore> findByApplicantId(Long applicantId); }
