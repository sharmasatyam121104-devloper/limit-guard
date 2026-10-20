import { BarChart2, ShieldAlert, Clock } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import clientCatchError from "../../utils/clientCatchError";
import httpRequest from "../../utils/httpRequest";
import type { UsageDataItem } from "../../interfaces/usage.interface";
import UsageSkeleton from "../../components/skeletons/UsageSkeleton";

const Usage = () => {
  const [usageData, setUsagedata] = useState<UsageDataItem[]>([]);
  const [loading, setLoading] = useState(true);

const getTopEndpoints = (usageData: UsageDataItem[]) => {
  const endpoints = new Set(
    usageData.map((item) =>item.endpointName)
  );

  const endPointData = Array.from(endpoints).map((endpoint) => {
    const data = usageData
      .filter((item) => item.endpointName === endpoint)
      .map((item) => ({
        status: item.status,
        statusCode: item.statusCode,
        latency: typeof item.latency === "number" ? item.latency : null,
      }));

    return {
      path: endpoint,
      count: data.length,
      data,
    };
  });

  endPointData.sort((a, b) => b.count - a.count);
  return endPointData;
};


const topEndpointsData = useMemo(() => {
  return getTopEndpoints(usageData);
}, [usageData]);


const avgLatency = useMemo(() => {
  const latencies = topEndpointsData
    .flatMap((item) => item.data)
    .map((item) => item.latency)
    .filter((latency): latency is number => typeof latency === "number");

  if (latencies.length === 0) return 0;

  return Math.round(
    latencies.reduce((acc, latency) => acc + latency, 0) / latencies.length
  );
}, [topEndpointsData]);

const maxEndpointCount = useMemo(
  () => Math.max(...topEndpointsData.map((item) => item.count), 1),
  [topEndpointsData]
);



  const stats = [
    { title: "Total Requests", value: topEndpointsData.reduce((acc, curr) => acc + curr.count, 0), icon: BarChart2, color: "text-indigo-600" },
    { title: "Blocked Requests", value: topEndpointsData.reduce((acc, curr) => acc + curr.data.filter((item) => item.status === "Failed").length, 0), icon: ShieldAlert, color: "text-red-500" },
    { title: "Avg Latency", value: `${avgLatency}ms`, icon: Clock, color: "text-emerald-500" },
  ];
  

  useEffect(() => {
    let cancelled = false;

    const fetchUsages = async () => {
      try {
        setLoading(true);
        const { data } = await httpRequest.get("/usage");
        if (!cancelled) setUsagedata(data.data);
      }
      catch (error) {
        if (!cancelled) clientCatchError(error);
      }
      finally{
        if (!cancelled) setLoading(false);
      }
    }

    fetchUsages();

    return () => {
      cancelled = true;
    };
  },[]);

  if(loading) return <UsageSkeleton/>


  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">API Usage Analytics</h1>
        <p className="text-sm text-gray-500">Monitor your request patterns and performance</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-2xl bg-gray-50 ${stat.color}`}>
                <stat.icon size={24} />
              </div>
            </div>
            <p className="text-sm text-gray-500 font-medium">{stat.title}</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Detailed Table / List Section */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">Top Endpoints</h3>
        </div>
        <div className="p-6 space-y-6">
          {topEndpointsData.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">
              No requests recorded yet. Hit an endpoint from the API Playground.
            </p>
          )}
          {topEndpointsData.map((ep, i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-mono text-gray-700 bg-gray-100 px-2 py-0.5 rounded">{ep.path}</span>
                <span className="font-bold text-gray-900">{ep.count} requests</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div 
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-1000" 
                  style={{ width: `${(ep.count / maxEndpointCount) * 100}%` }} 
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Usage;
