// Official product resources; implementation tooling, not a new SDK entry.
export const TOOLKIT_NAME='Nautilus Toolkit';
export const TOOLKIT_TAGLINE='a home that grows with you.';
export const TOOLKIT_BRAND_ROOT='assets/branding/nautilus-toolkit';
export const TOOLKIT_BRAND_ART='0ae62a3d47ff674863bb679da8ba95c94767adc8';
export const TOOLKIT_RUNTIME_FILES=Object.freeze(['logo.png','emblem.png','provenance.json','NOTICE.md'].map(p=>TOOLKIT_BRAND_ROOT+'/'+p));
export const toolkitPackageFiles=()=>[...TOOLKIT_RUNTIME_FILES,'docs/branding.md'];
