// import { DataSource } from 'typeorm';
// import { Deparments } from '../../deparments/entities/deparments.entity'

// const departmentsData = require('../data/deparments.json');
// const AppDataSource = new DataSource({
//     type: 'postgres',
//     host: 'localhost',
//     port: 5432,
//     username: 'postgres',
//     password: 'root',
//     database: 'proyect',
//     entities: [Deparments],
//     synchronize: true,
//     logging: true
// });

// async function seedAll() {
//     // console.log('deparments: ', departmentsData);
    
//   try {
//     console.log('🔌 Conectando...');
//     await AppDataSource.initialize();
//     console.log('✅ Conectado');

//     // Obtener repositories
//     const deparmentsRepository = AppDataSource.getRepository(Deparments);

//     console.log('🗑️ Limpiando tabla y reseteando IDs...');
//     await deparmentsRepository.query('TRUNCATE TABLE deparments RESTART IDENTITY CASCADE');
//     console.log('✅ Tabla limpiada e IDs reseteados\n');

//     // 1. Seed de Roles
//     console.log('\n📋 Insertando datos...');
//     const departments: any[] = [];
//     for (const deparmentData of departmentsData) {
//       const deparment = deparmentsRepository.create(deparmentData);
//       const savedDeparment = await deparmentsRepository.save(deparment);
//       departments.push(savedDeparment);
//       console.log(`✓ Departamento creado: ${deparmentData.name}`);
//     }

//     console.log('\n🎉 Seed completado exitosamente!');
//     console.log(`   - ${departments.length} deparments`);

//     await AppDataSource.destroy();
    
//   } catch (error) {
//     console.error('❌ Error:', error);
//     process.exit(1);
//   }
// }

// seedAll();

import { DataSource } from 'typeorm';
import { readFileSync } from 'fs';
import { join } from 'path';
import { Deparments } from '../../deparments/entities/deparments.entity';
import { Supplier } from 'src/supplier/entities/supplier.entity';
import { Category } from 'src/category/entities/category.entity';

const AppDataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'root',
    database: 'proyect',
    entities: ['src/**/*.entity{.ts,.js}'],
    // entities: [Deparments, Supplier, Category],
    synchronize: true,
    logging: true
});

async function seedAll() {
  try {
    console.log('🔌 Conectando...');
    await AppDataSource.initialize();
    console.log('✅ Conectado');

    console.log('\n📄 Leyendo archivo SQL...');
    const sqlPath = join(__dirname, '../data/seed.sql');
    const sqlContent = readFileSync(sqlPath, 'utf-8');
    
    console.log('🗑️ Limpiando tablas...');
    // El TRUNCATE ya puede estar en el archivo SQL, o lo ejecutas aquí
    await AppDataSource.query('TRUNCATE TABLE categories RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE clients RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE colors RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE conversations RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE deparments RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE images RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE messages RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE price_product RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE prices RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE product_colors RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE product_sizes RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE products RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE sizes RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE suppliers RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE users RESTART IDENTITY CASCADE');
    
    console.log('✅ Tablas limpiadas\n');

    console.log('📋 Ejecutando inserciones SQL...');
    
    // Dividir el archivo SQL en statements individuales
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);

    for (const statement of statements) {
      if (statement.toUpperCase().includes('INSERT')) {
        await AppDataSource.query(statement);
        console.log('✓ Statement ejecutado');
      }
    }

    console.log('\n🎉 Seed completado exitosamente!');

    await AppDataSource.destroy();
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

seedAll();