import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('crops', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('name', 100).notNullable();
    table.string('scientific_name', 200).notNullable();
    table.text('description').notNullable();
    table.enum('category', ['cereal', 'pulse', 'oilseed', 'vegetable', 'fruit', 'spice', 'fiber', 'other']).notNullable();
    table.enum('season', ['kharif', 'rabi', 'zaid', 'all']).notNullable();
    table.jsonb('growth_period').notNullable();
    table.enum('water_requirement', ['low', 'medium', 'high']).notNullable();
    table.jsonb('soil_type').notNullable();
    table.jsonb('optimal_ph').notNullable();
    table.jsonb('optimal_temperature').notNullable();
    table.jsonb('optimal_rainfall').notNullable();
    table.jsonb('nutrients').notNullable();
    table.jsonb('diseases');
    table.jsonb('pests');
    table.jsonb('yield').notNullable();
    table.enum('market_value', ['low', 'medium', 'high']).notNullable();
    table.boolean('government_support').defaultTo(false);
    table.string('image_url', 500);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    
    // Indexes
    table.index(['name']);
    table.index(['category']);
    table.index(['season']);
    table.index(['water_requirement']);
    table.index(['market_value']);
    table.index(['created_at']);
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('crops');
}
