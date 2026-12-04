import * as React from 'react';
import PropTypes from 'prop-types';
import { ThemeProvider, createTheme, responsiveFontSizes } from '@mui/material/styles';

import { inputsCustomizations } from './customizations/inputs';
import { dataDisplayCustomizations } from './customizations/dataDisplay';
import { feedbackCustomizations } from './customizations/feedback';
import { navigationCustomizations } from './customizations/navigation';
import { surfacesCustomizations } from './customizations/surfaces';
import { colorSchemes, typography, shadows, shape } from './themePrimitives';

function AppTheme(props) {
  const { children, disableCustomTheme, themeComponents } = props;
  const theme = React.useMemo(() => {
    if (disableCustomTheme) return {};
    const base = createTheme({
      palette: {
        mode: 'dark',
        ...colorSchemes.dark.palette,
      },
      typography: {
        ...typography,
        fontFamily: '"Nunito Sans Variable", sans-serif',
        h1: { ...typography.h1, fontFamily: '"Nunito Sans Variable", sans-serif', fontWeight: 750 },
        h2: { ...typography.h2, fontFamily: '"Nunito Sans Variable", sans-serif', fontWeight: 750 },
        h3: { ...typography.h3, fontFamily: '"Nunito Sans Variable", sans-serif', fontWeight: 700 },
        h4: { ...typography.h4, fontFamily: '"Nunito Sans Variable", sans-serif', fontWeight: 700 },
      },
      shadows,
      shape,
      components: {
        ...inputsCustomizations,
        ...dataDisplayCustomizations,
        ...feedbackCustomizations,
        ...navigationCustomizations,
        ...surfacesCustomizations,
        ...themeComponents,
      },
    });

    return responsiveFontSizes(base);
  }, [disableCustomTheme, themeComponents]);
  if (disableCustomTheme) {
    return <React.Fragment>{children}</React.Fragment>;
  }
  return (
    <ThemeProvider theme={theme}>
      {children}
    </ThemeProvider>
  );
}

AppTheme.propTypes = {
  children: PropTypes.node,
  /**
   * This is for the docs site. You can ignore it or remove it.
   */
  disableCustomTheme: PropTypes.bool,
  themeComponents: PropTypes.object,
};

export default AppTheme;
