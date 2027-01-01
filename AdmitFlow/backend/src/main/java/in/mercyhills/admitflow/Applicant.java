package in.mercyhills.admitflow;
import jakarta.persistence.*;
@Entity @Table(name="applicants")
public class Applicant {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(name="application_number",unique=true,nullable=false) private String applicationNumber;
 private String name,course,quota,pcbRaw,englishRaw,dob,medicalStatus,eligibilityStatus,eligibilityReason,allotmentStatus;
 private Integer meritRank;
 public Applicant(){}
 public Applicant(String n,String name,String course,String quota,String pcb,String eng,String dob,String med,String status,String reason){
  this.applicationNumber=n;this.name=name;this.course=course;this.quota=quota;this.pcbRaw=pcb;this.englishRaw=eng;this.dob=dob;this.medicalStatus=med;this.eligibilityStatus=status;this.eligibilityReason=reason;
 }
 public Long getId(){return id;} public String getApplicationNumber(){return applicationNumber;} public String getName(){return name;} public String getCourse(){return course;} public String getQuota(){return quota;}
 public String getPcbRaw(){return pcbRaw;} public String getEnglishRaw(){return englishRaw;} public String getDob(){return dob;} public String getMedicalStatus(){return medicalStatus;}
 public String getEligibilityStatus(){return eligibilityStatus;} public String getEligibilityReason(){return eligibilityReason;} public String getAllotmentStatus(){return allotmentStatus;}
 public void setAllotmentStatus(String v){allotmentStatus=v;} public void setMeritRank(Integer v){meritRank=v;} public void setEligibilityStatus(String v){eligibilityStatus=v;} public void setEligibilityReason(String v){eligibilityReason=v;}
}
