# Expected ranking (written by the project owner)

Resumes are in ../resumes: 1 Aarav, 2 Riya, 3 Neha, 4 Karan (two columns), 5 Aditya.

## JD1 (jd1.md)
| Rank | Resume | Expected fit | Reason |
|---|---|---|---|
| 1 | Aarav (Resume1) | 90-95% | Direct Java + Spring Boot experience |
| 2 | Aditya (Resume5) | 82-90% | Strong semantic skill match |
| 3 | Karan (Resume4) | 65-75% | Excellent skills, but exceeds experience range |
| 4 | Riya (Resume2) | 45-55% | Python backend experience, limited Java |
| 5 | Neha (Resume3) | 15-25% | Data analytics profile, not backend development |

## JD2 (jd2.md)
| Rank | Resume | Expected fit | Reason |
|---|---|---|---|
| 1 | Karan (Resume4) | 90-95% | 2.5 years of directly relevant backend experience |
| 2 | Neha (Resume3) | 40-50% | Meets experience requirement, lacks backend development skills |
| 3 | Aarav (Resume1) | 35-45% | Relevant Java skills, insufficient experience |
| 4 | Aditya (Resume5) | 30-40% | Relevant backend skills, insufficient experience |
| 5 | Riya (Resume2) | 25-35% | Some backend experience, insufficient experience, weaker stack match |

## Notes for the scorer (added by Claude, not part of the owner's ranking)
- Do not tune the code to these names or files.
- JD1 ranks Karan below Aditya for exceeding the range. "0-1 = no experience requirement" would miss this. Ask the owner how to treat over-experience.
- JD2: under skills 60 / experience 25 / nice-to-have 15, short experience may not push scores as low as expected. Compare before changing weights.
- Aditya words skills differently (Spring Framework, RESTful web services, Object-oriented programming), so aliases matter. Spring Framework is not the same as Spring Boot.
- Karan's two-column PDF may extract out of order. Check the extracted text and years found.
- "Present" depends on today's date, so fix the date in tests.
