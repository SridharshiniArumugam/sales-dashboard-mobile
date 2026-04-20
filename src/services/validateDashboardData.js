export const validateDashboardData = (response) => {
  if (!response || !Array.isArray(response.data)) {
    console.error("Invalid response: data missing");
    return false;
  }

  for (const regionBlock of response.data) {
    if (!regionBlock.region || !Array.isArray(regionBlock.records)) {
      console.error("Invalid region block:", regionBlock);
      return false;
    }

    for (const record of regionBlock.records) {
      if (
        !record.period ||
        !record.period.month ||
        typeof record.metrics?.revenue !== "number" ||
        typeof record.metrics?.forecast !== "number"
      ) {
        console.error("Invalid record:", record);
        return false;
      }
    }
  }

  return true;
};