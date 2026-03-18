import "styled-components";

declare module "styled-components" {
  export interface DefaultTheme {
    colors: {
      bg: string;
      surface: string;
      surface2: string;
      text: string;
      muted: string;
      accent: string;
      accentDark: string;
      border: string;
      danger: string;
      success: string;
      focus: string;
    };
    radius: {
      sm: string;
      md: string;
      lg: string;
    };
    spacing: {
      xs: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
      xxl: string;
    };
    shadows: {
      card: string;
    };
    breakpoints: {
      sm: string;
      md: string;
      lg: string;
    };
  }
}