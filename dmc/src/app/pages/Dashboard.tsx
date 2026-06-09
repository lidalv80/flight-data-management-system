import { Card } from "../components/ui/card";
import { Database, FileSearch, Gauge, Activity, AlertCircle, CheckCircle } from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const statsData = [
  { icon: Database, label: "数据接入总量", value: "12,458", change: "+12.5%", color: "bg-blue-500" },
  { icon: FileSearch, label: "解析成功率", value: "98.7%", change: "+2.3%", color: "bg-green-500" },
  { icon: Gauge, label: "仪表驱动数", value: "11", change: "0%", color: "bg-purple-500" },
  { icon: Activity, label: "系统在线率", value: "99.9%", change: "+0.1%", color: "bg-orange-500" },
];

const dataFlowData = [
  { time: "00:00", 接入: 234, 解析: 230, 驱动: 228 },
  { time: "04:00", 接入: 189, 解析: 185, 驱动: 183 },
  { time: "08:00", 接入: 445, 解析: 441, 驱动: 438 },
  { time: "12:00", 接入: 523, 解析: 518, 驱动: 515 },
  { time: "16:00", 接入: 498, 解析: 493, 驱动: 490 },
  { time: "20:00", 接入: 356, 解析: 352, 驱动: 349 },
];

const systemStatusData = [
  { name: "ENGINE", status: "正常", value: 100 },
  { name: "BLEED", status: "正常", value: 100 },
  { name: "ELEC", status: "警告", value: 85 },
  { name: "HYD", status: "正常", value: 100 },
  { name: "FUEL", status: "正常", value: 100 },
  { name: "APU", status: "正常", value: 100 },
];

const recentLogs = [
  { time: "14:32:15", type: "success", message: "DMC数据接入成功，批次号：20260317-1432" },
  { time: "14:30:42", type: "warning", message: "ELEC仪表参数异常，LABEL 275 SDI 0" },
  { time: "14:28:19", type: "success", message: "数据解析配置更新完成，版本：v2.3.1" },
  { time: "14:25:33", type: "info", message: "用户admin登录系统" },
  { time: "14:20:08", type: "success", message: "数据同步完成，共12458条记录" },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-green-600 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Data Flow Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">24小时数据流量趋势</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={dataFlowData}>
              <defs>
                <linearGradient id="colorAccess" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorParse" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorDrive" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="接入" stroke="#3b82f6" fillOpacity={1} fill="url(#colorAccess)" />
              <Area type="monotone" dataKey="解析" stroke="#10b981" fillOpacity={1} fill="url(#colorParse)" />
              <Area type="monotone" dataKey="驱动" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorDrive)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* System Status Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">仪表系统状态监控</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={systemStatusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent Logs */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">实时运行日志</h3>
        <div className="space-y-3">
          {recentLogs.map((log, index) => (
            <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              {log.type === "success" && <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />}
              {log.type === "warning" && <AlertCircle className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />}
              {log.type === "info" && <Activity className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900">{log.message}</p>
                <p className="text-xs text-gray-500 mt-1">{log.time}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
