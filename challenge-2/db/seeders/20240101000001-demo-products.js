'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert('products', [
      {
        name: 'MacBook Pro 14"',
        description: 'Apple MacBook Pro with M3 chip, 16GB RAM, 512GB SSD',
        price: 1999.99,
        category: 'Electronics',
        stock: 50,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Mechanical Keyboard',
        description: 'TKL mechanical keyboard with Cherry MX Blue switches',
        price: 129.99,
        category: 'Accessories',
        stock: 200,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'UltraWide Monitor 34"',
        description: '34-inch curved ultrawide IPS monitor, 144Hz',
        price: 699.99,
        category: 'Electronics',
        stock: 30,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Ergonomic Office Chair',
        description: 'Fully adjustable ergonomic chair with lumbar support',
        price: 399.99,
        category: 'Furniture',
        stock: 15,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'USB-C Hub 7-in-1',
        description: 'USB-C hub with HDMI, USB 3.0, SD card reader, and PD charging',
        price: 49.99,
        category: 'Accessories',
        stock: 500,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Noise Cancelling Headphones',
        description: 'Over-ear headphones with active noise cancellation and 30h battery',
        price: 299.99,
        category: 'Electronics',
        stock: 80,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Standing Desk',
        description: 'Electric height-adjustable standing desk, 140x70cm',
        price: 549.99,
        category: 'Furniture',
        stock: 20,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Webcam 4K',
        description: '4K USB webcam with built-in mic and autofocus',
        price: 149.99,
        category: 'Accessories',
        stock: 120,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('products', null, {});
  },
};
