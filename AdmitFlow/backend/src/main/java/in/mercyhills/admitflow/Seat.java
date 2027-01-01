package in.mercyhills.admitflow;
import jakarta.persistence.*;
@Entity @Table(name="seat_matrix", uniqueConstraints=@UniqueConstraint(columnNames={"course","quota","academic_year"}))
public class Seat {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 private String course; private String quota; private Integer academicYear; private Integer seatCount; private Integer filled=0;
 public Seat(){} public Long getId(){return id;} public String getCourse(){return course;} public void setCourse(String v){course=v;}
 public String getQuota(){return quota;} public void setQuota(String v){quota=v;} public Integer getAcademicYear(){return academicYear;} public void setAcademicYear(Integer v){academicYear=v;}
 public Integer getSeatCount(){return seatCount;} public void setSeatCount(Integer v){seatCount=v;} public Integer getFilled(){return filled==null?0:filled;} public void setFilled(Integer v){filled=v;}
}
