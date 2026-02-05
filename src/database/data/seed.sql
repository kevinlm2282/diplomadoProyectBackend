-- init data table departments

INSERT INTO deparments (name, description) VALUES
('La Paz', 'la paz'),
('Cochabamba', 'cochabamba'),
('Santa Cruz', 'santa cruz'),
('Pando', 'pando'),
('Beni', 'beni'),
('Oruro', 'oruro'),
('Potosi', 'potosi'),
('Chuquisaca', 'chuquisaca'),
('Tarija', 'tarija');

-- init data table users
INSERT INTO users (email, "password", "typeAccount") VALUES
('cimal@gmail.com','12345','SUPPLIER'),
('sobolma@gmail.com','12345','SUPPLIER'),
('simplax@gmail.com', '12345','SUPPLIER'),
('kevin@gmail.com','67890','CLIENT'),
('carlos@gmail.com', '67890','CLIENT');

-- init data table suppliers

INSERT INTO suppliers (company_name, email, password, nit, address, phone, "deparmentId", "userId") VALUES
('CIMAL S.R.L', 'cimal@gmail.com','12345','13579','123 Main St', '70707070', 1,1),
('SOBOLMA S.R.L', 'sobolma@gmail.com','12345','10203040','789 Oak St', '60606060', 2,2),
('SIMPLAX', 'simplax@gmail.com', '12345','50607080','123 St street', '76767676', 1,3);

-- init data table clients

INSERT INTO clients("name", "last_name_paternal", "last_name_maternal", "address", "phone_number", "userId") VALUES
('kevin', 'lecona', 'marca', 'main street', '7000000', 4),
('carlos', 'smith', 'lit',  'main street123', '6000000', 5);


-- init data table categories
INSERT INTO categories (name, description) VALUES
('MDF', 'Tableros de fibra de densidad media'),
('AGLOMERADO', 'Tableros de partículas de madera aglomeradas'),
('RIPADO', 'Tableros con diseño de listones o ripas'),
('MULTILAMINADO', 'Tableros con múltiples capas laminadas'),
('MELAMÍNICO', 'Tableros recubiertos con melamina'),
('TABLERO', 'Tableros generales y sin recubrimiento'),
('VENESTA', 'Tableros contrachapados o enchapados'),
('MDP', 'Tableros de partículas de media densidad');

-- init data table products
INSERT INTO products ("name", "origin", "main_image","description", manufacture_brand, "state", "supplierId", "categoryId") VALUES
('Tablero MDF 18mm', 'CHILE', 'https://www.shutterstock.com/shutterstock/photos/2574518891/display_1500/stock-photo-stack-of-chipboard-and-mdf-boards-for-making-furniture-blanks-in-a-carpentry-workshop-furniture-2574518891.jpg', 'Tablero de fibra de densidad media de 18mm de espesor', 'Duratex', 'ACTIVO', 1,1),
('Tablero Aglomerado 15mm','BRASIL',null , 'Tablero de partículas de madera aglomeradas de 15mm de espesor', 'Laminex', 'ACTIVO', 1,2),
('Tablero Ripado 12mm','ARGENTINA',null , 'Tablero con diseño de listones o ripas de 12mm de espesor', 'Nacional', 'ACTIVO', 3,3),
('Tablero Multilaminado 20mm','BRASIL',null , 'Tablero con múltiples capas laminadas de 20mm de espesor', 'Duratex', 'ACTIVO', 1,4),
('Tablero Melamínico 16mm','ARGENTINA',null , 'Tablero recubierto con melamina de 16mm de espesor', 'Laminex', 'ACTIVO', 2,5);

INSERT INTO images ("name", "url","productId") VALUES
('image1', 'https://www.shutterstock.com/shutterstock/photos/2492682017/display_1500/stock-photo-medium-density-fiberboard-mdf-produced-into-melamine-faced-fiberboard-mff-white-colour-2492682017.jpg', 1),
('image2', 'https://www.shutterstock.com/shutterstock/photos/2439656061/display_1500/stock-photo-laminated-samples-of-mdf-panels-2439656061.jpg',1);

-- init data table colors 

INSERT INTO colors ("name", "image","supplierId") VALUES 
('BLANCO', 'https://static.wixstatic.com/media/dfa50d_23e5bd38016b4e5193572b0e43c28185~mv2.png/v1/fit/w_1151,h_688,q_90,enc_avif,quality_auto/dfa50d_23e5bd38016b4e5193572b0e43c28185~mv2.png',1),
('CARVALHO BRASILEIRO', 'https://static.wixstatic.com/media/dfa50d_23e5bd38016b4e5193572b0e43c28185~mv2.png/v1/fit/w_3188,h_1756,q_90,enc_avif,quality_auto/dfa50d_23e5bd38016b4e5193572b0e43c28185~mv2.png',1),
('TECA GRANDIS', 'https://static.wixstatic.com/media/dfa50d_8055a6ca271344a49fe4eff532222889~mv2.png/v1/fit/w_3188,h_1756,q_90,enc_avif,quality_auto/dfa50d_8055a6ca271344a49fe4eff532222889~mv2.png',1),
('FREIJÓ AMAZONAS', 'https://static.wixstatic.com/media/dfa50d_6c88d46d9a1e47508c01d831d15b9b7f~mv2.png/v1/fit/w_3188,h_1756,q_90,enc_avif,quality_auto/dfa50d_6c88d46d9a1e47508c01d831d15b9b7f~mv2.png',1),
('GRAFITE URBANO', 'https://static.wixstatic.com/media/dfa50d_a9911b6058de4b59afcd66ca3ace97a4~mv2.png/v1/fit/w_3188,h_1756,q_90,enc_avif,quality_auto/dfa50d_a9911b6058de4b59afcd66ca3ace97a4~mv2.png',1),
('CANNYON MOUNTAIN', 'https://static.wixstatic.com/media/dfa50d_25a3fcbc39264f0d846dec6749c7cb44~mv2.png/v1/fit/w_3188,h_1756,q_90,enc_avif,quality_auto/dfa50d_25a3fcbc39264f0d846dec6749c7cb44~mv2.png',1),
('BEGE LIGHT', 'https://static.wixstatic.com/media/dfa50d_cf61f1ad08304806a6551d6677e643ff~mv2.png/v1/fit/w_3624,h_1996,q_90,enc_avif,quality_auto/dfa50d_cf61f1ad08304806a6551d6677e643ff~mv2.png',1),
('OLMO MONTANO', 'https://static.wixstatic.com/media/dfa50d_0309bc799a5c4bdaa6c7ad0f0c89d021~mv2.png/v1/fit/w_3624,h_1996,q_90,enc_avif,quality_auto/dfa50d_0309bc799a5c4bdaa6c7ad0f0c89d021~mv2.png', 1),
('CINZA CRISTAL', 'https://static.wixstatic.com/media/dfa50d_708c5ca4e9f9461e95f2f415112e27b3~mv2.png/v1/fit/w_3624,h_1996,q_90,enc_avif,quality_auto/dfa50d_708c5ca4e9f9461e95f2f415112e27b3~mv2.png',2),
('CAPADOCIA', 'https://static.wixstatic.com/media/dfa50d_abc4164b71ea43d9a78af7a3ebbbb65a~mv2.png/v1/fit/w_3624,h_1996,q_90,enc_avif,quality_auto/dfa50d_abc4164b71ea43d9a78af7a3ebbbb65a~mv2.png',2),
('OLIVE', 'https://static.wixstatic.com/media/dfa50d_286af2184f1e4b07843c264a10c12c41~mv2.png/v1/fit/w_3624,h_1996,q_90,enc_avif,quality_auto/dfa50d_286af2184f1e4b07843c264a10c12c41~mv2.png',2),
('PRETO VESUVIO', 'https://static.wixstatic.com/media/dfa50d_8db885b6fa774b199fa9e3b48baf512c~mv2.png/v1/fit/w_3624,h_1996,q_90,enc_avif,quality_auto/dfa50d_8db885b6fa774b199fa9e3b48baf512c~mv2.png', 2);


-- init data size

INSERT INTO sizes ("width", "height", "thickness", "supplierId") VALUES
(2440, 1220, 15,1),
(2600, 1830, 8,1),
(2750, 1850, 12,1);

-- INSERT INTO sizes ("width", "height", "thickness", "supplierId") VALUES
-- ('2440', '1220', '15',1),
-- ('2600', '1830', '8',1),
-- ('2750', '1850', '12',1);

-- init data table product_sizes

INSERT INTO product_sizes ("product_id", "size_id") VALUES
(1,1),
(1,2),
(1,3),
(2,1),
(3,1),
(4,1),
(5,2),
(5,3);

-- init data prices 

INSERT INTO prices ("min", "max", "package", "price", "supplierId","product_size_id") VALUES 
(1, 41, 1, 240,1, 1),
(42, 84, 2, 220,1, 1),
(85, 126, 3, 200,1, 1),
(1, 32, 1, 430,1, 2),
(33,64, 2, 400, 1, 3),
(1,25, 1, 720, 1, 4),
(1,30, 1, 550, 1, 5),
(31,60, 2, 520, 1, 5),
(1,30, 1, 520, 1, 6),
(1,24, 1, 520, 1, 7),
(25,50, 2, 500, 1, 8);

-- init data table product_colors

INSERT INTO product_colors ("product_id", "color_id") VALUES
(1,1),
(2,2),
(3,1),
(4,2),
(5,1);

-- INSERT INTO conversations (id, supplier_id, client_id) 
-- VALUES (
--   'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
--   'supplier-123',
--   'client-456'
-- );

