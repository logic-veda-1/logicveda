package in.mercyhills.admitflow;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
@Configuration @EnableMethodSecurity
public class SecurityConfig {
 @Bean PasswordEncoder passwordEncoder(){ return new BCryptPasswordEncoder(); }
 @Bean UserDetailsService users(PasswordEncoder encoder){
   return new InMemoryUserDetailsManager(
    User.withUsername("admin").password(encoder.encode("Admin@123")).roles("ADMIN").build(),
    User.withUsername("office").password(encoder.encode("Office@123")).roles("OFFICE").build(),
    User.withUsername("principal").password(encoder.encode("Principal@123")).roles("PRINCIPAL").build(),
    User.withUsername("medical").password(encoder.encode("Medical@123")).roles("MEDICAL_OFFICER").build());
 }
 @Bean SecurityFilterChain filter(HttpSecurity http) throws Exception {
  return http.csrf(csrf->csrf.disable()).authorizeHttpRequests(a->a
    .requestMatchers("/api/health").permitAll().anyRequest().authenticated())
    .httpBasic(Customizer.withDefaults()).build();
 }
}
