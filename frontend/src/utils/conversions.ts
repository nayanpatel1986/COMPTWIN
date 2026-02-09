export const unitConversions = {
  temperature: {
    celsius_to_fahrenheit: (c: number) => (c * 9/5) + 32,
    fahrenheit_to_celsius: (f: number) => (f - 32) * 5/9,
  },
  pressure: {
    bar_to_psi: (bar: number) => bar * 14.5038,
    psi_to_bar: (psi: number) => psi / 14.5038,
  },
  speed: {
    rpm_to_rad_s: (rpm: number) => rpm * Math.PI / 30,
    rad_s_to_rpm: (rad: number) => rad * 30 / Math.PI,
  },
};

export const formatNumber = (value: number, decimals: number = 2): string => {
  return value.toFixed(decimals);
};

export const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString();
};
