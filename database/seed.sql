-- Existing dealership catalog data copied from apps/web/components/dealership-data.ts.
-- Vehicle listings are published dealership inventory.
-- Simple Icons is CC0; Pexels photos are used under the Pexels License.
-- Brand marks remain trademarks of their respective owners.
PRAGMA foreign_keys = ON;

BEGIN;

INSERT OR IGNORE INTO vehicle_category_groups (id, name, slug, sort_order, is_active)
VALUES
  (1, 'Body types', 'body', 1, 1),
  (2, 'Curated collections', 'collection', 2, 1);

INSERT OR IGNORE INTO brands (id, name, slug, logo_url, description, sort_order, is_active)
VALUES
  (1, 'Toyota', 'toyota', 'https://www.google.com/s2/favicons?domain=toyota.com&sz=128', 'Toyota vehicles', 1, 1),
  (2, 'Nissan', 'nissan', 'https://www.google.com/s2/favicons?domain=nissan-global.com&sz=128', 'Nissan vehicles', 2, 1),
  (3, 'Honda', 'honda', 'https://www.google.com/s2/favicons?domain=honda.com&sz=128', 'Honda vehicles', 3, 1),
  (4, 'Mazda', 'mazda', 'https://www.google.com/s2/favicons?domain=mazda.com&sz=128', 'Mazda vehicles', 4, 1),
  (5, 'Subaru', 'subaru', 'https://www.google.com/s2/favicons?domain=subaru.com&sz=128', 'Subaru vehicles', 5, 1),
  (6, 'Mercedes-Benz', 'mercedes-benz', 'https://www.google.com/s2/favicons?domain=mercedes-benz.com&sz=128', 'Mercedes-Benz vehicles', 6, 1),
  (7, 'BMW', 'bmw', 'https://www.google.com/s2/favicons?domain=bmw.com&sz=128', 'BMW vehicles', 7, 1),
  (8, 'Suzuki', 'suzuki', 'https://www.google.com/s2/favicons?domain=suzuki.com&sz=128', 'Suzuki vehicles', 8, 1),
  (9, 'Lexus', 'lexus', 'https://www.google.com/s2/favicons?domain=lexus.com&sz=128', 'Lexus vehicles', 9, 1),
  (10, 'Mini', 'mini', 'https://www.google.com/s2/favicons?domain=mini.com&sz=128', 'Mini vehicles', 10, 1),
  (11, 'Mitsubishi', 'mitsubishi', 'https://www.google.com/s2/favicons?domain=mitsubishi-motors.com&sz=128', 'Mitsubishi vehicles', 11, 1),
  (12, 'Audi', 'audi', 'https://www.google.com/s2/favicons?domain=audi.com&sz=128', 'Audi vehicles', 12, 1),
  (13, 'Volkswagen', 'volkswagen', 'https://www.google.com/s2/favicons?domain=volkswagen.com&sz=128', 'Volkswagen vehicles', 13, 1),
  (14, 'Volvo', 'volvo', 'https://www.google.com/s2/favicons?domain=volvocars.com&sz=128', 'Volvo vehicles', 14, 1),
  (15, 'Jeep', 'jeep', 'https://www.google.com/s2/favicons?domain=jeep.com&sz=128', 'Jeep vehicles', 15, 1),
  (16, 'Isuzu', 'isuzu', 'https://www.google.com/s2/favicons?domain=isuzu.com&sz=128', 'Isuzu vehicles', 16, 1),
  (17, 'Land Rover', 'land-rover', 'https://www.google.com/s2/favicons?domain=landrover.com&sz=128', 'Land Rover vehicles', 17, 1),
  (18, 'Fuso', 'fuso', 'https://www.google.com/s2/favicons?domain=mitsubishi-fuso.com&sz=128', 'Fuso vehicles', 18, 1),
  (19, 'MAN', 'man', 'https://www.google.com/s2/favicons?domain=man.eu&sz=128', 'MAN vehicles', 19, 1),
  (20, 'Scania', 'scania', 'https://www.google.com/s2/favicons?domain=scania.com&sz=128', 'Scania vehicles', 20, 1),
  (21, 'Porsche', 'porsche', 'https://www.google.com/s2/favicons?domain=porsche.com&sz=128', 'Porsche vehicles', 21, 1),
  (22, 'Peugeot', 'peugeot', 'https://www.google.com/s2/favicons?domain=peugeot.com&sz=128', 'Peugeot vehicles', 22, 1),
  (23, 'Hino', 'hino', 'https://www.google.com/s2/favicons?domain=hino.com&sz=128', 'Hino vehicles', 23, 1),
  (24, 'Daihatsu', 'daihatsu', 'https://www.google.com/s2/favicons?domain=daihatsu.com&sz=128', 'Daihatsu vehicles', 24, 1),
  (25, 'Citroen', 'citroen', 'https://www.google.com/s2/favicons?domain=citroen.com&sz=128', 'Citroen vehicles', 25, 1),
  (26, 'Fiat', 'fiat', 'https://www.google.com/s2/favicons?domain=fiat.com&sz=128', 'Fiat vehicles', 26, 1),
  (27, 'Renault', 'renault', 'https://www.google.com/s2/favicons?domain=renault.com&sz=128', 'Renault vehicles', 27, 1),
  (28, 'Hyundai', 'hyundai', 'https://www.google.com/s2/favicons?domain=hyundai.com&sz=128', 'Hyundai vehicles', 28, 1),
  (29, 'Kia', 'kia', 'https://www.google.com/s2/favicons?domain=kia.com&sz=128', 'Kia vehicles', 29, 1),
  (30, 'Ford', 'ford', 'https://www.google.com/s2/favicons?domain=ford.com&sz=128', 'Ford vehicles', 30, 1),
  (31, 'Chevrolet', 'chevrolet', 'https://www.google.com/s2/favicons?domain=chevrolet.com&sz=128', 'Chevrolet vehicles', 31, 1),
  (32, 'Tata', 'tata', 'https://www.google.com/s2/favicons?domain=tatamotors.com&sz=128', 'Tata vehicles', 32, 1),
  (33, 'Tank', 'tank', 'https://www.google.com/s2/favicons?domain=tank-global.com&sz=128', 'Tank vehicles', 33, 1),
  (34, 'GWM', 'gwm', 'https://www.google.com/s2/favicons?domain=gwm-global.com&sz=128', 'GWM vehicles', 34, 1),
  (35, 'Haval', 'haval', 'https://www.google.com/s2/favicons?domain=haval-global.com&sz=128', 'Haval vehicles', 35, 1),
  (36, 'Jetour', 'jetour', 'https://www.google.com/s2/favicons?domain=jetour.com.cn&sz=128', 'Jetour vehicles', 36, 1),
  (37, 'Foton', 'foton', 'https://www.google.com/s2/favicons?domain=fotonglobal.com&sz=128', 'Foton vehicles', 37, 1),
  (38, 'Dongfeng', 'dongfeng', 'https://www.google.com/s2/favicons?domain=dfmc.com.cn&sz=128', 'Dongfeng vehicles', 38, 1),
  (39, 'FAW', 'faw', 'https://www.google.com/s2/favicons?domain=faw.com&sz=128', 'FAW vehicles', 39, 1),
  (40, 'JAC', 'jac', 'https://www.google.com/s2/favicons?domain=jac.com.cn&sz=128', 'JAC vehicles', 40, 1),
  (41, 'Chery', 'chery', 'https://www.google.com/s2/favicons?domain=cheryinternational.com&sz=128', 'Chery vehicles', 41, 1),
  (42, 'Geely', 'geely', 'https://www.google.com/s2/favicons?domain=global.geely.com&sz=128', 'Geely vehicles', 42, 1),
  (43, 'MG', 'mg', 'https://www.google.com/s2/favicons?domain=mg.co.uk&sz=128', 'MG vehicles', 43, 1),
  (44, 'JMC', 'jmc', 'https://www.google.com/s2/favicons?domain=jmcglobal.com&sz=128', 'JMC vehicles', 44, 1),
  (45, 'Sinotruk', 'sinotruk', 'https://www.google.com/s2/favicons?domain=sinotruk.com&sz=128', 'Sinotruk vehicles', 45, 1),
  (46, 'Shacman', 'shacman', 'https://www.google.com/s2/favicons?domain=shacman.com&sz=128', 'Shacman vehicles', 46, 1);

INSERT OR IGNORE INTO vehicle_categories (id, group_id, name, slug, description, image_url, sort_order, is_primary_type, is_active)
VALUES
  (1, 1, 'SUVs', 'suv', 'Versatile comfort for every road', 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1200&q=88', 1, 1, 1),
  (2, 1, 'Sedans', 'sedan', 'Refined everyday travel', 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=88', 2, 1, 1),
  (3, 1, 'Hatchbacks', 'hatchback', 'Smart, compact and agile', 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=1200&q=88', 3, 1, 1),
  (4, 1, 'Pickups', 'pickup', 'Built for work and adventure', 'https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&w=1200&q=88', 4, 1, 1),
  (5, 1, 'Trucks', 'truck', 'Heavy-duty capability', 'https://images.pexels.com/photos/40123480/pexels-photo-40123480.jpeg?auto=compress&cs=tinysrgb&w=1200', 5, 1, 1),
  (6, 1, 'Buses', 'bus', 'Comfort for larger journeys', 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1200&q=88', 6, 1, 1),
  (7, 1, 'Vans', 'van', 'Space for people and cargo', 'https://images.pexels.com/photos/4620555/pexels-photo-4620555.jpeg?auto=compress&cs=tinysrgb&w=1200', 7, 1, 1),
  (8, 1, 'Coupes', 'coupe', 'Striking performance design', 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1000&q=85', 8, 1, 1),
  (9, 1, 'Convertibles', 'convertible', 'Open-air motoring', 'https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=1000&q=85', 9, 1, 1),
  (10, 1, 'Wagons / Estates', 'wagon', 'Versatility with elegance', 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=1000&q=85', 10, 1, 1),
  (11, 1, 'MPVs / Minivans', 'mpv', 'Flexible family transport', 'https://images.unsplash.com/photo-1565043589221-1a6fd9ae45c7?auto=format&fit=crop&w=1000&q=85', 11, 1, 1),
  (12, 2, 'Luxury', 'luxury', 'Exceptional comfort and craft', 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1000&q=85', 12, 0, 1),
  (13, 2, 'Sports Cars', 'sports', 'Performance with personality', 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1000&q=85', 13, 0, 1),
  (14, 2, '4x4 / Off-road', '4x4-off-road', 'Capability beyond the tarmac', 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1000&q=85', 14, 0, 1),
  (15, 2, 'Hybrid', 'hybrid', 'Efficiency without compromise', 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=1000&q=85', 15, 0, 1),
  (16, 2, 'Electric Vehicles', 'electric', 'The next era of driving', 'https://images.unsplash.com/photo-1597404294360-feeeda04612e?auto=format&fit=crop&w=1000&q=85', 16, 0, 1),
  (17, 2, 'Commercial Vehicles', 'commercial', 'Purpose-built for business', 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1000&q=85', 17, 0, 1);

INSERT OR IGNORE INTO vehicle_fuel_types (id, name, slug, sort_order, is_active)
VALUES
  (1, 'Diesel', 'diesel', 1, 1),
  (2, 'Petrol', 'petrol', 2, 1),
  (3, 'Hybrid', 'hybrid', 3, 1),
  (4, 'Electric', 'electric', 4, 1);

INSERT OR IGNORE INTO vehicle_transmissions (id, name, slug, sort_order, is_active)
VALUES
  (1, 'Automatic', 'automatic', 1, 1),
  (2, 'Manual', 'manual', 2, 1);

INSERT OR IGNORE INTO vehicle_conditions (id, name, slug, sort_order, is_active)
VALUES
  (1, 'New', 'new', 1, 1),
  (2, 'Foreign used', 'foreign-used', 2, 1),
  (3, 'Locally used', 'locally-used', 3, 1);

INSERT OR IGNORE INTO vehicle_locations (id, district, region, country_code)
VALUES
  (1, 'Kampala', 'Central', 'UG'),
  (2, 'Wakiso', 'Central', 'UG'),
  (3, 'Mukono', 'Central', 'UG'),
  (4, 'Entebbe', 'Central', 'UG'),
  (5, 'Jinja', 'Eastern', 'UG'),
  (6, 'Mbarara', 'Western', 'UG'),
  (7, 'Gulu', 'Northern', 'UG'),
  (8, 'Mbale', 'Eastern', 'UG');

INSERT OR IGNORE INTO vehicle_availability_statuses (id, name, slug, is_available, sort_order, is_active)
VALUES
  (1, 'Available', 'available', 1, 1, 1);

INSERT OR IGNORE INTO vehicles (id, brand_id, primary_category_id, availability_status_id, fuel_type_id, transmission_id, condition_id, location_id, slug, model_name, year, price_ugx, mileage_km, engine_capacity_cc, seating_capacity, exterior_color, description, is_featured, is_published)
VALUES
  (1, 1, 1, 1, 1, 1, 2, 1, 'toyota-land-cruiser-prado-2022', 'Land Cruiser Prado', 2022, 185000000, 52000, 2800, 7, 'Pearl white', 'Demo listing. Confirm service history, import documents and exact specification with the seller.', 1, 1),
  (2, 7, 1, 1, 2, 1, 2, 1, 'bmw-x5-2021', 'X5', 2021, 165000000, 48000, 3000, 5, 'Black', 'Demo listing. Confirm service history, import documents and exact specification with the seller.', 0, 1),
  (3, 6, 2, 1, 2, 1, 2, 2, 'mercedes-benz-e-class-2022', 'E-Class', 2022, 128000000, 35000, 2000, 5, 'Silver', 'Demo listing. Confirm service history, import documents and exact specification with the seller.', 0, 1),
  (4, 1, 1, 1, 2, 1, 2, 4, 'toyota-harrier-2021', 'Harrier', 2021, 78000000, 41000, 2000, 5, 'White', 'Demo listing. Confirm service history, import documents and exact specification with the seller.', 0, 1),
  (5, 8, 3, 1, 2, 1, 2, 1, 'suzuki-swift-2018', 'Swift', 2018, 29000000, 68000, 1200, 5, 'Red', 'Demo listing in an entry budget band. Confirm actual condition and asking price with the seller.', 0, 1),
  (6, 1, 3, 1, 2, 1, 2, 1, 'toyota-vitz-2019', 'Vitz', 2019, 34000000, 57000, 1000, 5, 'Blue', 'Demo listing for city driving. Confirm actual condition and asking price with the seller.', 0, 1),
  (7, 1, 10, 1, 2, 1, 2, 2, 'toyota-corolla-fielder-2018', 'Corolla Fielder', 2018, 47000000, 72000, 1500, 5, 'White', 'Demo listing with practical estate-car space. Confirm exact trim and service history with the seller.', 0, 1),
  (8, 2, 1, 1, 1, 1, 2, 5, 'nissan-x-trail-2019', 'X-Trail', 2019, 76000000, 69000, 2000, 7, 'Grey', 'Demo listing with SUV seating. Confirm actual condition and asking price with the seller.', 0, 1),
  (9, 16, 4, 1, 1, 1, 2, 6, 'isuzu-d-max-2018', 'D-Max', 2018, 98000000, 84000, 3000, 5, 'Silver', 'Demo listing for work and mixed-road use. Confirm actual condition and asking price with the seller.', 0, 1);

INSERT OR IGNORE INTO vehicle_category_assignments (vehicle_id, category_id)
VALUES
  (1, 14),
  (1, 12),
  (2, 12),
  (2, 14),
  (3, 12),
  (4, 15),
  (4, 12),
  (9, 14);

INSERT OR IGNORE INTO vehicle_images (vehicle_id, image_url, alt_text, sort_order, is_primary)
VALUES
  (1, 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85', 'Toyota Land Cruiser Prado', 1, 1),
  (2, 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=85', 'BMW X5', 1, 1),
  (3, 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=85', 'Mercedes-Benz E-Class', 1, 1),
  (4, 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=85', 'Toyota Harrier', 1, 1),
  (5, 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=1200&q=85', 'Suzuki Swift', 1, 1),
  (6, 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=85', 'Toyota Vitz', 1, 1),
  (7, 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85', 'Toyota Corolla Fielder', 1, 1),
  (8, 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=85', 'Nissan X-Trail', 1, 1),
  (9, 'https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&w=1200&q=85', 'Isuzu D-Max', 1, 1);

-- Prefer Simple Icons SVGs; only keep verified brand-site favicons as fallbacks.
UPDATE brands
SET logo_url = CASE slug
  WHEN 'toyota' THEN 'https://cdn.simpleicons.org/toyota/000000'
  WHEN 'nissan' THEN 'https://cdn.simpleicons.org/nissan/000000'
  WHEN 'honda' THEN 'https://cdn.simpleicons.org/honda/000000'
  WHEN 'mazda' THEN 'https://cdn.simpleicons.org/mazda/000000'
  WHEN 'subaru' THEN 'https://cdn.simpleicons.org/subaru/000000'
  WHEN 'bmw' THEN 'https://cdn.simpleicons.org/bmw/000000'
  WHEN 'suzuki' THEN 'https://cdn.simpleicons.org/suzuki/000000'
  WHEN 'mini' THEN 'https://cdn.simpleicons.org/mini/000000'
  WHEN 'mitsubishi' THEN 'https://cdn.simpleicons.org/mitsubishi/000000'
  WHEN 'audi' THEN 'https://cdn.simpleicons.org/audi/000000'
  WHEN 'volkswagen' THEN 'https://cdn.simpleicons.org/volkswagen/000000'
  WHEN 'volvo' THEN 'https://cdn.simpleicons.org/volvo/000000'
  WHEN 'jeep' THEN 'https://cdn.simpleicons.org/jeep/000000'
  WHEN 'man' THEN 'https://cdn.simpleicons.org/man/000000'
  WHEN 'scania' THEN 'https://cdn.simpleicons.org/scania/000000'
  WHEN 'porsche' THEN 'https://cdn.simpleicons.org/porsche/000000'
  WHEN 'peugeot' THEN 'https://cdn.simpleicons.org/peugeot/000000'
  WHEN 'fiat' THEN 'https://cdn.simpleicons.org/fiat/000000'
  WHEN 'renault' THEN 'https://cdn.simpleicons.org/renault/000000'
  WHEN 'hyundai' THEN 'https://cdn.simpleicons.org/hyundai/000000'
  WHEN 'kia' THEN 'https://cdn.simpleicons.org/kia/000000'
  WHEN 'ford' THEN 'https://cdn.simpleicons.org/ford/000000'
  WHEN 'chevrolet' THEN 'https://cdn.simpleicons.org/chevrolet/000000'
  WHEN 'tata' THEN 'https://cdn.simpleicons.org/tata/000000'
  WHEN 'mg' THEN 'https://cdn.simpleicons.org/mg/000000'
  WHEN 'isuzu' THEN NULL
  WHEN 'daihatsu' THEN NULL
  WHEN 'tank' THEN NULL
  WHEN 'haval' THEN NULL
  WHEN 'foton' THEN NULL
  WHEN 'dongfeng' THEN NULL
  WHEN 'faw' THEN NULL
  WHEN 'jac' THEN NULL
  WHEN 'chery' THEN NULL
  WHEN 'jmc' THEN NULL
  WHEN 'sinotruk' THEN NULL
  ELSE logo_url
END;

UPDATE vehicle_categories
SET image_url = CASE slug
  WHEN 'suv' THEN 'https://images.pexels.com/photos/29566906/pexels-photo-29566906.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'sedan' THEN 'https://images.pexels.com/photos/18393010/pexels-photo-18393010.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'hatchback' THEN 'https://images.pexels.com/photos/17078606/pexels-photo-17078606.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'pickup' THEN 'https://images.pexels.com/photos/7873720/pexels-photo-7873720.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'truck' THEN 'https://images.pexels.com/photos/40123480/pexels-photo-40123480.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'bus' THEN 'https://images.pexels.com/photos/29586609/pexels-photo-29586609.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'van' THEN 'https://images.pexels.com/photos/16789398/pexels-photo-16789398.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'coupe' THEN 'https://images.pexels.com/photos/4517072/pexels-photo-4517072.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'convertible' THEN 'https://images.pexels.com/photos/40217033/pexels-photo-40217033.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'wagon' THEN 'https://images.pexels.com/photos/16531727/pexels-photo-16531727.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'mpv' THEN 'https://images.pexels.com/photos/24536588/pexels-photo-24536588.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'luxury' THEN 'https://images.pexels.com/photos/19240616/pexels-photo-19240616.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'sports' THEN 'https://images.pexels.com/photos/17476943/pexels-photo-17476943.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN '4x4-off-road' THEN 'https://images.pexels.com/photos/37764856/pexels-photo-37764856.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'hybrid' THEN 'https://images.pexels.com/photos/17447894/pexels-photo-17447894.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'electric' THEN 'https://images.pexels.com/photos/24376862/pexels-photo-24376862.jpeg?auto=compress&cs=tinysrgb&w=1200'
  WHEN 'commercial' THEN 'https://images.pexels.com/photos/6407553/pexels-photo-6407553.jpeg?auto=compress&cs=tinysrgb&w=1200'
  ELSE image_url
END;

COMMIT;
