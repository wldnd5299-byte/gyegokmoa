// The order within each group follows questions a reader is likely to ask next.
const topicGroups = [
  ['2027-livelihood-benefit-first-aid', 'food-basic-needs-support', '2026-2027-winter-heating-assistance', '2027-housing-benefit'],
  ['2027-housing-benefit', 'lease-deposit-unreturned-tenant-registration', 'moving-utility-settlement', 'bulky-waste-disposal', 'free-appliance-collection'],
  ['2026-child-allowance', 'multi-child-expressway-toll-discount', '2026-year-end-tax-preview', 'k-pass-everyone-card'],
  ['health-insurance-dependent-eligibility', 'regional-health-insurance-premium', 'unemployment-benefits-voluntary-resignation', 'low-income-national-pension-premium-support', 'health-insurance-out-of-pocket-cap-refund'],
  ['long-term-care-grade-application', 'hwaseong-senior-hearing-aid-walker-support', 'health-insurance-out-of-pocket-cap-refund'],
  ['bathroom-mold-removal', 'wallpaper-mold-removal', 'window-condensation-removal', 'winter-indoor-humidity-control', 'bathroom-drain-odor-removal'],
  ['bathroom-drain-odor-removal', 'toilet-clog-guide', 'kitchen-sink-clog-fix', 'washing-machine-cleaning-guide'],
  ['washing-machine-cleaning-guide', 'washing-machine-water-pipe-freeze', 'air-conditioner-odor-guide', 'free-appliance-collection'],
  ['broccoli-washing', 'blueberry-washing', 'onion-storage', 'stainless-polishing-removal'],
  ['long-term-car-parking', 'winter-car-battery-discharge', 'winter-tire-pressure', 'car-windshield-frost-removal', 'car-heater-smell'],
  ['water-pipe-freeze-prevention', 'boiler-freeze-prevention', 'boiler-hot-water-not-working', 'washing-machine-water-pipe-freeze'],
  ['winter-heating-cost-saving', 'heating-on-but-house-cold', 'boiler-hot-water-not-working', 'winter-indoor-humidity-control', 'window-condensation-removal', '2026-2027-winter-heating-assistance'],
  ['moving-utility-settlement', 'wifi-connection-troubleshooting'],
];

export function relatedArticleSlugs(current: string, stored: unknown): string[] {
  const saved = Array.isArray(stored) ? stored.flatMap(item => {
    const slug = typeof item === 'string' ? item : item?.slug;
    return typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim())
      ? [slug.trim()]
      : [];
  }) : [];
  const nearby = topicGroups.filter(group => group.includes(current)).flat();
  return [...new Set([...saved, ...nearby])].filter(slug => slug !== current).slice(0, 8);
}
