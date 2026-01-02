import { createTheme } from "@mui/material/styles";

// "Glass & Grain" - A modern, textured, and slightly colorful aesthetic.
// Moves away from sterile white to a subtle, premium feel.

const palette = {
  light: {
    primary: {
      main: "#2563EB", // Royal Blue - trustworthy, energetic
      light: "#60A5FA",
      dark: "#1E40AF",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#F59E0B", // Amber for accents
      light: "#FBBF24",
    },
    background: {
      default: "#F3F4F6", // Cool Gray 100 - not pure white
      paper: "#FFFFFF",
    },
    text: {
      primary: "#111827", // Gray 900
      secondary: "#6B7280", // Gray 500
    },
    divider: "rgba(0, 0, 0, 0.08)",
    action: {
      hover: "rgba(37, 99, 235, 0.04)",
      selected: "rgba(37, 99, 235, 0.08)",
    },
  },
  dark: {
    primary: {
      main: "#60A5FA", // Lighter blue for dark mode
      light: "#93C5FD",
      dark: "#2563EB",
      contrastText: "#000000",
    },
    secondary: {
      main: "#FCD34D",
    },
    background: {
      default: "#0F172A", // Slate 900 - Rich dark blue/gray, not plain black
      paper: "#1E293B", // Slate 800
    },
    text: {
      primary: "#F9FAFB",
      secondary: "#9CA3AF",
    },
    divider: "rgba(255, 255, 255, 0.08)",
  },
};

const typography = {
  fontFamily: '"Outfit", "Inter", sans-serif',
  h1: { fontSize: "2.25rem", fontWeight: 700, letterSpacing: "-0.02em" },
  h2: { fontSize: "1.875rem", fontWeight: 700, letterSpacing: "-0.01em" },
  h3: { fontSize: "1.5rem", fontWeight: 600 },
  h4: { fontSize: "1.25rem", fontWeight: 600 },
  h6: {
    fontSize: "1rem",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    opacity: 0.8,
  },
  button: { fontWeight: 600, textTransform: "capitalize", borderRadius: 8 },
};

const components = (mode) => ({
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: 10,
        boxShadow: "none",
        padding: "8px 20px",
        "&:hover": {
          boxShadow:
            "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        },
      },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundImage: "none",
        borderRadius: 16,
        boxShadow:
          mode === "light"
            ? "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)" // Tailwind subtle shadow
            : "0 1px 3px 0 rgba(0, 0, 0, 0.3), 0 1px 2px 0 rgba(0, 0, 0, 0.2)",
        border: `1px solid ${
          mode === "light" ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.05)"
        }`,
      },
    },
  },
  MuiAppBar: {
    styleOverrides: {
      root: {
        backgroundColor:
          mode === "light"
            ? "rgba(255, 255, 255, 0.8)"
            : "rgba(30, 41, 59, 0.8)",
        backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${
          mode === "light" ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.05)"
        }`,
        boxShadow: "none",
        color: mode === "light" ? "#111827" : "#F9FAFB",
      },
    },
  },
  MuiDrawer: {
    styleOverrides: {
      paper: {
        backgroundColor: mode === "light" ? "#FFFFFF" : "#1E293B",
        borderRight: "1px solid rgba(0,0,0,0.05)",
      },
    },
  },
  MuiTableCell: {
    styleOverrides: {
      root: {
        borderBottom: `1px solid ${
          mode === "light" ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.05)"
        }`,
      },
    },
  },
});

export const getTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      ...palette[mode],
    },
    typography,
    shape: { borderRadius: 12 },
    components: components(mode),
  });
