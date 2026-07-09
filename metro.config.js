// Learn more: https://docs.expo.dev/guides/customizing-metro/
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// @supabase/supabase-js (v2.110+) does an optional dynamic import of
// "@opentelemetry/api" for telemetry. Metro resolves dynamic imports
// statically and fails on web because the package isn't installed.
// Stub it to an empty module — Supabase guards with
// `if (!otel.propagation || !otel.context) return null`, so it just
// skips telemetry when the module is empty. No runtime impact.
const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@opentelemetry/api') {
    return { type: 'empty' };
  }
  return (originalResolveRequest ?? context.resolveRequest)(
    context,
    moduleName,
    platform
  );
};

module.exports = config;
