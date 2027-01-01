package in.mercyhills.admitflow;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.*;
import org.springframework.web.multipart.MultipartFile;
import org.apache.poi.ss.usermodel.*;
import java.io.*;
import java.util.*;
import java.time.LocalDate;
@RestController @RequestMapping("/api")
public class ModuleController {
 private final SeatRepository seats;
 private final ApplicantRepository applicants;
 public ModuleController(SeatRepository seats, ApplicantRepository applicants){this.seats=seats;this.applicants=applicants;}
 @GetMapping("/health") public Map<String,String> health(){return Map.of("status","UP","module","roles-allotment-data-load");}
 @GetMapping("/seats") @PreAuthorize("hasAnyRole('ADMIN','OFFICE','PRINCIPAL')")
 public List<Seat> getSeats(){return seats.findAll();}
 @PostMapping("/seats") @PreAuthorize("hasAnyRole('ADMIN','OFFICE')")
 public Seat saveSeat(@RequestBody Seat seat){return seats.save(seat);}
 @PostMapping(value="/import",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
 @PreAuthorize("hasAnyRole('ADMIN','OFFICE')")
 public ImportReport importExcel(@RequestParam("file") MultipartFile file) throws IOException {
  if(file.isEmpty() || !file.getOriginalFilename().toLowerCase().endsWith(".xlsx")) throw new IllegalArgumentException("Upload an .xlsx file.");
  int total=0, imported=0, duplicates=0, pending=0, failed=0; List<String> issues=new ArrayList<>();
  try(Workbook wb=WorkbookFactory.create(file.getInputStream())){
   Sheet sheet=wb.getSheetAt(0); DataFormatter fmt=new DataFormatter(); Set<String> seen=new HashSet<>();
   for(int r=1;r<=sheet.getLastRowNum();r++){
    Row row=sheet.getRow(r); if(row==null) continue; total++;
    String appNo=fmt.formatCellValue(row.getCell(0)).trim();
    String name=fmt.formatCellValue(row.getCell(1)).trim();
    String course=normalCourse(fmt.formatCellValue(row.getCell(2)));
    String quota=normalQuota(fmt.formatCellValue(row.getCell(3)));
    String pcb=fmt.formatCellValue(row.getCell(4)).trim();
    String english=fmt.formatCellValue(row.getCell(5)).trim();
    String dob=fmt.formatCellValue(row.getCell(6)).trim();
    String medical=fmt.formatCellValue(row.getCell(7)).trim();
    if(appNo.isBlank()){pending++;issues.add("Row "+(r+1)+": missing application number; manual review.");continue;}
    if(!seen.add(appNo) || applicants.existsByApplicationNumber(appNo)){duplicates++;issues.add("Row "+(r+1)+": duplicate application number "+appNo+"; skipped.");continue;}
    String state="PENDING"; String reason="Needs eligibility verification";
    if(pcb.isBlank() || english.isBlank() || dob.isBlank()){pending++;reason="Missing PCB, English or DOB; pending verification";}
    else if(medical.equalsIgnoreCase("Not fit")){failed++;state="FAILED";reason="Medical status is Not fit";}
    else if(pcb.isBlank()){pending++;} 
    applicants.save(new Applicant(appNo,name,course,quota,pcb,english,dob,medical,state,reason));
    imported++;
   }
  }
  return new ImportReport(total,imported,duplicates,pending,failed,issues);
 }
 private String normalCourse(String s){String v=s.trim().toLowerCase().replace(".","").replace(" ",""); if(v.equals("bscnursing"))return "B.Sc Nursing"; return s.trim();}
 private String normalQuota(String s){String v=s.trim().toLowerCase().replace(".","").replace(" ",""); if(v.equals("mgmt"))return "Management"; if(v.equals("nri"))return "NRI"; if(v.equals("govtmerit"))return "Merit"; return s.trim();}
 @PostMapping("/allotment/run") @PreAuthorize("hasAnyRole('ADMIN','OFFICE','PRINCIPAL')")
 public Map<String,Object> runAllotment(){
  List<Applicant> eligible=applicants.findByEligibilityStatus("ELIGIBLE");
  eligible.sort(Comparator.comparingDouble((Applicant a)->pcbPercent(a.getPcbRaw())).reversed()
   .thenComparing(Comparator.comparingDouble((Applicant a)->englishScore(a.getEnglishRaw())).reversed())
   .thenComparing(a->a.getDob()==null?"9999-12-31":a.getDob()));
  List<Seat> matrix=seats.findAll(); int rank=0, allotted=0;
  for(Applicant a:eligible){rank++; Seat seat=matrix.stream().filter(s->s.getCourse().equalsIgnoreCase(a.getCourse()) && s.getQuota().equalsIgnoreCase(a.getQuota()) && s.getFilled()<s.getSeatCount()).findFirst().orElse(null);
   if(seat!=null){a.setAllotmentStatus("ALLOTTED");seat.setFilled(seat.getFilled()+1);seats.save(seat);allotted++;} else a.setAllotmentStatus("WAITLISTED"); a.setMeritRank(rank); applicants.save(a);}
  return Map.of("eligibleApplicants",eligible.size(),"allotted",allotted,"waitlisted",eligible.size()-allotted,"note","Only records explicitly marked ELIGIBLE are considered. Review pending/failed records before production allotment.");
 }
 private double pcbPercent(String raw){try{double x=Double.parseDouble(raw);return x<=100?x:x/3.0;}catch(Exception e){return 0;}}
 private double englishScore(String raw){if(raw.equalsIgnoreCase("Pass"))return 35;try{return Double.parseDouble(raw);}catch(Exception e){return 0;}}
}
