export const transformDashboardData = (apiResponse) => {
  const result = [];

  apiResponse.data.forEach((regionBlock) => {
    regionBlock.records.forEach((record) => {
      result.push({
        region: regionBlock.region,
        month: record.period.month,
        year: record.period.year,
        revenue: record.metrics.revenue,
        forecast: record.metrics.forecast,
        variance: record.metrics.forecast - record.metrics.revenue,
      });
    });
  });

  return result;
};
