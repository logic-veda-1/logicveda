package in.mercyhills.admitflow;
import org.junit.jupiter.api.Test;import java.time.LocalDate;import static org.junit.jupiter.api.Assertions.*;
class MeritRuleTest {
 @Test void pcbOutOf300IsConvertedToPercentage(){assertEquals(80.0,MeritListService.parsePcb("240"),0.0001);}
 @Test void pcbPercentageIsNotDividedAgain(){assertEquals(82.5,MeritListService.parsePcb("82.5"),0.0001);}
 @Test void englishPassUsesConfirmedTieBreakValue(){assertEquals(35.0,MeritListService.parseEnglish("Pass"),0.0001);}
 @Test void meritFormulaUsesSeventyThirtyWeights(){assertEquals(84.4,MeritListService.calculateMerit(82.0,90.0),0.0001);}
 @Test void parsesDobForOlderApplicantTieBreak(){assertEquals(LocalDate.of(2005,4,12),MeritListService.parseDob("12-Apr-2005"));}
 @Test void stateMeritIsNotACollegeMeritQuota(){assertThrows(IllegalArgumentException.class,()->new MeritListService(null,null,null,null,null).generate("B.Sc Nursing","Merit",2027,"office"));}
}
