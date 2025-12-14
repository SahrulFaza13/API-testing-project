USE catalog_db;

-- Bersihkan isi tabel dulu supaya tidak dobel saat seed ulang
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE products;
TRUNCATE TABLE categories;
SET FOREIGN_KEY_CHECKS = 1;

-- Isi 3 kategori dasar (id akan jadi 1, 2, 3)
INSERT INTO categories (name, description)
VALUES
  ('Elektronik', 'Gadget & perangkat elektronik'),
  ('Fashion', 'Pakaian & aksesoris'),
  ('Groceries', 'Kebutuhan sehari-hari');

-- Stored procedure untuk mengisi 5000 produk
DELIMITER $$

DROP PROCEDURE IF EXISTS seed_products $$

CREATE PROCEDURE seed_products()
BEGIN
  DECLARE i INT DEFAULT 1;
  DECLARE cat_id INT;

  WHILE i <= 5000 DO
    -- Rotasi kategori: 1, 2, 3, 1, 2, 3, ...
    SET cat_id = ((i - 1) % 3) + 1;

    INSERT INTO products (
      category_id,
      name,
      sku,
      price,
      stock,
      description,
      created_at,
      updated_at
    )
    VALUES (
      cat_id,
      CONCAT('Produk ', i),                      -- Produk 1, Produk 2, ...
      CONCAT('PROD-', LPAD(i, 4, '0')),         -- PROD-0001, PROD-0002, ...
      ROUND(50000 + RAND() * 4950000, 2),       -- harga 50.000 - 5.000.000
      FLOOR(1 + RAND() * 100),                  -- stok 1 - 100
      CONCAT('Deskripsi produk ', i),
      NOW() - INTERVAL (i % 30) DAY,            -- tanggal dibuat dalam 30 hari terakhir
      NOW()
    );

    SET i = i + 1;
  END WHILE;
END $$

DELIMITER ;

-- Jalankan prosedurnya
CALL seed_products();

-- (Optional) Hapus prosedur setelah dipakai supaya rapi
DROP PROCEDURE seed_products;
