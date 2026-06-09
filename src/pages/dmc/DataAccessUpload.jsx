import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLog } from "../../context/LogContext";
import { Upload, ArrowLeft, X } from "lucide-react";

import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { useDmc } from "../../context/DmcContext";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

function formatFileSize(bytes) {
  if (!bytes) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

export default function DataAccessUpload() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { setAcquisitionRows } = useDmc();
  const { user, isAdmin } = useAuth();
  const { addDataAccessLog, addSystemLog } = useLog();

  useEffect(() => {
    if (user) addDataAccessLog(user.name, "进入DMC数据源接入-上传页", "");
  }, [user, addDataAccessLog]);

  const canWrite = isAdmin();
  const notifyReadOnly = () => alert("仅系统管理员可上传或管理待上传文件");

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const tailNos = useMemo(() => ["B-8685", "B-8686", "B-8948"], []);

  const recentRecords = useMemo(() => {
    return selectedFiles.slice(0, 2).map((f, idx) => ({
      id: Date.now() + idx,
      airline: "CSC",
      aircraftType: "A320",
      registration: tailNos[idx % tailNos.length],
      flightNumber: "3U8718",
      departureAirport: "ZGDW",
      arrivalAirport: "ZUUU",
      flightType: "国内",
      flightTime: new Date().toISOString().replace("T", " ").slice(0, 19),
      fileName: f.name,
      fileType: f.name.split(".").pop()?.toUpperCase?.() || "DMC",
      fileSize: `${Math.round(f.size / 1024)} KB`,
      segments: 1,
      processingProgress: 100,
      processingStatus: "已完成",
      uploadTime: new Date().toISOString().replace("T", " ").slice(0, 19),
    }));
  }, [selectedFiles]);

  const handleFileSelect = () => fileInputRef.current?.click();

  const handleFileChange = (event) => {
    if (!canWrite) {
      notifyReadOnly();
      if (event.target) event.target.value = "";
      return;
    }
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);
      const validFiles = newFiles.filter((f) => f.size <= MAX_FILE_SIZE_BYTES);
      const rejectedCount = newFiles.length - validFiles.length;
      if (rejectedCount > 0) {
        alert(`单个文件最大 50MB，已忽略 ${rejectedCount} 个超限文件`);
      }
      if (validFiles.length > 0) {
        setSelectedFiles((prev) => [...prev, ...validFiles]);
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveFile = (index) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    setSelectedFiles((prev) => {
      const removing = prev[index];
      const next = prev.filter((_, i) => i !== index);
      if (user && removing) {
        addDataAccessLog(user.name, "移除待上传文件", `文件=${removing.name}；剩余=${next.length}`);
      }
      return next;
    });
  };

  const handleUpload = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (selectedFiles.length === 0) {
      alert("请先选择要上传的文件");
      return;
    }

    // mock：把上传文件转成接入列表行，写入共享 store
    const now = new Date().toISOString().replace("T", " ").slice(0, 19);
    const newRows = selectedFiles.map((file, idx) => ({
      id: Date.now() + idx,
      airline: "CSC",
      aircraftType: "A320",
      registration: tailNos[idx % tailNos.length],
      flightNumber: "3U8718",
      departureAirport: "ZGDW",
      arrivalAirport: "ZUUU",
      flightType: "国内",
      flightTime: now,
      fileName: file.name,
      fileType: file.name.split(".").pop()?.toUpperCase?.() || "DMC",
      fileSize: `${Math.round(file.size / 1024)} KB`,
      segments: 1,
      processingProgress: 100,
      processingStatus: "已完成",
      uploadTime: now,
      __rawFile: file,
    }));

    try {
      setAcquisitionRows((prev) => [...newRows, ...prev]);
      setSelectedFiles([]);
      if (user) {
        const sample = newRows
          .map((r) => String(r.fileName || r.id))
          .slice(0, 10)
          .join("、");
        addDataAccessLog(user.name, "上传DMC数据源文件", `新增记录=${newRows.length}；示例：${sample}${newRows.length > 10 ? "…" : ""}`);
      }
      alert(`上传成功（mock），已新增 ${newRows.length} 条记录`);
      navigate("/data-acquisition");
    } catch (e) {
      addSystemLog("exception", `上传DMC数据源文件失败：${String(e?.message || e)}`);
      throw e;
    }
  };

  const handleViewDetail = (record) => {
    navigate("/data-acquisition/detail", { state: { record } });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    const files = e.dataTransfer.files;
    if (files) {
      const newFiles = Array.from(files).filter((file) => {
        const ext = file.name.split(".").pop()?.toLowerCase();
        return ext === "db";
      });
      if (newFiles.length > 0) setSelectedFiles((prev) => [...prev, ...newFiles]);
      else alert("请上传 .db 格式的文件");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button onClick={() => navigate("/data-acquisition")} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
        <h2 className="text-xl text-gray-800">手动上传航班数据</h2>
      </div>

      <Card className="p-6 bg-white border-gray-200">
        {!canWrite && (
          <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            当前为只读：仅系统管理员可选择文件、上传或清空列表。请返回列表页浏览数据。
          </p>
        )}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600">支持单条或多条航班数据文件上传</p>
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".db"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={!canWrite}
              title={!canWrite ? "仅系统管理员可上传" : undefined}
              onClick={handleFileSelect}
            >
              <Upload className="h-4 w-4 mr-2" />
              选择文件
            </Button>
            {selectedFiles.length > 0 && (
              <Button className="bg-green-600 hover:bg-green-700 text-white" disabled={!canWrite} onClick={handleUpload}>
                开始上传 ({selectedFiles.length})
              </Button>
            )}
          </div>
        </div>

        {selectedFiles.length > 0 && (
          <div className="mb-6 border border-gray-300 rounded-lg p-4 bg-gray-50">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-gray-800 text-sm font-medium">已选择 {selectedFiles.length} 个文件</h4>
              <Button
                variant="ghost"
                size="sm"
                disabled={!canWrite}
                onClick={() => {
                  if (!canWrite) {
                    notifyReadOnly();
                    return;
                  }
                  const n = selectedFiles.length;
                  setSelectedFiles([]);
                  if (user && n > 0) addDataAccessLog(user.name, "清空待上传文件", `清空数量=${n}`);
                }}
                className="text-gray-600 hover:text-gray-900 hover:bg-gray-200"
              >
                清空全部
              </Button>
            </div>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {selectedFiles.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 bg-white border border-gray-200 rounded text-sm"
                >
                  <div className="flex-1 min-w-0 mr-4">
                    <p className="text-gray-800 truncate">{file.name}</p>
                    <p className="text-gray-500 text-xs">{formatFileSize(file.size)}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={!canWrite}
                    onClick={() => handleRemoveFile(index)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div
          className={`border-2 border-dashed rounded-lg p-12 text-center mb-6 transition-colors ${
            canWrite ? "cursor-pointer" : "cursor-not-allowed opacity-60 pointer-events-none"
          } ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50 hover:border-gray-400"}`}
          onClick={canWrite ? handleFileSelect : undefined}
          onDragOver={canWrite ? handleDragOver : (e) => e.preventDefault()}
          onDragLeave={canWrite ? handleDragLeave : undefined}
          onDrop={canWrite ? handleDrop : (e) => e.preventDefault()}
        >
          <Upload className={`h-12 w-12 mx-auto mb-4 ${isDragging ? "text-blue-600" : "text-gray-400"}`} />
          <p className={`mb-2 ${isDragging ? "text-blue-700" : "text-gray-700"}`}>
            {isDragging ? "松开以上传文件" : "拖拽文件到此处或点击选择文件"}
          </p>
          <p className="text-sm text-gray-500">支持 .db 格式，单个文件不超过 50MB</p>
        </div>

        <div>
          <h4 className="text-gray-800 mb-4">最近上传记录</h4>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow className="border-gray-200 hover:bg-gray-50">
                  <TableHead className="text-gray-700">文件名</TableHead>
                  <TableHead className="text-gray-700">文件类型</TableHead>
                  <TableHead className="text-gray-700">上传时间</TableHead>
                  <TableHead className="text-gray-700">文件大小</TableHead>
                  <TableHead className="text-gray-700">航段数</TableHead>
                  <TableHead className="text-gray-700">处理进度</TableHead>
                  <TableHead className="text-gray-700">处理状态</TableHead>
                  <TableHead className="text-gray-700">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentRecords.length === 0 ? (
                  <TableRow className="border-gray-200">
                    <TableCell colSpan={8} className="text-center text-gray-500 py-8">
                      暂无上传记录
                    </TableCell>
                  </TableRow>
                ) : (
                  recentRecords.map((r) => (
                    <TableRow key={r.id} className="border-gray-200 hover:bg-gray-50">
                      <TableCell className="text-gray-700">{r.fileName}</TableCell>
                      <TableCell className="text-gray-700">{r.fileType}</TableCell>
                      <TableCell className="text-gray-700">{r.uploadTime}</TableCell>
                      <TableCell className="text-gray-700">{r.fileSize}</TableCell>
                      <TableCell className="text-gray-700 text-center">{r.segments}</TableCell>
                      <TableCell className="text-gray-700">{r.processingProgress}%</TableCell>
                      <TableCell className="text-gray-700">{r.processingStatus}</TableCell>
                      <TableCell className="text-gray-700">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 hover:text-blue-700 hover:bg-gray-100"
                          onClick={() => handleViewDetail(r)}
                        >
                          查看详情
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </Card>
    </div>
  );
}

