import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  poweredByHeader: false,
  allowedDevOrigins: ['192.168.1.38'],
};

export default config;
