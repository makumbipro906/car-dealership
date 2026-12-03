REVOKE ALL PRIVILEGES ON TABLE
    staff_accounts,
    vehicle_submissions,
    vehicle_submission_images,
    saved_searches
FROM PUBLIC, anon, authenticated;

ALTER TABLE staff_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_submission_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY;

ALTER TABLE staff_accounts
    ADD CONSTRAINT staff_accounts_role_check
    CHECK (role IN ('admin', 'sales', 'workshop')) NOT VALID;
