package in.mercyhills.admitflow;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.time.format.*;
import java.util.*;

@Service
public class MeritListService {
 private final ApplicantRepository applicants; private final SeatRepository seats; private final InterviewScoreRepository scores; private final MeritListRepository lists; private final MeritListEntryRepository entries;
 public MeritListService(ApplicantRepository a,SeatRepository s,InterviewScoreRepository i,MeritListRepository l,MeritListEntryRepository e){applicants=a;seats=s;scores=i;lists=l;entries=e;}
 private record Candidate(Applicant applicant,double pcb,double english,double interview,double merit,LocalDate dob){}
 @Transactional public MeritList generate(String course,String quota,int year,String actor){
  if(!Set.of("Management","NRI").contains(quota)) throw new IllegalArgumentException("College merit lists are only generated for Management and NRI quotas. State Merit quota is allotted by the state.");
  if(course==null||course.isBlank()||year<2020||year>2100) throw new IllegalArgumentException("Valid course and academic year are required.");
  List<Seat> matching=seats.findAll().stream().filter(s->s.getCourse().equalsIgnoreCase(course)&&s.getQuota().equalsIgnoreCase(quota)&&Objects.equals(s.getAcademicYear(),year)).toList();
  if(matching.isEmpty()) throw new IllegalArgumentException("Configure the course/quota seat matrix for this academic year before generating the list.");
  int capacity=matching.stream().mapToInt(s->Math.max(0,s.getSeatCount()-s.getFilled())).sum();
  List<Candidate> candidates=new ArrayList<>();
  for(Applicant a:applicants.findByEligibilityStatus("ELIGIBLE")){
   if(!course.equalsIgnoreCase(a.getCourse())||!quota.equalsIgnoreCase(a.getQuota())) continue;
   double pcb=parsePcb(a.getPcbRaw()); double english=parseEnglish(a.getEnglishRaw()); LocalDate dob=parseDob(a.getDob());
   if(pcb<0||english<0||dob==null) continue;
   List<InterviewScore> panel=scores.findByApplicantId(a.getId()); if(panel.isEmpty()) continue;
   double avg=panel.stream().mapToDouble(InterviewScore::getScore).average().orElse(0);
   double merit=calculateMerit(pcb,avg); candidates.add(new Candidate(a,pcb,english,avg,merit,dob));
  }
  candidates.sort(Comparator.comparingDouble(Candidate::merit).reversed().thenComparing(Comparator.comparingDouble(Candidate::pcb).reversed()).thenComparing(Comparator.comparingDouble(Candidate::english).reversed()).thenComparing(Candidate::dob).thenComparing(c->c.applicant().getApplicationNumber()));
  MeritList list=lists.save(new MeritList(course,quota,year,actor)); int rank=0;
  for(Candidate c:candidates){rank++;String status=rank<=capacity?"PROPOSED_ALLOTMENT":"WAITLISTED";entries.save(new MeritListEntry(list.getId(),c.applicant().getApplicationNumber(),c.applicant().getName(),rank,c.pcb(),c.english(),c.interview(),round2(c.merit()),status));}
  return list;
 }
 @Transactional(readOnly=true) public List<Map<String,Object>> listSummaries(){return lists.findAllByOrderByCreatedAtDesc().stream().map(l->Map.<String,Object>of("id",l.getId(),"course",l.getCourse(),"quota",l.getQuota(),"academicYear",l.getAcademicYear(),"status",l.getStatus(),"createdBy",l.getCreatedBy(),"createdAt",l.getCreatedAt())).toList();}
 @Transactional(readOnly=true) public Map<String,Object> getList(Long id){MeritList l=lists.findById(id).orElseThrow(()->new NoSuchElementException("Merit list not found"));if(!"APPROVED".equals(l.getStatus())) throw new IllegalStateException("This merit list is a draft. It is hidden from publication until the Principal approves it.");return payload(l,id);}
 @Transactional(readOnly=true) public Map<String,Object> reviewDraft(Long id){MeritList l=lists.findById(id).orElseThrow(()->new NoSuchElementException("Merit list not found"));if(!"DRAFT".equals(l.getStatus())) throw new IllegalStateException("This list is no longer a draft.");return payload(l,id);}
 private Map<String,Object> payload(MeritList l,Long id){return Map.of("meritList",l,"entries",entries.findByMeritListIdOrderByRankAsc(id));}
 @Transactional public MeritList approve(Long id,String actor){MeritList l=lists.findById(id).orElseThrow(()->new NoSuchElementException("Merit list not found"));if(!"DRAFT".equals(l.getStatus()))throw new IllegalStateException("Only a draft merit list can be approved.");List<MeritListEntry> rows=entries.findByMeritListIdOrderByRankAsc(id);if(rows.isEmpty())throw new IllegalStateException("Cannot approve an empty merit list.");List<Seat> matrix=seats.findAll().stream().filter(s->s.getCourse().equalsIgnoreCase(l.getCourse())&&s.getQuota().equalsIgnoreCase(l.getQuota())&&Objects.equals(s.getAcademicYear(),l.getAcademicYear())).toList();int proposed=(int)rows.stream().filter(e->"PROPOSED_ALLOTMENT".equals(e.getAllotmentStatus())).count();int available=matrix.stream().mapToInt(s->Math.max(0,s.getSeatCount()-s.getFilled())).sum();if(proposed>available)throw new IllegalStateException("Seat availability changed after draft generation. Generate a new list before approval.");int remaining=proposed;for(Seat seat:matrix){int take=Math.min(remaining,Math.max(0,seat.getSeatCount()-seat.getFilled()));seat.setFilled(seat.getFilled()+take);seats.save(seat);remaining-=take;}for(MeritListEntry e:rows){Applicant a=applicants.findByApplicationNumber(e.getApplicationNumber());if(a!=null){a.setAllotmentStatus(e.getAllotmentStatus().equals("PROPOSED_ALLOTMENT")?"ALLOTTED":"WAITLISTED");a.setMeritRank(e.getRank());applicants.save(a);}}l.approve(actor);return lists.save(l);}
 public static double calculateMerit(double pcbPercent,double interviewAverage){return roundStatic(pcbPercent*0.70+interviewAverage*0.30);}
 private static double roundStatic(double value){return Math.round(value*100.0)/100.0;}
 public static double parsePcb(String raw){try{double v=Double.parseDouble(raw.trim());if(v<0||v>300)return -1;return v>100?v/3.0:v;}catch(Exception e){return -1;}}
 public static double parseEnglish(String raw){if(raw==null)return -1;if(raw.trim().equalsIgnoreCase("Pass"))return 35;try{double v=Double.parseDouble(raw.trim());return v>=0&&v<=100?v:-1;}catch(Exception e){return -1;}}
 public static LocalDate parseDob(String raw){if(raw==null)return null;String s=raw.trim();for(DateTimeFormatter f:List.of(DateTimeFormatter.ISO_LOCAL_DATE,DateTimeFormatter.ofPattern("d-MMM-yyyy",Locale.ENGLISH),DateTimeFormatter.ofPattern("dd/MM/yyyy"),DateTimeFormatter.ofPattern("d/M/yyyy")))try{return LocalDate.parse(s,f);}catch(DateTimeParseException ignored){}return null;}
 private double round2(double v){return Math.round(v*100.0)/100.0;}
}
