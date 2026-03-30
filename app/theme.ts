// Dette er vores centrale design-lager
export const Colors = {
  background: '#1a1a1a',
  primary: 'gold',
  secondary: '#4a90e2',
  text: 'white',
  inputBg: '#333',
  placeholder: '#888',
  error: '#ff5252'
};

export const Spacing = {
  m: 10,
  l: 15,
  xl: 30,
  huge: 40
};

export const Typography = {
  title: {
    fontSize: 32,
    fontWeight: 'bold' as const,
    color: Colors.primary,
    marginBottom: Spacing.huge,
  },
  buttonText: {
    fontWeight: 'bold' as const,
    fontSize: 16,
  }
};