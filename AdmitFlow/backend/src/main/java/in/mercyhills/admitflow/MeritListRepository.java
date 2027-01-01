package in.mercyhills.admitflow;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface MeritListRepository extends JpaRepository<MeritList,Long>{ List<MeritList> findAllByOrderByCreatedAtDesc(); }
