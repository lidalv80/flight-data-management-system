import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLog } from "../../context/LogContext";
import { Upload, Search, ChevronLeft, ChevronRight, Trash2, RefreshCw } from "lucide-react";

import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Checkbox } from "../../components/ui/checkbox";
import { useDmc } from "../../context/DmcContext";

export default function DataAccess() {
  const navigate = useNavigate();
  const { acquisitionRows, setAcquisitionRows } = useDmc();
  const { user, isAdmin } = useAuth();
  const { addDataAccessLog, addSystemLog } = useLog();

  useEffect(() => {
    if (user) addDataAccessLog(user.name, "浏览DMC数据源接入列表", "");
  }, [user, addDataAccessLog]);

  const canWrite = isAdmin();
  const notifyReadOnly = () => alert("仅系统管理员可上传、删除或触发重新译码");

  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [aircraftFilter, setAircraftFilter] = useState("all");
  const [dataTypeFilter, setDataTypeFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);

  const itemsPerPage = 10;

  const filteredData = useMemo(() => {
    return acquisitionRows.filter((r) => {
      if (searchTerm && !String(r.fileName || "").toLowerCase().includes(searchTerm.toLowerCase())) return false;
      if (aircraftFilter !== "all" && r.aircraftType !== aircraftFilter) return false;
      // dataTypeFilter 在 dmc 模板里其实是时间，这里先做占位，不影响主流程
      if (dataTypeFilter !== "all") return true;
      return true;
    });
  }, [acquisitionRows, searchTerm, aircraftFilter, dataTypeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredData.slice(startIndex, endIndex);

  const handlePreviousPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));

  const handleViewDetail = (record) => {
    navigate("/data-acquisition/detail", { state: { record } });
  };

  const handleSelectAll = (checked) => {
    if (!canWrite) return;
    if (checked) setSelectedIds(currentData.map((r) => r.id));
    else setSelectedIds([]);
  };

  const handleSelectOne = (id, checked) => {
    if (!canWrite) return;
    if (checked) setSelectedIds((prev) => [...prev, id]);
    else setSelectedIds((prev) => prev.filter((x) => x !== id));
  };

  const handleBatchDelete = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (selectedIds.length === 0) {
      alert("请选择要删除的记录");
      return;
    }
    if (confirm(`确定要删除选中的 ${selectedIds.length} 条记录吗？`)) {
      const deleting = acquisitionRows.filter((r) => selectedIds.includes(r.id));
      const deletingNames = deleting
        .map((r) => String(r.fileName || r.id))
        .slice(0, 10)
        .join("、");
      try {
        setAcquisitionRows((prev) => prev.filter((r) => !selectedIds.includes(r.id)));
        setSelectedIds([]);
        if (user) {
          addDataAccessLog(
            user.name,
            "删除DMC数据源接入记录",
            `批量删除 ${selectedIds.length} 条；示例：${deletingNames}${deleting.length > 10 ? "…" : ""}`
          );
        }
      } catch (e) {
        addSystemLog("exception", `删除DMC数据源接入记录失败：${String(e?.message || e)}`);
        throw e;
      }
    }
  };

  const handleBatchRecode = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (selectedIds.length === 0) {
      alert("请选择要重新译码的记录");
      return;
    }
    alert(`开始重新译码 ${selectedIds.length} 条记录（mock）`);
  };

  return (
    <div className="space-y-4">
      <Card className="p-6 bg-white border-gray-200">
        {!canWrite && (
          <p className="mb-4 mx-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            当前为只读：可查询、查看详情；上传、批量删除与重新译码仅系统管理员可用。
          </p>
        )}
        <div className="flex flex-wrap gap-4 mb-6 px-2 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">文件名:</span>
            <Input
              placeholder="搜索文件名"
              className="w-48 bg-white border-gray-300"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">机型:</span>
            <Select value={aircraftFilter} onValueChange={(v) => { setAircraftFilter(v); setCurrentPage(1); }}>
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
            <Select value={dataTypeFilter} onValueChange={(v) => { setDataTypeFilter(v); setCurrentPage(1); }}>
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

          <div className="flex gap-3 ml-auto pl-2">
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white !px-5 has-[>svg]:!px-5">
              <Search className="h-4 w-4 mr-2" />
              查询
            </Button>
            <Button
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white !px-5 has-[>svg]:!px-5"
              disabled={!canWrite}
              title={!canWrite ? "仅系统管理员可上传" : undefined}
              onClick={() => navigate("/data-acquisition/upload")}
            >
              <Upload className="h-4 w-4 mr-2" />
              上传
            </Button>
            <Button
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white !px-5 has-[>svg]:!px-5"
              onClick={handleBatchRecode}
              disabled={selectedIds.length === 0 || !canWrite}
              title={!canWrite ? "仅系统管理员可操作" : undefined}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              重新译码
            </Button>
            <Button
              size="sm"
              className="bg-red-600 hover:bg-red-700 text-white !px-5 has-[>svg]:!px-5"
              onClick={handleBatchDelete}
              disabled={selectedIds.length === 0 || !canWrite}
              title={!canWrite ? "仅系统管理员可删除" : undefined}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              删除
            </Button>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50 [&_th]:!h-auto [&_th]:!px-3 [&_th]:!py-3 [&_th]:text-[13px] [&_th]:font-medium [&_th]:leading-normal">
              <TableRow className="border-gray-200 hover:bg-gray-50">
                <TableHead className="text-gray-700 text-center w-12">
                  <Checkbox
                    disabled={!canWrite}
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
            <TableBody className="text-[13px] [&_td]:!px-3 [&_td]:!py-3 [&_td]:leading-normal">
              {currentData.map((record) => (
                <TableRow key={record.id} className="border-gray-200 hover:bg-gray-50">
                  <TableCell className="text-center">
                    <Checkbox
                      disabled={!canWrite}
                      checked={selectedIds.includes(record.id)}
                      onCheckedChange={(checked) => handleSelectOne(record.id, Boolean(checked))}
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
                  <TableCell className="text-gray-700 text-center">{record.flightTime}</TableCell>
                  <TableCell className="text-gray-700 text-center">{record.fileName}</TableCell>
                  <TableCell className="text-gray-700 text-center">{record.fileType}</TableCell>
                  <TableCell className="text-gray-700 text-center">{record.fileSize}</TableCell>
                  <TableCell className="text-gray-700 text-center">{record.segments}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center gap-2 justify-center">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 min-w-[60px]">
                        <div
                          className="h-2 rounded-full bg-green-500"
                          style={{ width: `${record.processingProgress}%` }}
                        />
                      </div>
                      <span className="text-gray-700 text-xs min-w-[35px]">{record.processingProgress}%</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-green-100 text-green-700">
                      {record.processingStatus}
                    </span>
                  </TableCell>
                  <TableCell className="text-gray-700 text-center">{record.uploadTime}</TableCell>
                  <TableCell className="text-center">
                    <button
                      type="button"
                      className="text-blue-600 hover:text-blue-700 text-[13px] underline"
                      onClick={() => handleViewDetail(record)}
                    >
                      查看
                    </button>
                  </TableCell>
                </TableRow>
              ))}
              {currentData.length === 0 && (
                <TableRow>
                  <TableCell colSpan={18} className="text-center text-gray-500 py-10">
                    暂无数据
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between mt-4 px-2 pb-1">
          <div className="text-sm text-gray-600 pl-1">
            显示第 {filteredData.length === 0 ? 0 : startIndex + 1} 到 {Math.min(endIndex, filteredData.length)} 条，共 {filteredData.length} 条记录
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

