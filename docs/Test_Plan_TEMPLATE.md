# Test Plan Template

Do not mark a test Pass until you actually run it.

| ID | Requirement | Steps | Expected Result | Actual Result | Pass/Fail | Evidence | Defect / Retest |
|---|---|---|---|---|---|---|---|
| T01 | Valid registration | Register with new email and valid password | Account created | | | | |
| T02 | Duplicate registration | Reuse existing email | Request rejected | | | | |
| T03 | Valid login | Login with correct credentials | Login succeeds | | | | |
| T04 | Invalid login | Login with wrong password | Login rejected | | | | |
| T05 | Flight search | Search seeded route/date | Matching flights display | | | | |
| T06 | No-result search | Search empty route/date | Empty state displays | | | | |
| T07 | Booking | Book available seat | Reference and fare created | | | | |
| T08 | Persistence | Restart and retrieve booking | Booking remains | | | | |
| T09 | Duplicate seat | Try same seat twice | Second allocation rejected | | | | |
| T10 | Cancellation | Cancel booking | Status changes and seat releases | | | | |
| T11 | Admin authorization | Customer requests admin route | Access rejected | | | | |
| T12 | Admin workflow | Admin adds/reviews records | Changes save | | | | |
| T13 | Mobile layout | Use narrow screen | Controls remain usable | | | | |

## Three Real User Sessions
Each user should:
1. search for a flight
2. make a reservation
3. retrieve the confirmation
4. cancel the booking

At least one user should also review the administrator workflow.

Record:
- participant code
- date/version
- device/browser
- task completion
- difficulties/errors
- time if measured
- ease of use 1–5
- clarity 1–5
- reliability 1–5
- satisfaction 1–5
- actual comments
- changes made
- retest result
