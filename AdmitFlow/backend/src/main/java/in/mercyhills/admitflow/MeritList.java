package in.mercyhills.admitflow;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="merit_lists")
public class MeritList {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private String course; @Column(nullable=false) private String quota; @Column(name="academic_year",nullable=false) private Integer academicYear;
 @Column(nullable=false) private String status="DRAFT"; @Column(name="created_by",nullable=false) private String createdBy; @Column(name="created_at",nullable=false) private Instant createdAt=Instant.now(); @Column(name="approved_by") private String approvedBy; @Column(name="approved_at") private Instant approvedAt;
 public MeritList(){} public MeritList(String c,String q,Integer y,String by){course=c;quota=q;academicYear=y;createdBy=by;}
 public Long getId(){return id;} public String getCourse(){return course;} public String getQuota(){return quota;} public Integer getAcademicYear(){return academicYear;} public String getStatus(){return status;} public String getCreatedBy(){return createdBy;} public Instant getCreatedAt(){return createdAt;} public String getApprovedBy(){return approvedBy;} public Instant getApprovedAt(){return approvedAt;} public void approve(String by){status="APPROVED";approvedBy=by;approvedAt=Instant.now();}
}
