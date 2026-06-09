import { useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLog } from "../../context/LogContext";
import { ArrowLeft, Search } from "lucide-react";

import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { useDmc } from "../../context/DmcContext";
import { getDecodedFlightsForRecord, getProcessLogForRecord } from "../../data/mockDataAcquisition";

/** 将 DMC数据源接入详情中的译码航段映射为数据可视化页所需的航班对象 */
function buildVisualizationFlightFromSegment(record, segment) {
  let depAirport = "-";
  let arrAirport = "-";
  const route = String(segment.route || "");
  const m = route.match(/^(.+?)\s*[-–]\s*(.+)$/);
  if (m) {
    depAirport = m[1].trim();
    arrAirport = m[2].trim();
  }
  const date =
    String(segment.flightDateUtc || record?.flightTime || "").slice(0, 10) || undefined;
  return {
    flightNo: record?.flightNumber || record?.__raw?.flightNo || String(segment.matchedFlight ?? "—"),
    aircraftNo: segment.regNo,
    tailNo: segment.regNo,
    model: record?.aircraftType || record?.__raw?.model,
    depAirport,
    arrAirport,
    date,
    sourceFileName: segment.fileName,
    decodedSegmentId: segment.id,
    decodeLibraryName: segment.decodeLibraryName,
    decodeVersion: segment.decodeVersion,
    engineType: segment.engineType,
  };
}

export default function DataAccessDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const { acquisitionRows } = useDmc();
  const { user, isAdmin } = useAuth();
  const { addDataAccessLog } = useLog();

  useEffect(() => {
    if (user) addDataAccessLog(user.name, "查看DMC数据源接入详情", location.state?.record?.fileName || "");
  }, [user, addDataAccessLog, location.state?.record?.fileName]);

  const canWrite = isAdmin();

  const recordFromState = location.state?.record;
  const record = useMemo(() => {
    if (recordFromState) return recordFromState;
    // 回退：如果 state 丢了，尝试从 store 找第一条（保证页面不白屏）
    return acquisitionRows[0] ?? null;
  }, [recordFromState, acquisitionRows]);

  const decodedFlights = useMemo(() => {
    // 复用现系统数据（mockDataAcquisition）生成航段/日志
    const raw = record?.__raw ?? {
      id: record?.id,
      regNo: record?.registration,
      segments: record?.segments,
      fileName: record?.fileName,
      flightDate: String(record?.flightTime || "").slice(0, 10),
    };
    return getDecodedFlightsForRecord(raw);
  }, [record]);

  const processLog = useMemo(() => getProcessLogForRecord(), []);

  if (!record) {
    return (
      <div className="p-6">
        <Button onClick={() => navigate("/data-acquisition")} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
        <Card className="p-6">
          <p className="text-center text-gray-500">未找到记录详情</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center gap-4">
        <Button onClick={() => navigate("/data-acquisition")} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
        <h2 className="text-xl text-gray-800">数据详情</h2>
      </div>

      <Card className="p-6 bg-white border-gray-200">
        <div className="mb-6 w-full">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-gray-600">上传: #{record.id}</div>
            <Button
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white !px-5 has-[>svg]:!px-5"
              disabled={!canWrite}
              title={!canWrite ? "仅系统管理员可重新译码" : undefined}
              onClick={() => {
                if (!canWrite) {
                  alert("仅系统管理员可重新译码");
                  return;
                }
                alert("重新译码（mock）");
              }}
            >
              重新译码
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-x-8 gap-y-4 text-sm w-full">
            <div>
              <span className="text-gray-600">上传日期(PEK): </span>
              <span className="text-gray-900">{record.uploadTime}</span>
            </div>
            <div>
              <span className="text-gray-600">航段数: </span>
              <span className="text-gray-900">{record.segments}</span>
            </div>
            <div>
              <span className="text-gray-600">起落数: </span>
              <span className="text-gray-900">{record.segments * 2}</span>
            </div>

            <div>
              <span className="text-gray-600">处理耗时: </span>
              <span className="text-gray-900">00:00:03</span>
            </div>
            <div>
              <span className="text-gray-600">状态: </span>
              <span className="text-gray-900">{record.processingStatus}</span>
            </div>
            <div>
              <span className="text-gray-600">上传文件: </span>
              <span className="text-gray-900">{record.fileName}</span>
            </div>

            <div>
              <span className="text-gray-600">文件类型: </span>
              <span className="text-gray-900">{record.fileType}</span>
            </div>
            <div>
              <span className="text-gray-600">上传人: </span>
              <span className="text-gray-900">{record.__raw?.uploader ?? "online"}</span>
            </div>
            <div>
              <span className="text-gray-600">所属航司: </span>
              <span className="text-gray-900">{record.airline}</span>
            </div>
          </div>
        </div>

        <Tabs defaultValue="flights" className="w-full">
          <TabsList className="grid grid-cols-2 bg-gray-100 border border-gray-300 w-auto">
            <TabsTrigger value="flights" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              航班详情
            </TabsTrigger>
            <TabsTrigger value="logs" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              处理日志
            </TabsTrigger>
          </TabsList>

          <TabsContent value="flights" className="mt-4">
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableHead className="text-gray-700 text-center">序号</TableHead>
                    <TableHead className="text-gray-700 text-center">处理时间PEK</TableHead>
                    <TableHead className="text-gray-700 text-center">航班日期UTC</TableHead>
                    <TableHead className="text-gray-700 text-center">注册号</TableHead>
                    <TableHead className="text-gray-700 text-center">时长</TableHead>
                    <TableHead className="text-gray-700 text-center">起-落</TableHead>
                    <TableHead className="text-gray-700 text-center min-w-[280px]">文件名</TableHead>
                    <TableHead className="text-gray-700 text-center">匹配航班</TableHead>
                    <TableHead className="text-gray-700 text-center">航班类型</TableHead>
                    <TableHead className="text-gray-700 text-center">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {decodedFlights.map((f, idx) => (
                    <TableRow key={f.id} className="border-gray-200 hover:bg-gray-50">
                      <TableCell className="text-gray-700 text-center">{idx + 1}</TableCell>
                      <TableCell className="text-gray-700 text-center text-sm">{f.processTimePek}</TableCell>
                      <TableCell className="text-gray-700 text-center text-sm">{f.flightDateUtc}</TableCell>
                      <TableCell className="text-blue-600 text-center">{f.regNo}</TableCell>
                      <TableCell className="text-gray-700 text-center">{f.duration}</TableCell>
                      <TableCell className="text-gray-700 text-center">{f.route}</TableCell>
                      <TableCell className="text-gray-700 text-center text-sm">{f.fileName}</TableCell>
                      <TableCell className="text-gray-700 text-center">{f.matchedFlight}</TableCell>
                      <TableCell className="text-gray-700 text-center">{f.flightType}</TableCell>
                      <TableCell className="text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 hover:text-blue-700 hover:bg-gray-100 h-8 gap-1 px-2"
                          onClick={() => {
                            const flight = buildVisualizationFlightFromSegment(record, f);
                            navigate("/data-visualization", { state: { flight } });
                          }}
                        >
                          <Search className="h-4 w-4 shrink-0" />
                          <span className="text-sm">查看详情</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="logs" className="mt-4">
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableHead className="text-gray-700 text-center">序号</TableHead>
                    <TableHead className="text-gray-700 text-center">级别</TableHead>
                    <TableHead className="text-gray-700 text-center">时间</TableHead>
                    <TableHead className="text-gray-700">详情</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {processLog.map((log, idx) => (
                    <TableRow key={idx} className="border-gray-200 hover:bg-gray-50">
                      <TableCell className="text-gray-700 text-center">{idx + 1}</TableCell>
                      <TableCell className="text-gray-700 text-center">{log.level}</TableCell>
                      <TableCell className="text-gray-700 text-center">{log.time}</TableCell>
                      <TableCell className="text-gray-700">{log.msg}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}

