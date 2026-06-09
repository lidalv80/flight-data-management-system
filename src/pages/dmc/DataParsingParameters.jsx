import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLog } from "../../context/LogContext";
import {
  ArrowLeft,
  Search,
  Plus,
  X,
  Trash2,
  Upload,
  Download,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minus,
} from "lucide-react";
import { Resizable } from "re-resizable";

import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Dialog, DialogContent, DialogTitle } from "../../components/ui/dialog";
import { Label } from "../../components/ui/label";
import { Checkbox } from "../../components/ui/checkbox";
import { useDmc } from "../../context/DmcContext";

const HEADERS = [
  "序号",
  "参数名称",
  "单位",
  "数据类型",
  "参数描述",
  "word",
  "bitEnd",
  "bitStart",
  "副帧",
  "系数",
  "符号位",
  "PART",
  "频率",
  "group",
];

function buildCsvLine(values) {
  return values
    .map((v) => {
      const s = String(v ?? "");
      if (s.includes('"') || s.includes(",") || s.includes("\n")) return `"${s.replaceAll('"', '""')}"`;
      return s;
    })
    .join(",");
}

function parseCsv(text) {
  // 简化：只支持不带引号的逗号分隔；足够用于本项目 mock
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length <= 1) return [];
  const dataLines = lines.slice(1);
  return dataLines.map((line) => line.split(",").map((v) => v.trim()));
}

export default function DataParsingParameters() {
  const navigate = useNavigate();
  const location = useLocation();
  const library = location.state?.library;

  const { parametersByLibraryId, setParametersByLibraryId } = useDmc();
  const libId = library?.id;
  const { user, isAdmin } = useAuth();
  const { addDataAccessLog, addSystemLog } = useLog();

  useEffect(() => {
    if (user) addDataAccessLog(user.name, "浏览译码库管理参数表", library?.name || "");
  }, [user, addDataAccessLog, library?.name]);

  const canWrite = isAdmin();
  const notifyReadOnly = (text = "仅系统管理员可修改或导出参数配置") => alert(text);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedParameter, setSelectedParameter] = useState(null);
  const [originalParameter, setOriginalParameter] = useState(null);
  const [dialogSize, setDialogSize] = useState({ width: 1400, height: 800 });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const fileInputRef = useRef(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [filterName, setFilterName] = useState("");
  const [filterType, setFilterType] = useState("all");

  const [newParam, setNewParam] = useState({
    序号: "",
    参数名称: "",
    单位: "",
    数据类型: "DIS",
    参数描述: "",
    word: "",
    bitEnd: "",
    bitStart: "",
    副帧: "ALL",
    系数: "1.0",
    符号位: "0",
    PART: "1",
    频率: "1.000",
    group: "1",
  });

  const parameters = useMemo(() => {
    if (!libId) return [];
    return parametersByLibraryId[libId] ?? [];
  }, [parametersByLibraryId, libId]);

  const setParameters = (updater) => {
    if (!libId) return;
    setParametersByLibraryId((prev) => {
      const cur = prev[libId] ?? [];
      const next = typeof updater === "function" ? updater(cur) : updater;
      return { ...prev, [libId]: next };
    });
  };

  const filtered = useMemo(() => {
    return parameters.filter((p) => {
      if (filterName && !String(p.参数名称 || "").toLowerCase().includes(filterName.toLowerCase())) return false;
      if (filterType !== "all" && String(p.数据类型 || "") !== filterType) return false;
      return true;
    });
  }, [parameters, filterName, filterType]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentParameters = filtered.slice(startIndex, endIndex);

  const handleEdit = (param) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    const copy = JSON.parse(JSON.stringify(param));
    setSelectedParameter(copy);
    setOriginalParameter(JSON.parse(JSON.stringify(param)));
    setEditDialogOpen(true);
  };

  const hasChanges = () => {
    if (!selectedParameter || !originalParameter) return false;
    return JSON.stringify(selectedParameter) !== JSON.stringify(originalParameter);
  };

  const handleSaveParameter = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (!selectedParameter) return;
    setParameters((prev) => prev.map((p) => (p.id === selectedParameter.id ? selectedParameter : p)));
    setEditDialogOpen(false);
    setSelectedParameter(null);
    setOriginalParameter(null);
  };

  const handleSelectParameter = (id) => {
    if (!canWrite) return;
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSelectAll = (checked) => {
    if (!canWrite) return;
    if (checked) setSelectedIds(currentParameters.map((p) => p.id));
    else setSelectedIds([]);
  };

  const handleDeleteParameter = (id) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (confirm("确定要删除这个参数吗？")) {
      const target = parameters.find((p) => p.id === id);
      try {
        setParameters((prev) => prev.filter((p) => p.id !== id));
        setSelectedIds((prev) => prev.filter((x) => x !== id));
        if (user) {
          const name = target?.参数名称 ? String(target.参数名称) : String(id);
          addDataAccessLog(user.name, "删除译码参数", `库=${library?.libraryName || library?.name || libId || "-"}；参数=${name}`);
        }
      } catch (e) {
        addSystemLog("exception", `删除译码参数失败：${String(e?.message || e)}`);
        throw e;
      }
    }
  };

  const handleBatchDelete = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (selectedIds.length === 0) {
      alert("请先选择要删除的参数");
      return;
    }
    if (confirm(`确定要删除选中的 ${selectedIds.length} 个参数吗？`)) {
      const sampleNames = parameters
        .filter((p) => selectedIds.includes(p.id))
        .map((p) => String(p.参数名称 || p.id))
        .slice(0, 10)
        .join("、");
      try {
        setParameters((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
        setSelectedIds([]);
        if (user) {
          addDataAccessLog(
            user.name,
            "批量删除译码参数",
            `库=${library?.libraryName || library?.name || libId || "-"}；数量=${selectedIds.length}；示例：${sampleNames}${selectedIds.length > 10 ? "…" : ""}`
          );
        }
      } catch (e) {
        addSystemLog("exception", `批量删除译码参数失败：${String(e?.message || e)}`);
        throw e;
      }
    }
  };

  const handleExportCSV = () => {
    if (!canWrite) {
      notifyReadOnly("仅系统管理员可导出参数表");
      return;
    }
    if (!confirm(`确认导出当前参数表（共 ${parameters.length} 条）为 CSV 吗？（敏感操作）`)) return
    const csvContent =
      [HEADERS.join(","), ...parameters.map((p) => buildCsvLine(HEADERS.map((h) => p[h] ?? "")))].join("\n");
    const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `参数表_${library?.libraryName || "export"}_${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportCSV = (e) => {
    if (!canWrite) {
      notifyReadOnly("仅系统管理员可导入参数表");
      e.target.value = "";
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      const rows = parseCsv(String(text ?? ""));
      const newRows = rows.map((values, idx) => {
        const obj = {};
        HEADERS.forEach((h, i) => {
          obj[h] = values[i] ?? "";
        });
        return {
          ...obj,
          id: Date.now() + idx,
          displayConfigs: [],
          displayCharacters: [],
        };
      });
      setParameters((prev) => [...prev, ...newRows]);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePrevPage = () => setCurrentPage((p) => Math.max(1, p - 1));
  const handleNextPage = () => setCurrentPage((p) => Math.min(totalPages, p + 1));

  const handleAddParameter = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (!newParam.参数名称?.trim()) return alert("请输入参数名称");
    const parameter = {
      ...newParam,
      id: Date.now(),
      序号: String(parameters.length + 1),
      displayConfigs: [],
      displayCharacters: [],
    };
    setParameters((prev) => [parameter, ...prev]);
    setAddDialogOpen(false);
    setNewParam({
      序号: "",
      参数名称: "",
      单位: "",
      数据类型: "DIS",
      参数描述: "",
      word: "",
      bitEnd: "",
      bitStart: "",
      副帧: "ALL",
      系数: "1.0",
      符号位: "0",
      PART: "1",
      频率: "1.000",
      group: "1",
    });
  };

  const handleAddDisplayConfig = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (!selectedParameter) return;
    const nextCfg = {
      sequence: (selectedParameter.displayConfigs?.length || 0) + 1,
      group: 1,
      groupSeq: 1,
      letter: "",
      highBit: 0,
      lowBit: 0,
      charLength: 0,
      radix: "ALL",
      offset: 0,
      value: 0,
      reserved: "",
      displayChar: "",
    };
    setSelectedParameter({
      ...selectedParameter,
      displayConfigs: [...(selectedParameter.displayConfigs || []), nextCfg],
    });
  };

  const handleRemoveDisplayConfig = (index) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (!selectedParameter) return;
    setSelectedParameter({
      ...selectedParameter,
      displayConfigs: (selectedParameter.displayConfigs || []).filter((_, i) => i !== index),
    });
  };

  const handleAddDisplayCharacter = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (!selectedParameter) return;
    const next = {
      id: Date.now(),
      sequence: (selectedParameter.displayCharacters?.length || 0) + 1,
      value: "",
      displayChar: "",
    };
    setSelectedParameter({
      ...selectedParameter,
      displayCharacters: [...(selectedParameter.displayCharacters || []), next],
    });
  };

  const handleRemoveDisplayCharacter = (id) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (!selectedParameter) return;
    setSelectedParameter({
      ...selectedParameter,
      displayCharacters: (selectedParameter.displayCharacters || []).filter((c) => c.id !== id),
    });
  };

  if (!library) {
    return (
      <div className="p-6">
        <Button onClick={() => navigate("/data-parsing")} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
        <Card className="p-6">
          <p className="text-center text-gray-500">未找到译码库信息</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button onClick={() => navigate("/data-parsing")} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
        <h2 className="text-xl text-gray-800">译码库参数表 - {library.libraryName}</h2>
      </div>

      <Card className="p-6 bg-white border-gray-200">
        {!canWrite && (
          <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            当前为只读：可查询、浏览参数表；新增、编辑、删除、导入与导出仅系统管理员可用。
          </p>
        )}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">参数名称:</span>
            <Input
              placeholder="搜索参数"
              className="w-48 bg-white border-gray-300"
              value={filterName}
              onChange={(e) => { setFilterName(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">数据类型:</span>
            <Select value={filterType} onValueChange={(v) => { setFilterType(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-40 bg-white border-gray-300">
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                <SelectItem value="DIS">DIS</SelectItem>
                <SelectItem value="BNR">BNR</SelectItem>
                <SelectItem value="BCD">BCD</SelectItem>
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
              className="bg-green-600 hover:bg-green-700 text-white"
              disabled={!canWrite}
              title={!canWrite ? "仅系统管理员可新增参数" : undefined}
              onClick={() => setAddDialogOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              新增参数
            </Button>
            {selectedIds.length > 0 && (
              <Button
                size="sm"
                className="bg-red-600 hover:bg-red-700 text-white"
                disabled={!canWrite}
                title={!canWrite ? "仅系统管理员可删除参数" : undefined}
                onClick={handleBatchDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                批量删除 ({selectedIds.length})
              </Button>
            )}
            <Button
              size="sm"
              className="bg-purple-600 hover:bg-purple-700 text-white"
              disabled={!canWrite}
              title={!canWrite ? "仅系统管理员可导入" : undefined}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4 mr-2" />
              导入CSV
            </Button>
            <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleImportCSV} />
            <Button
              size="sm"
              className="bg-orange-600 hover:bg-orange-700 text-white"
              disabled={!canWrite}
              title={!canWrite ? "仅系统管理员可导出" : undefined}
              onClick={handleExportCSV}
            >
              <Download className="h-4 w-4 mr-2" />
              导出CSV
            </Button>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50 [&_th]:!h-auto [&_th]:!px-3 [&_th]:!py-3 [&_th]:text-[13px] [&_th]:font-medium [&_th]:leading-normal">
              <TableRow className="border-gray-200 hover:bg-gray-50">
                <TableHead className="text-gray-700 text-center w-12">
                  <Checkbox
                    disabled={!canWrite}
                    checked={currentParameters.length > 0 && selectedIds.length === currentParameters.length}
                    onCheckedChange={(v) => handleSelectAll(Boolean(v))}
                  />
                </TableHead>
                {HEADERS.map((h) => (
                  <TableHead key={h} className="text-gray-700 text-center">{h}</TableHead>
                ))}
                <TableHead className="text-gray-700 text-center">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="text-[13px] [&_td]:!px-3 [&_td]:!py-3 [&_td]:leading-normal">
              {currentParameters.map((param) => (
                <TableRow key={param.id} className="border-gray-200 hover:bg-gray-50">
                  <TableCell className="text-center">
                    <Checkbox
                      disabled={!canWrite}
                      checked={selectedIds.includes(param.id)}
                      onCheckedChange={() => handleSelectParameter(param.id)}
                    />
                  </TableCell>
                  {HEADERS.map((h) => (
                    <TableCell key={h} className="text-gray-700 text-center">{param[h]}</TableCell>
                  ))}
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-blue-600 hover:text-blue-700 hover:bg-gray-100"
                        disabled={!canWrite}
                        title={!canWrite ? "仅系统管理员可编辑" : undefined}
                        onClick={() => handleEdit(param)}
                      >
                        编辑
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-gray-100"
                        disabled={!canWrite}
                        title={!canWrite ? "仅系统管理员可删除" : undefined}
                        onClick={() => handleDeleteParameter(param.id)}
                      >
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {currentParameters.length === 0 && (
                <TableRow>
                  <TableCell colSpan={HEADERS.length + 2} className="text-center text-gray-500 py-10">
                    暂无参数
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-gray-600">
            共 <span className="font-semibold text-gray-900">{filtered.length}</span> 条记录，
            当前第 <span className="font-semibold text-gray-900">{currentPage}</span> / {totalPages} 页，
            显示第 <span className="font-semibold text-gray-900">{filtered.length === 0 ? 0 : startIndex + 1}</span> -{" "}
            <span className="font-semibold text-gray-900">{Math.min(endIndex, filtered.length)}</span> 条
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrevPage} disabled={currentPage === 1} className="disabled:opacity-50 disabled:cursor-not-allowed">
              <ChevronLeft className="h-4 w-4 mr-1" />
              上一页
            </Button>
            <Button variant="outline" size="sm" onClick={handleNextPage} disabled={currentPage === totalPages} className="disabled:opacity-50 disabled:cursor-not-allowed">
              下一页
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </Card>

      {/* 参数编辑弹窗 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="!max-w-none !w-auto bg-white border-gray-200 p-0 gap-0 [&>button]:hidden overflow-hidden">
          <Resizable
            size={{ width: dialogSize.width, height: dialogSize.height }}
            onResizeStop={(e, direction, ref, d) => {
              setDialogSize({ width: dialogSize.width + d.width, height: dialogSize.height + d.height });
            }}
            minWidth={1200}
            minHeight={600}
            maxWidth={window.innerWidth * 0.95}
            maxHeight={window.innerHeight * 0.9}
            className="flex flex-col"
            handleComponent={{
              bottomRight: (
                <div className="absolute bottom-0 right-0 w-6 h-6 cursor-se-resize flex items-center justify-center">
                  <Maximize2 className="w-4 h-4 text-gray-400" />
                </div>
              ),
            }}
          >
            <div className="flex flex-col h-full overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
                <DialogTitle className="text-xl text-gray-800">查看采集参数</DialogTitle>
                <button onClick={() => setEditDialogOpen(false)} className="text-gray-600 hover:text-gray-900 transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 px-6 py-4 overflow-y-auto">
                {selectedParameter && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      {HEADERS.map((h) => (
                        <div key={h}>
                          <Label className="text-gray-700">{h}</Label>
                          <Input
                            value={selectedParameter[h] ?? ""}
                            onChange={(e) => setSelectedParameter({ ...selectedParameter, [h]: e.target.value })}
                            className="mt-1.5 bg-white border-gray-300"
                            readOnly={h === "序号" || !canWrite}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-gray-700">添加记录</Label>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" disabled={!canWrite} onClick={handleAddDisplayConfig}>
                            <Plus className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={!canWrite}
                            onClick={() => {
                              if (selectedParameter?.displayConfigs?.length > 0) {
                                handleRemoveDisplayConfig(selectedParameter.displayConfigs.length - 1);
                              }
                            }}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <Table>
                          <TableHeader className="bg-gray-50 [&_th]:!h-auto [&_th]:!px-3 [&_th]:!py-3 [&_th]:text-[13px] [&_th]:font-medium [&_th]:leading-normal">
                            <TableRow className="border-gray-200">
                              <TableHead className="text-gray-700 text-center">序号</TableHead>
                              <TableHead className="text-gray-700 text-center">组</TableHead>
                              <TableHead className="text-gray-700 text-center">组序</TableHead>
                              <TableHead className="text-gray-700 text-center">字</TableHead>
                              <TableHead className="text-gray-700 text-center">高位</TableHead>
                              <TableHead className="text-gray-700 text-center">低位</TableHead>
                              <TableHead className="text-gray-700 text-center">字长</TableHead>
                              <TableHead className="text-gray-700 text-center">副帧</TableHead>
                              <TableHead className="text-gray-700 text-center">系数</TableHead>
                              <TableHead className="text-gray-700 text-center">偏移</TableHead>
                              <TableHead className="text-gray-700 text-center">值</TableHead>
                              <TableHead className="text-gray-700 text-center">显示字符</TableHead>
                              <TableHead className="text-gray-700 text-center">操作</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody className="text-[13px] [&_td]:!px-3 [&_td]:!py-3 [&_td]:leading-normal">
                            {(selectedParameter.displayConfigs || []).map((cfg, index) => (
                              <TableRow key={index} className="border-gray-200">
                                <TableCell className="text-gray-700 text-center">{cfg.sequence}</TableCell>
                                <TableCell className="text-center">
                                  <Input value={cfg.group} className="h-8 w-16 text-center" readOnly />
                                </TableCell>
                                <TableCell className="text-center">
                                  <Input value={cfg.groupSeq} className="h-8 w-16 text-center" readOnly />
                                </TableCell>
                                <TableCell className="text-center">
                                  <Input value={cfg.letter} className="h-8 w-20 text-center" readOnly />
                                </TableCell>
                                <TableCell className="text-center">
                                  <Input value={cfg.highBit} className="h-8 w-16 text-center" readOnly />
                                </TableCell>
                                <TableCell className="text-center">
                                  <Input value={cfg.lowBit} className="h-8 w-16 text-center" readOnly />
                                </TableCell>
                                <TableCell className="text-center">
                                  <Input value={cfg.charLength} className="h-8 w-16 text-center" readOnly />
                                </TableCell>
                                <TableCell className="text-center">
                                  <Input value={cfg.radix} className="h-8 w-20 text-center" readOnly />
                                </TableCell>
                                <TableCell className="text-center">
                                  <Input value={cfg.offset} className="h-8 w-16 text-center" readOnly />
                                </TableCell>
                                <TableCell className="text-center">
                                  <Input value={cfg.value} className="h-8 w-16 text-center" readOnly />
                                </TableCell>
                                <TableCell className="text-center">
                                  <Input
                                    value={cfg.displayChar}
                                    className="h-8 w-24 text-center"
                                    readOnly={!canWrite}
                                    onChange={(e) => {
                                      const next = (selectedParameter.displayConfigs || []).map((c, i) =>
                                        i === index ? { ...c, displayChar: e.target.value } : c
                                      );
                                      setSelectedParameter({ ...selectedParameter, displayConfigs: next });
                                    }}
                                  />
                                </TableCell>
                                <TableCell className="text-center">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled={!canWrite}
                                    onClick={() => handleRemoveDisplayConfig(index)}
                                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                            {(selectedParameter.displayConfigs || []).length === 0 && (
                              <TableRow>
                                <TableCell colSpan={13} className="text-center text-gray-500 py-6">
                                  暂无记录
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-gray-700">显示配置</Label>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" disabled={!canWrite} onClick={handleAddDisplayCharacter}>
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="border border-gray-200 rounded p-4 bg-gray-50">
                        {(selectedParameter.displayCharacters || []).length === 0 ? (
                          <div className="text-center text-gray-500 py-4">暂无数据</div>
                        ) : (
                          <div className="space-y-3">
                            {selectedParameter.displayCharacters.map((char) => (
                              <div key={char.id} className="flex items-center gap-2">
                                <Label className="text-gray-700 min-w-[60px]">序号</Label>
                                <Input value={char.sequence} className="w-20 bg-white" readOnly />
                                <Label className="text-gray-700 min-w-[40px]">值</Label>
                                <Input
                                  value={char.value}
                                  className="flex-1 bg-white"
                                  readOnly={!canWrite}
                                  onChange={(e) => {
                                    const updated = selectedParameter.displayCharacters.map((c) =>
                                      c.id === char.id ? { ...c, value: e.target.value } : c
                                    );
                                    setSelectedParameter({ ...selectedParameter, displayCharacters: updated });
                                  }}
                                />
                                <Label className="text-gray-700 min-w-[80px]">显示字符</Label>
                                <Input
                                  value={char.displayChar}
                                  className="flex-1 bg-white"
                                  readOnly={!canWrite}
                                  onChange={(e) => {
                                    const updated = selectedParameter.displayCharacters.map((c) =>
                                      c.id === char.id ? { ...c, displayChar: e.target.value } : c
                                    );
                                    setSelectedParameter({ ...selectedParameter, displayCharacters: updated });
                                  }}
                                />
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={!canWrite}
                                  onClick={() => handleRemoveDisplayCharacter(char.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-center gap-3 pt-4 border-t border-gray-200">
                      <Button
                        variant="outline"
                        className="px-8"
                        onClick={() => {
                          setEditDialogOpen(false);
                          setSelectedParameter(null);
                          setOriginalParameter(null);
                        }}
                      >
                        取消
                      </Button>
                      {hasChanges() && canWrite && (
                        <Button className="px-8 bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSaveParameter}>
                          提交
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Resizable>
        </DialogContent>
      </Dialog>

      {/* 新增参数 */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-[700px] bg-white border-gray-200 p-0 [&>button]:hidden">
          <div className="flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
              <DialogTitle className="text-xl text-gray-800">新增参数</DialogTitle>
              <button onClick={() => setAddDialogOpen(false)} className="text-gray-600 hover:text-gray-900 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-6 py-6 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                {HEADERS.filter((h) => h !== "序号").map((h) => (
                  <div key={h}>
                    <Label className="text-gray-700">{h}{h === "参数名称" || h === "数据类型" ? " *" : ""}</Label>
                    {h === "数据类型" ? (
                      <Select value={newParam.数据类型} onValueChange={(v) => setNewParam({ ...newParam, 数据类型: v })}>
                        <SelectTrigger className="mt-1.5 bg-white border-gray-300">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DIS">DIS</SelectItem>
                          <SelectItem value="BNR">BNR</SelectItem>
                          <SelectItem value="BCD">BCD</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        value={newParam[h] ?? ""}
                        onChange={(e) => setNewParam({ ...newParam, [h]: e.target.value })}
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <Button variant="outline" onClick={() => setAddDialogOpen(false)}>取消</Button>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white" disabled={!canWrite} onClick={handleAddParameter}>
                确认添加
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

