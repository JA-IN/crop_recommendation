import { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  // Deletes ALL existing entries
  await knex('crops').del();

  // Inserts seed entries
  await knex('crops').insert([
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'Rice',
      scientific_name: 'Oryza sativa',
      description: 'Rice is a staple food crop well-suited for the climate and soil conditions in your region. It thrives in areas with high rainfall and humidity.',
      category: 'cereal',
      season: 'kharif',
      growth_period: { min: 3, max: 6, unit: 'months' },
      water_requirement: 'high',
      soil_type: ['clay', 'clay loam', 'silty clay'],
      optimal_ph: { min: 5.5, max: 7.5 },
      optimal_temperature: { min: 20, max: 35 },
      optimal_rainfall: { min: 1000, max: 2500 },
      nutrients: {
        nitrogen: 'high',
        phosphorus: 'medium',
        potassium: 'medium'
      },
      diseases: ['Bacterial blight', 'Rice blast', 'Sheath blight'],
      pests: ['Rice stem borer', 'Rice leaf folder', 'Brown planthopper'],
      yield: { min: 2.5, max: 4.0, unit: 'tons per hectare' },
      market_value: 'high',
      government_support: true,
      image_url: '/uploads/crops/rice.jpg',
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440002',
      name: 'Maize',
      scientific_name: 'Zea mays',
      description: 'Maize (corn) is a versatile crop that can be grown in various conditions. It\'s relatively drought-tolerant compared to rice.',
      category: 'cereal',
      season: 'kharif',
      growth_period: { min: 3, max: 4, unit: 'months' },
      water_requirement: 'medium',
      soil_type: ['well-drained loamy soil', 'sandy loam', 'clay loam'],
      optimal_ph: { min: 5.8, max: 7.0 },
      optimal_temperature: { min: 18, max: 32 },
      optimal_rainfall: { min: 500, max: 1500 },
      nutrients: {
        nitrogen: 'high',
        phosphorus: 'medium',
        potassium: 'medium'
      },
      diseases: ['Common rust', 'Northern leaf blight', 'Gray leaf spot'],
      pests: ['Fall armyworm', 'Corn earworm', 'European corn borer'],
      yield: { min: 3.0, max: 5.0, unit: 'tons per hectare' },
      market_value: 'high',
      government_support: true,
      image_url: '/uploads/crops/maize.jpg',
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440003',
      name: 'Soybean',
      scientific_name: 'Glycine max',
      description: 'Soybean is a legume crop that improves soil fertility by fixing nitrogen. It\'s a good rotation crop with cereals.',
      category: 'oilseed',
      season: 'kharif',
      growth_period: { min: 3, max: 5, unit: 'months' },
      water_requirement: 'medium',
      soil_type: ['well-drained loamy soil', 'silty clay loam', 'clay loam'],
      optimal_ph: { min: 6.0, max: 7.5 },
      optimal_temperature: { min: 20, max: 30 },
      optimal_rainfall: { min: 600, max: 1200 },
      nutrients: {
        nitrogen: 'low',
        phosphorus: 'medium',
        potassium: 'medium'
      },
      diseases: ['Soybean rust', 'Bacterial blight', 'Frogeye leaf spot'],
      pests: ['Soybean aphid', 'Bean leaf beetle', 'Stink bugs'],
      yield: { min: 1.5, max: 2.5, unit: 'tons per hectare' },
      market_value: 'high',
      government_support: true,
      image_url: '/uploads/crops/soybean.jpg',
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440004',
      name: 'Groundnut',
      scientific_name: 'Arachis hypogaea',
      description: 'Groundnut (peanut) is a legume crop that grows well in light sandy soils. It\'s drought-tolerant and improves soil fertility.',
      category: 'oilseed',
      season: 'kharif',
      growth_period: { min: 3, max: 5, unit: 'months' },
      water_requirement: 'medium',
      soil_type: ['sandy loam', 'loamy sand', 'red sandy soil'],
      optimal_ph: { min: 6.0, max: 7.5 },
      optimal_temperature: { min: 25, max: 35 },
      optimal_rainfall: { min: 500, max: 1000 },
      nutrients: {
        nitrogen: 'low',
        phosphorus: 'medium',
        potassium: 'medium'
      },
      diseases: ['Early leaf spot', 'Late leaf spot', 'Rust'],
      pests: ['Aphids', 'Thrips', 'Termites'],
      yield: { min: 1.0, max: 2.0, unit: 'tons per hectare' },
      market_value: 'high',
      government_support: true,
      image_url: '/uploads/crops/groundnut.jpg',
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440005',
      name: 'Black Gram',
      scientific_name: 'Vigna mungo',
      description: 'Black gram is a pulse crop that requires less water and can be grown as an intercrop or rotation crop.',
      category: 'pulse',
      season: 'kharif',
      growth_period: { min: 2, max: 3, unit: 'months' },
      water_requirement: 'low',
      soil_type: ['well-drained loamy soil', 'clay loam', 'silty clay'],
      optimal_ph: { min: 6.0, max: 7.5 },
      optimal_temperature: { min: 25, max: 35 },
      optimal_rainfall: { min: 400, max: 800 },
      nutrients: {
        nitrogen: 'low',
        phosphorus: 'medium',
        potassium: 'low'
      },
      diseases: ['Yellow mosaic virus', 'Bacterial leaf spot', 'Anthracnose'],
      pests: ['Aphids', 'Pod borer', 'Whitefly'],
      yield: { min: 0.8, max: 1.5, unit: 'tons per hectare' },
      market_value: 'medium',
      government_support: true,
      image_url: '/uploads/crops/black-gram.jpg',
      created_at: new Date(),
      updated_at: new Date()
    }
  ]);
}
