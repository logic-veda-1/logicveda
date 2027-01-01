CREATE TABLE seat_matrix (
 id BIGSERIAL PRIMARY KEY, course VARCHAR(120) NOT NULL, quota VARCHAR(80) NOT NULL,
 academic_year INTEGER NOT NULL, seat_count INTEGER NOT NULL CHECK(seat_count >= 0),
 filled INTEGER NOT NULL DEFAULT 0 CHECK(filled >= 0), UNIQUE(course,quota,academic_year)
);
CREATE TABLE applicants (
 id BIGSERIAL PRIMARY KEY, application_number VARCHAR(80) NOT NULL UNIQUE,
 name VARCHAR(180), course VARCHAR(120), quota VARCHAR(80), pcb_raw VARCHAR(40),
 english_raw VARCHAR(40), dob VARCHAR(40), medical_status VARCHAR(80),
 eligibility_status VARCHAR(30) NOT NULL DEFAULT 'PENDING', eligibility_reason TEXT,
 allotment_status VARCHAR(30), merit_rank INTEGER
);
INSERT INTO seat_matrix(course,quota,academic_year,seat_count) VALUES
 ('B.Sc Nursing','Merit',2027,0),('B.Sc Nursing','Management',2027,0),('B.Sc Nursing','NRI',2027,0),
 ('GNM','Merit',2027,0),('GNM','Management',2027,0),('GNM','NRI',2027,0),
 ('Post Basic B.Sc Nursing','Merit',2027,0),('Post Basic B.Sc Nursing','Management',2027,0),('Post Basic B.Sc Nursing','NRI',2027,0);
