-- Run after draining all tracker writers from before the ownership repair.
BEGIN;

WITH invalid AS (
  SELECT a.id
  FROM applications AS a
  LEFT JOIN tailored_resumes AS r ON r.id = a.tailored_resume_id
  WHERE a.tailored_resume_id IS NOT NULL
    AND (r.id IS NULL OR r.user_id <> a.user_id OR r.job_posting_id <> a.job_posting_id)
),
repaired AS (
  UPDATE applications AS a
  SET tailored_resume_id = NULL
  FROM invalid
  WHERE a.id = invalid.id
  RETURNING a.id
)
SELECT (SELECT count(*) FROM invalid) AS invalid_before,
       (SELECT count(*) FROM repaired) AS repaired;

SELECT count(*) AS invalid_after
FROM applications AS a
LEFT JOIN tailored_resumes AS r ON r.id = a.tailored_resume_id
WHERE a.tailored_resume_id IS NOT NULL
  AND (r.id IS NULL OR r.user_id <> a.user_id OR r.job_posting_id <> a.job_posting_id);

SELECT count(*) AS hidden_posting_links
FROM applications AS a
LEFT JOIN job_postings AS p ON p.id = a.job_posting_id
WHERE p.id IS NULL OR p.user_id <> a.user_id;

COMMIT;
