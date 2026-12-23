import type { Dict } from "@/i18n/dictionaries";
import type { FilterLabels } from "@/components/FilterBar";

export const filterLabels = (d: Dict, search?: string): FilterLabels => ({
  filters: d.v5.filters,
  show: d.v5.showN,
  clear: d.common.clear,
  all: d.common.all,
  allCountries: d.v4.all_countries,
  close: d.nav.close,
  search: search ?? d.common.searchPlaceholder,
});
