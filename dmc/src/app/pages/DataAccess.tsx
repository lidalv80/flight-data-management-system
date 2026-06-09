import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Checkbox } from "../components/ui/checkbox";
import { Upload, Download, Search, ChevronLeft, ChevronRight, Trash2, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

interface FlightRecord {
  id: number;
  airline: string;
  aircraftType: string;
  registration: string;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  flightType: string;
  flightTime: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  segments: number;
  processingProgress: number;
  processingStatus: string;
  uploadTime: string;
}

// 生成20条模拟航班数据
const generateFlightData = (): FlightRecord[] => {
  const airlines = ["CCA", "CSC", "CHH", "CES", "CSN", "CXA"];
  const aircraftTypes = ["A319", "A320", "A321"];
  const registrations = ["B-8948", "B-8949", "B-8950", "B-8951", "B-8952", "B-8953", "B-8954", "B-8955"];
  const airports = ["CTU", "PEK", "PVG", "CAN", "SZX", "HGH", "XIY", "CKG"];
  const flightTypes = ["国内", "国际", "地区"];
  const processingStatuses = ["已完成", "处理中", "待处理", "异常"];

  return Array.from({ length: 20 }, (_, index) => {
    const depAirport = airports[Math.floor(Math.random() * airports.length)];
    let arrAirport = airports[Math.floor(Math.random() * airports.length)];
    while (arrAirport === depAirport) {
      arrAirport = airports[Math.floor(Math.random() * airports.length)];
    }

    return {
      id: index + 1,
      airline: airlines[Math.floor(Math.random() * airlines.length)],
      aircraftType: aircraftTypes[Math.floor(Math.random() * aircraftTypes.length)],
      registration: registrations[Math.floor(Math.random() * registrations.length)],
      flightNumber: `CA${String(Math.floor(Math.random() * 9000) + 1000)}`,
      departureAirport: depAirport,
      arrivalAirport: arrAirport,
      flightType: flightTypes[Math.floor(Math.random() * flightTypes.length)],
      flightTime: `2025-11-22 ${String(6 + Math.floor(Math.random() * 12)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
      fileName: `QAR-B-${registrations[Math.floor(Math.random() * registrations.length)]}_20251122${String(Math.floor(Math.random() * 999999)).padStart(6, '0')}.txt`,
      fileType: "DAR",
      fileSize: Math.floor(Math.random() * 10000) + 1000,
      segments: Math.floor(Math.random() * 3) + 1,
      processingProgress: Math.floor(Math.random() * 101),
      processingStatus: processingStatuses[Math.floor(Math.random() * processingStatuses.length)],
      uploadTime: `2025-11-22 ${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`
    };
  });
};

export default function DataAccess() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [aircraftFilter, setAircraftFilter] = useState("all");
  const [dataTypeFilter, setDataTypeFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const itemsPerPage = 10;
  const flightData = generateFlightData();

  // 计算分页
  const totalPages = Math.ceil(flightData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = flightData.slice(startIndex, endIndex);

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  const handleViewDetail = (record: FlightRecord) => {
    navigate("/data-access/detail", { state: { record } });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(currentData.map(record => record.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
    }
  };

  const handleBatchDelete = () => {
    if (selectedIds.length === 0) {
      alert('请选择要删除的记录');
      return;
    }
    const confirmDelete = confirm(`确定要删除选中的 ${selectedIds.length} 条记录吗？`);
    if (confirmDelete) {
      // 这里实现删除逻辑
      setSelectedIds([]);
      alert('删除成功');
    }
  };

  const handleBatchRecode = () => {
    if (selectedIds.length === 0) {
      alert('请选择要重新译码的记录');
      return;
    }
    alert(`开始重新译码 ${selectedIds.length} 条记录`);
  };

  return (
    <div className="space-y-4">
      <Card className="p-6 bg-white border-gray-200">
            {/* 筛选控件区域 */}
            <div className="flex flex-wrap gap-3 mb-6">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">文件名:</span>
                <Input
                  placeholder="搜索文件名"
                  className="w-48 bg-white border-gray-300"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">文件信息:</span>
                <Select value={aircraftFilter} onValueChange={setAircraftFilter}>
                  <SelectTrigger className="w-40 bg-white border-gray-300">
                    <SelectValue placeholder="全部机型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部机型</SelectItem>
                    <SelectItem value="A319">A319</SelectItem>
                    <SelectItem value="A320">A320</SelectItem>
                    <SelectItem value="A321">A321</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">上传时间:</span>
                <Select value={dataTypeFilter} onValueChange={setDataTypeFilter}>
                  <SelectTrigger className="w-40 bg-white border-gray-300">
                    <SelectValue placeholder="全部时间" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部时间</SelectItem>
                    <SelectItem value="today">今天</SelectItem>
                    <SelectItem value="week">本周</SelectItem>
                    <SelectItem value="month">本月</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 ml-auto">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Search className="h-4 w-4 mr-2" />
                  查询
                </Button>
                <Button
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => navigate("/data-access/upload")}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  上传
                </Button>
                <Button
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={handleBatchRecode}
                  disabled={selectedIds.length === 0}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  重新译码
                </Button>
                <Button
                  size="sm"
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={handleBatchDelete}
                  disabled={selectedIds.length === 0}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  删除
                </Button>
              </div>
            </div>

            {/* 数据表格 */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableHead className="text-gray-700 text-center w-12">
                      <Checkbox
                        checked={currentData.length > 0 && selectedIds.length === currentData.length}
                        onCheckedChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead className="text-gray-700 text-center w-16">序号</TableHead>
                    <TableHead className="text-gray-700 text-center">航司</TableHead>
                    <TableHead className="text-gray-700 text-center">机型</TableHead>
                    <TableHead className="text-gray-700 text-center">注册号</TableHead>
                    <TableHead className="text-gray-700 text-center">航班号</TableHead>
                    <TableHead className="text-gray-700 text-center">起飞</TableHead>
                    <TableHead className="text-gray-700 text-center">降落</TableHead>
                    <TableHead className="text-gray-700 text-center">航班类型</TableHead>
                    <TableHead className="text-gray-700 text-center min-w-[180px]">航班时间</TableHead>
                    <TableHead className="text-gray-700 text-center min-w-[280px]">文件名称</TableHead>
                    <TableHead className="text-gray-700 text-center">文件类型</TableHead>
                    <TableHead className="text-gray-700 text-center">大小</TableHead>
                    <TableHead className="text-gray-700 text-center">航段数</TableHead>
                    <TableHead className="text-gray-700 text-center">处理进度</TableHead>
                    <TableHead className="text-gray-700 text-center">处理状态</TableHead>
                    <TableHead className="text-gray-700 text-center min-w-[180px]">上传时间</TableHead>
                    <TableHead className="text-gray-700 text-center">详情</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentData.map((record) => (
                    <TableRow key={record.id} className="border-gray-200 hover:bg-gray-50">
                      <TableCell className="text-center">
                        <Checkbox
                          checked={selectedIds.includes(record.id)}
                          onCheckedChange={(checked) => handleSelectOne(record.id, checked as boolean)}
                        />
                      </TableCell>
                      <TableCell className="text-gray-700 text-center">{record.id}</TableCell>
                      <TableCell className="text-gray-700 text-center">{record.airline}</TableCell>
                      <TableCell className="text-gray-700 text-center">{record.aircraftType}</TableCell>
                      <TableCell className="text-blue-600 text-center">{record.registration}</TableCell>
                      <TableCell className="text-gray-700 text-center">{record.flightNumber}</TableCell>
                      <TableCell className="text-gray-700 text-center">{record.departureAirport}</TableCell>
                      <TableCell className="text-gray-700 text-center">{record.arrivalAirport}</TableCell>
                      <TableCell className="text-gray-700 text-center">{record.flightType}</TableCell>
                      <TableCell className="text-gray-700 text-center text-sm">{record.flightTime}</TableCell>
                      <TableCell className="text-gray-700 text-center text-sm">{record.fileName}</TableCell>
                      <TableCell className="text-gray-700 text-center">{record.fileType}</TableCell>
                      <TableCell className="text-gray-700 text-center">{record.fileSize} KB</TableCell>
                      <TableCell className="text-gray-700 text-center">{record.segments}</TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center gap-2 justify-center">
                          <div className="flex-1 bg-gray-200 rounded-full h-2 min-w-[60px]">
                            <div
                              className={`h-2 rounded-full ${
                                record.processingProgress === 100 ? 'bg-green-500' :
                                record.processingProgress > 50 ? 'bg-blue-500' : 'bg-yellow-500'
                              }`}
                              style={{ width: `${record.processingProgress}%` }}
                            />
                          </div>
                          <span className="text-gray-700 text-xs min-w-[35px]">{record.processingProgress}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs ${
                          record.processingStatus === '已完成' ? 'bg-green-100 text-green-700' :
                          record.processingStatus === '处理中' ? 'bg-blue-100 text-blue-700' :
                          record.processingStatus === '待处理' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {record.processingStatus}
                        </span>
                      </TableCell>
                      <TableCell className="text-gray-700 text-center text-sm">{record.uploadTime}</TableCell>
                      <TableCell className="text-center">
                        <button
                          className="text-blue-600 hover:text-blue-700 text-sm underline"
                          onClick={() => handleViewDetail(record)}
                        >
                          查看
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* 分页控件 */}
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-gray-600">
                显示第 {startIndex + 1} 到 {Math.min(endIndex, flightData.length)} 条，共 {flightData.length} 条记录
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                  className="disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  上一页
                </Button>
                <div className="text-sm text-gray-700">
                  第 {currentPage} / {totalPages} 页
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  下一页
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </Card>
    </div>
  );
}
