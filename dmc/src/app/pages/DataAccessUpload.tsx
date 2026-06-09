import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Upload, ArrowLeft, X } from "lucide-react";
import { useNavigate } from "react-router";
import { useState, useRef } from "react";

export default function DataAccessUpload() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);
      const validFiles = newFiles.filter((f) => f.size <= MAX_FILE_SIZE_BYTES);
      const rejectedCount = newFiles.length - validFiles.length;
      if (rejectedCount > 0) {
        alert(`单个文件最大 50MB，已忽略 ${rejectedCount} 个超限文件`);
      }
      if (validFiles.length > 0) setSelectedFiles((prev) => [...prev, ...validFiles]);
    }
    // 重置input，允许重复选择同一文件
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = () => {
    if (selectedFiles.length === 0) {
      alert('请先选择要上传的文件');
      return;
    }

    // 这里实现实际的文件上传逻辑
    // 例如使用 FormData 上传到服务器
    const formData = new FormData();
    selectedFiles.forEach((file, index) => {
      formData.append(`file${index}`, file);
    });

    // 模拟上传
    alert(`正在上传 ${selectedFiles.length} 个文件...`);
    console.log('上传文件:', selectedFiles);

    // 上传成功后清空文件列表
    setSelectedFiles([]);
  };

  const handleViewDetail = (mockIndex: number) => {
    // 简单的模拟数据，实际应该从服务器获取
    const mockRecord = {
      id: mockIndex,
      airline: "CCA",
      aircraftType: "A320",
      registration: mockIndex === 0 ? "B-8948" : "B-8949",
      flightNumber: "CA1234",
      departureAirport: "PEK",
      arrivalAirport: "CTU",
      flightType: "国内",
      flightTime: mockIndex === 0 ? "2025-11-22 14:30:45" : "2025-11-22 12:05:30",
      fileName: mockIndex === 0 ? "QAR-B-8948_20251122143045.db" : "QAR-B-8949_20251122120530.db",
      fileType: "DAR",
      fileSize: mockIndex === 0 ? 5234 : 4892,
      segments: mockIndex === 0 ? 2 : 1,
      processingProgress: mockIndex === 0 ? 100 : 75,
      processingStatus: mockIndex === 0 ? "已完成" : "处理中",
      uploadTime: mockIndex === 0 ? "2025-11-22 14:30:45" : "2025-11-22 12:05:30"
    };

    navigate("/data-access/detail", { state: { record: mockRecord } });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files) {
      const newFiles = Array.from(files).filter(file => {
        const ext = file.name.split('.').pop()?.toLowerCase();
        return ext === 'db';
      });

      if (newFiles.length > 0) {
        setSelectedFiles((prev) => [...prev, ...newFiles]);
      } else {
        alert('请上传 .db 格式的文件');
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button
          onClick={() => navigate("/data-access")}
          variant="outline"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
        <h2 className="text-xl text-gray-800">手动上传航班数据</h2>
      </div>

      <Card className="p-6 bg-white border-gray-200">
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
              onClick={handleFileSelect}
            >
              <Upload className="h-4 w-4 mr-2" />
              选择文件
            </Button>
            {selectedFiles.length > 0 && (
              <Button
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={handleUpload}
              >
                开始上传 ({selectedFiles.length})
              </Button>
            )}
          </div>
        </div>

        {/* 已选择的文件列表 */}
        {selectedFiles.length > 0 && (
          <div className="mb-6 border border-gray-300 rounded-lg p-4 bg-gray-50">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-gray-800 text-sm font-medium">已选择 {selectedFiles.length} 个文件</h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedFiles([])}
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

        {/* 上传区域 */}
        <div
          className={`border-2 border-dashed rounded-lg p-12 text-center mb-6 cursor-pointer transition-colors ${
            isDragging
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 bg-gray-50 hover:border-gray-400"
          }`}
          onClick={handleFileSelect}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <Upload className={`h-12 w-12 mx-auto mb-4 ${isDragging ? "text-blue-600" : "text-gray-400"}`} />
          <p className={`mb-2 ${isDragging ? "text-blue-700" : "text-gray-700"}`}>
            {isDragging ? "松开以上传文件" : "拖拽文件到此处或点击选择文件"}
          </p>
          <p className="text-sm text-gray-500">支持 .db 格式，单个文件不超过 50MB</p>
        </div>

        {/* 上传历史记录 */}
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
                <TableRow className="border-gray-200 hover:bg-gray-50">
                  <TableCell className="text-gray-700">QAR-B-8948_20251122143045.db</TableCell>
                  <TableCell className="text-gray-700">DAR</TableCell>
                  <TableCell className="text-gray-700">2025-11-22 14:30:45</TableCell>
                  <TableCell className="text-gray-700">5234 KB</TableCell>
                  <TableCell className="text-gray-700 text-center">2</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 min-w-[60px]">
                        <div className="h-2 rounded-full bg-green-500" style={{ width: '100%' }} />
                      </div>
                      <span className="text-gray-700 text-xs min-w-[35px]">100%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-green-100 text-green-700">
                      已完成
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-blue-600 hover:text-blue-700 hover:bg-gray-100"
                      onClick={() => handleViewDetail(0)}
                    >
                      查看详情
                    </Button>
                  </TableCell>
                </TableRow>
                <TableRow className="border-gray-200 hover:bg-gray-50">
                  <TableCell className="text-gray-700">QAR-B-8949_20251122120530.db</TableCell>
                  <TableCell className="text-gray-700">DAR</TableCell>
                  <TableCell className="text-gray-700">2025-11-22 12:05:30</TableCell>
                  <TableCell className="text-gray-700">4892 KB</TableCell>
                  <TableCell className="text-gray-700 text-center">1</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 min-w-[60px]">
                        <div className="h-2 rounded-full bg-blue-500" style={{ width: '75%' }} />
                      </div>
                      <span className="text-gray-700 text-xs min-w-[35px]">75%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-700">
                      处理中
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-blue-600 hover:text-blue-700 hover:bg-gray-100"
                      onClick={() => handleViewDetail(1)}
                    >
                      查看详情
                    </Button>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      </Card>
    </div>
  );
}
