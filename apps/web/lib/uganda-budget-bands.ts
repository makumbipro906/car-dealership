export const ugandaBudgetBands = [
  {
    id: "under-13m",
    label: "Under UGX 13M",
    caption: "A lower-budget starting point",
    minPrice: 0,
    maxPrice: 12_999_999,
  },
  {
    id: "13m-28m",
    label: "UGX 13M–28M",
    caption: "Budget-conscious options",
    minPrice: 13_000_000,
    maxPrice: 27_999_999,
  },
  {
    id: "28m-69m",
    label: "UGX 28M–69M",
    caption: "A broad local-market band",
    minPrice: 28_000_000,
    maxPrice: 68_999_999,
  },
  {
    id: "69m-plus",
    label: "UGX 69M+",
    caption: "Higher budgets and 4x4s",
    minPrice: 69_000_000,
    maxPrice: 0,
  },
] as const
