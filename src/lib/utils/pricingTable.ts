import type { PricingType } from "../../types/index";

export function buildPricingTable(plans: PricingType[]) {
  const labels = [...new Set(plans.flatMap((plan) =>
    (plan.features || []).map((feature) => feature.value),
  ))];
  return {
    title: "Example plan comparison",
    features: [
      { name: "Monthly Price", key: "price" },
      ...labels.map((name, index) => ({ name, key: `feature-${index}` })),
    ],
    plans: plans.map((plan) => ({
      name: plan.name,
      highlighted: plan.highlighted,
      features: [
        {
          key: "price",
          value: plan.price
            ? `${plan.price.monthly.prefix || ""}${plan.price.monthly.number}${plan.price.monthly.suffix || ""}`
            : "—",
        },
        ...labels.map((label, index) => ({
          key: `feature-${index}`,
          value: plan.features?.some((feature) => feature.value === label && feature.include) ? "check" : "minus",
        })),
      ],
    })),
  };
}
