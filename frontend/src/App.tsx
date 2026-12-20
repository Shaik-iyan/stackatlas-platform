import { useEffect, useState } from "react";
import { checkBackendHealth } from  "./services/healthServices"

function App() {
  const [status, setStatus] = useState("Checking backend...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const data = await checkBackendHealth();

        if (data.success) {
          setStatus("Backend Connected Successfully");
        } else {
          setStatus("Backend returned an unsuccessful response");
        }
      } catch (error) {
        console.error("Backend connection error:", error);
        setStatus("Backend Connection Failed");
      } finally {
        setLoading(false);
      }
    };

    checkConnection();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-indigo-400">
          StackAtlas
        </h1>

        <p className="mt-3 text-slate-400">
          Developer Platform
        </p>

        <div className="mt-8 rounded-xl border border-slate-700 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold">
            Backend Connection
          </h2>

          <p className="mt-3 text-sm text-slate-300">
            {loading ? "Checking..." : status}
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;