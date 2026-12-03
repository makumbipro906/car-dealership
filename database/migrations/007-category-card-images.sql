PRAGMA foreign_keys = ON;

BEGIN;

UPDATE vehicle_categories
SET image_url = CASE slug
  WHEN 'pickup' THEN 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQY7ZolAIUbFG0SSBjblDFcD5V3aB2uuOXvOMsv0ALs6A&s=10'
  WHEN 'wagon' THEN 'https://www.shutterstock.com/image-vector/classic-station-wagon-side-view-260nw-2269911067.jpg'
  WHEN 'luxury' THEN 'https://www.drawingforall.net/wp-content/uploads/2018/04/How-to-draw-a-Mercedes-Maybach.jpg'
  WHEN '4x4-off-road' THEN 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQBEIEg4D9Gp3dGuy8Uc7Zq4vW6DK6puo4svvgMiMsIVQ&s=10'
  WHEN 'hybrid' THEN 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRrxDpJzwFqj3Z03p9Rq0qNRXborxu1QAKEP8xFZJGOag&s=10'
  ELSE image_url
END
WHERE slug IN ('pickup', 'wagon', 'luxury', '4x4-off-road', 'hybrid');

PRAGMA user_version = 7;

COMMIT;
