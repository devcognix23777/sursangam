/** Only EXPO_PUBLIC_* values reach the bundle. The service-role key never belongs here. */
export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  devSampleData: __DEV__ && process.env.EXPO_PUBLIC_DEV_SAMPLE_DATA === 'true',
};
export const backendConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
