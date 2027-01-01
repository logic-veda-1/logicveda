package in.mercyhills.admitflow;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="interview_scores", uniqueConstraints=@UniqueConstraint(columnNames={"applicant_id","panel_member"}))
public class InterviewScore {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(name="applicant_id",nullable=false) private Long applicantId;
 @Column(name="panel_member",nullable=false,length=120) private String panelMember;
 @Column(nullable=false) private Double score;
 @Column(nullable=false) private Instant recordedAt=Instant.now();
 public InterviewScore(){} public InterviewScore(Long applicantId,String panelMember,Double score){this.applicantId=applicantId;this.panelMember=panelMember;this.score=score;}
 public Long getId(){return id;} public Long getApplicantId(){return applicantId;} public String getPanelMember(){return panelMember;} public Double getScore(){return score;} public Instant getRecordedAt(){return recordedAt;}
}
