import { useCallback, useEffect, useState } from "react";
import api, { getApiError } from "../services/api";

export default function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      const { data } = await api.get("/api/tasks");
      setTasks(data.data);
      setError("");
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const retry = useCallback(() => {
    setLoading(true);
    loadTasks();
  }, [loadTasks]);

  return { tasks, loading, error, loadTasks, retry };
}
