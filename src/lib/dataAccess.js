/**
 * Firebase cost-optimization patterns (mirrored in local demo store).
 *
 * Rule 1: Realtime only for orders, kitchen, service requests.
 * Rule 2: Menu cached locally; refresh when menuVersion changes.
 * Rule 5: Daily analytics as single summary doc per day.
 * Rule 10: Pagination — 20 records per page default.
 */

export const PAGE_SIZE = 20;

export const REALTIME_CHANNELS = ["orders", "kitchen", "service_requests"];

export const paginate = (items, page = 1, pageSize = PAGE_SIZE) => {
  const start = (page - 1) * pageSize;
  return {
    data: items.slice(start, start + pageSize),
    page,
    pageSize,
    total: items.length,
    totalPages: Math.ceil(items.length / pageSize) || 1,
  };
};
