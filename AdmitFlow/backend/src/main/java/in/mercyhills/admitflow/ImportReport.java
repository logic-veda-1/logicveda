package in.mercyhills.admitflow;
import java.util.List;
public record ImportReport(int totalRows,int imported,int duplicates,int pendingReview,int failed,List<String> issues){}
