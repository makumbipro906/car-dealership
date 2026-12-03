PRAGMA foreign_keys = ON;

BEGIN;

UPDATE vehicle_categories
SET image_url = CASE slug
  WHEN 'suv' THEN 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRGECQBpPtVKsnKO3QG9adOecqCR5sVVmFbAs5kN7Nq4g&s=10'
  WHEN 'sedan' THEN 'https://thumbs.dreamstime.com/b/side-profile-line-drawing-modern-sedan-car-clean-simple-line-drawing-illustration-modern-sedan-car-viewed-393290980.jpg'
  WHEN 'hatchback' THEN 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTi9fxJNi7XjyDyHrXUFKcfJL1PWsgyv9QJN6FrQqqmrw&s=10'
  ELSE image_url
END
WHERE slug IN ('suv', 'sedan', 'hatchback');

PRAGMA user_version = 6;

COMMIT;
