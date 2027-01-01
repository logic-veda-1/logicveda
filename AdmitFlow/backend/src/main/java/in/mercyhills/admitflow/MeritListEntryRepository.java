package in.mercyhills.admitflow;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface MeritListEntryRepository extends JpaRepository<MeritListEntry,Long>{ List<MeritListEntry> findByMeritListIdOrderByRankAsc(Long meritListId); }
