export interface Theme {
  bg: string;
  surface: string;
  border: string;
  text: string;
  dim: string;
  bright: string;
  grid: string;
}

export const darkTheme: Theme = {
  bg: '#0d1117',
  surface: '#161b22',
  border: '#30363d',
  text: '#e6edf3',
  dim: '#8b949e',
  bright: '#ffffff',
  grid: '#21262d',
};

export const lightTheme: Theme = {
  bg: '#ffffff',
  surface: '#f6f8fa',
  border: '#d0d7de',
  text: '#1f2328',
  dim: '#656d76',
  bright: '#000000',
  grid: '#f0f0f0',
};
