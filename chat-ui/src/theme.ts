import { createTheme, type MantineColorsTuple } from '@mantine/core';

const green: MantineColorsTuple = [
  '#edf6f2', '#d8eae2', '#b0d5c5', '#85bfa6', '#61ab8b',
  '#459877', '#2f8263', '#1f6b52', '#175542', '#0f4032',
];

const font = "'Schibsted Grotesk Variable', system-ui, sans-serif";

export const theme = createTheme({
  primaryColor: 'green',
  primaryShade: { light: 7, dark: 6 },
  colors: { green },
  fontFamily: font,
  headings: { fontFamily: font, fontWeight: '600' },
  defaultRadius: 8,
  cursorType: 'pointer',
});
