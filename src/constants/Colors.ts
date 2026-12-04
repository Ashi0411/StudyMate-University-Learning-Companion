const light = {
  text: '#1E1B4B',
  textSecondary: '#4B5563',
  background: '#F4F6FB',
  surface: '#FFFFFF',
  border: '#E5E7EB',
  primary: '#312E81',
  onPrimary: '#FFFFFF',
  tint: '#312E81',
  tabIconDefault: '#6B7280',
  tabIconSelected: '#312E81',
};

const dark = {
  text: '#F8FAFC',
  textSecondary: '#C7D2FE',
  background: '#0F1220',
  surface: '#1A1D2E',
  border: '#2E3350',
  primary: '#A5B4FC',
  onPrimary: '#1E1B4B',
  tint: '#A5B4FC',
  tabIconDefault: '#9CA3AF',
  tabIconSelected: '#A5B4FC',
};

export default { light, dark };
export type AppColors = typeof light;
