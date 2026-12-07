/** @param {import('knex').Knex} knex */
async function up(knex) {
  await knex.schema.createTable('itinerarios', (table) => {
    table.uuid('id').primary();
    table.jsonb('contenido').notNullable();
    table.timestamp('creado_en').notNullable().defaultTo(knex.fn.now());
  });
}

/** @param {import('knex').Knex} knex */
async function down(knex) {
  await knex.schema.dropTableIfExists('itinerarios');
}

module.exports = { up, down };
