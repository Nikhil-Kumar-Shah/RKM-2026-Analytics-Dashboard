# Security Practices for Sensitive Datasets

This project ingests participant information (emails, phone numbers, etc.) from
Google Forms CSV exports. To comply with enterprise‑level security requirements
and avoid further data breaches, the following controls have been implemented
and should be followed by all team members.

## Key Measures

1. **Phone numbers removed**
   - All phone/contact columns are stripped during ingestion and are not
     returned by the API or stored in any frontend state.
   - The `WinnerRecord.contact` field has been removed.
   - Static CSV constants in `lib/data.ts` no longer contain any phone data.

2. **Email addresses eliminated**
   - Sensitive email columns are completely dropped from sanitized CSVs.
   - A new `Domain` column is derived during sanitisation and is the only
     trace of the original address; the local part is discarded entirely.
   - No hashing or other transformations of email addresses occur in the code
     base – no personal identifiers are stored, logged, or computed.
   - Downstream metrics operate on non‑identifying attributes such as city, sport, gender,
     and aggregate attendance counts directly from the per‑city files. No join by domain
     or any other quasi‑identifier is performed.

3. **Sanitisation script**
   - A new utility `scripts/sanitize-dataset.ts` automatically:
     - Removes any column whose header contains `contact`, `mobile`, or `phone`.
     - Drops any email columns and records only the domain portion.
     - Writes out `*-sanitized.csv` copies of all files in `dataset/`.
   - `app/api/data/route.ts` prefers these `*-sanitized.csv` files when present.
   - After sanitisation the registration and attendance datasets are analysed
     independently; no attempt is made to reconcile rows across the two sources, as
     doing so could reintroduce identifying information.


4. **Frontend adjustments**
   - UI no longer displays or references phone numbers or email addresses.
   - Metrics such as "Missing Phone" and "Duplicate Emails" have been removed from the methodology page.
   - Winner and city detail pages now key off names instead of any identifier.

5. **Dataset handling**
   - The original CSV exports are highly sensitive and should be stored outside
     of the public repository (e.g. secured S3 bucket or internal drive).
   - Only sanitized versions should be committed under `dataset/` or used in
     development or production builds.  The `.gitignore` has been updated to
     ignore all `dataset/*.csv` files except `*-sanitized.csv`.
   - If the raw files have already been added to git, remove them from the
     index and history with commands such as:
     ```bash
     git rm --cached dataset/*.csv
     git commit -m "drop raw exports"
     # optional: use filter-branch/bfg to scrub history
     ```
   - Running `npm run sanitize` (see `package.json` script) before deployment
     ensures the latest data is anonymised.  Sanitisation now strips emails entirely
     and only preserves the domain portion.

## Recommended Workflow

1. Place raw form exports in `dataset/`.
2. Run `npm run sanitize` to generate sanitized copies.
3. Verify that `*-sanitized.csv` files exist and contain only domain values (no emails).
4. Remove or archive the raw CSV files from version control.
5. Deploy the application; the API will automatically read the sanitized
   files.

## Additional Enterprise Guidelines

- Store datasets in an encrypted storage location with strict access controls.
- Log access and sanitisation operations; avoid logging any raw email/phone data.
- Perform regular audits of repository for accidental sensitive data commits.
- Consider rotating hash salts or using HMAC if you need to re-identify users
  under legal obligations.

Following these procedures helps ensure participant privacy and mitigates the
risk of further data leaks.
