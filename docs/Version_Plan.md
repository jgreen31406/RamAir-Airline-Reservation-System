# Alpha, Beta, and Production Plan

This is a plan for the three required development cycles. It is not evidence that they already happened.

## Alpha
Target features:
- registration and login
- flight search
- flight details
- basic booking
- MySQL persistence

Collect:
- screenshot of search
- screenshot of successful booking
- MySQL booking row
- known limitations

## Beta
Add at least three improvements:
1. seat selection with duplicate-seat protection
2. booking lookup and cancellation
3. administrator role checks/dashboard
4. improved validation/error messages

Collect:
- before/after evidence
- screenshots
- database changes
- actual test results

## Production
Add at least three refinements:
1. transaction-protected booking creation
2. responsive mobile design
3. clearer empty/error states
4. security refinements
5. improved administrator pages

Collect:
- clean setup verification
- final screenshots
- final tests
- remaining limitations

## Git Commands
After each version actually works:

```bash
git add .
git commit -m "Alpha version: search and basic booking"
git tag alpha
```

```bash
git add .
git commit -m "Beta version: seat protection cancellation and admin"
git tag beta
```

```bash
git add .
git commit -m "Production classroom release"
git tag production
```
