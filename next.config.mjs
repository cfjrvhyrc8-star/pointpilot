import { PHASE_PRODUCTION_BUILD } from 'next/constants.js';
import { checkReleaseConfig } from './lib/release-config.js';

// Keep the development badge clear of the fixed mobile navigation.
export default function nextConfig(phase) {
  if (phase === PHASE_PRODUCTION_BUILD && process.env.VERCEL_ENV === 'production') {
    const issues = checkReleaseConfig(process.env);
    if (issues.length) throw new Error(issues.join('\n'));
  }
  return {reactStrictMode:true,devIndicators:false};
}
