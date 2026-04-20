import { useEffect, useState } from "react";
import { api } from "../services/api";
import { transformDashboardData } from "../services/transformDashboardData";

export const useDashboardData = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api();
        setData(transformDashboardData(response));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
};
