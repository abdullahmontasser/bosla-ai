-- Run once with the old account application drained and mail actions disabled.
BEGIN;

UPDATE password_reset_tokens
SET used_at = clock_timestamp() AT TIME ZONE 'UTC'
WHERE used_at IS NULL;

-- The previous application stored its raw tokens as 64 hexadecimal characters.
DELETE FROM verification_tokens
WHERE token ~ '^[0-9a-f]{64}$';

WITH identities AS (
  SELECT lower(regexp_replace(email, '^[[:space:]]+|[[:space:]]+$', '', 'g')) AS canonical,
         email
  FROM users
)
SELECT count(*) FILTER (WHERE email <> canonical) AS noncanonical_accounts,
       (SELECT count(*) FROM (
          SELECT canonical FROM identities GROUP BY canonical HAVING count(*) > 1
        ) AS ambiguous) AS ambiguous_addresses
FROM identities;

COMMIT;
