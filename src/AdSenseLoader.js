import React from 'react';

const ADSENSE_CLIENT = process.env.REACT_APP_ADSENSE_CLIENT;

export default function AdSenseLoader() {
  React.useEffect(() => {
    if (!ADSENSE_CLIENT || document.querySelector('script[data-adsense-client]')) return undefined;

    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT)}`;
    script.dataset.adsenseClient = ADSENSE_CLIENT;
    document.head.appendChild(script);

    return () => script.remove();
  }, []);

  return null;
}
