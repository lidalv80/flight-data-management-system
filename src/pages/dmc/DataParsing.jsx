import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLog } from "../../context/LogContext";
import {
  Search,
  Plus,
  Eye,
  Power,
  PowerOff,
  X,
  Trash2,
  Edit,
  Copy,
} from "lucide-react";

import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Dialog, DialogContent, DialogTitle } from "../../components/ui/dialog";
import { Label } from "../../components/ui/label";
import { useDmc } from "../../context/DmcContext";
import { getDecodedFlightsForRecord } from "../../data/mockDataAcquisition";

function nowTs() {
  return new Date().toISOString().replace("T", " ").substring(0, 19);
}

export default function DataParsing() {
  const navigate = useNavigate();
  const { decodingLibraries, setDecodingLibraries, acquisitionRows } = useDmc();
  const { user, isAdmin } = useAuth();
  const { addDataAccessLog, addSystemLog } = useLog();

  useEffect(() => {
    if (user) addDataAccessLog(user.name, "浏览译码库管理（译码库）", "");
  }, [user, addDataAccessLog]);

  const [searchTerm, setSearchTerm] = useState("");
  const [aircraftFilter, setAircraftFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // dialogs
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [enableDialogOpen, setEnableDialogOpen] = useState(false);

  const [currentLibrary, setCurrentLibrary] = useState(null);
  const [editingLibrary, setEditingLibrary] = useState(null);

  const [newLibraryName, setNewLibraryName] = useState("");
  const [newVersion, setNewVersion] = useState("");
  const [newAircraftType, setNewAircraftType] = useState("");
  const [newEngineType, setNewEngineType] = useState("");
  const [newReferenceVersion, setNewReferenceVersion] = useState("");
  const [newWordSize, setNewWordSize] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const [selectedAircraftNumbers, setSelectedAircraftNumbers] = useState([]);
  const [aircraftNumberInput, setAircraftNumberInput] = useState("");

  const [newAircraftNumbers, setNewAircraftNumbers] = useState([]);
  const [newZipRules, setNewZipRules] = useState([]);
  const [newZipRuleInput, setNewZipRuleInput] = useState("");

  const [tempAircraftNumber, setTempAircraftNumber] = useState("");
  const [tempZipRule, setTempZipRule] = useState("");

  const list = decodingLibraries;
  const setList = setDecodingLibraries;

  const playbackUsage = useMemo(() => {
    const usedLibraryNames = new Set();
    const usedAircraftNos = new Set();
    for (const row of acquisitionRows || []) {
      const raw = row?.__raw || { id: row?.id, regNo: row?.registration, segments: row?.segments, fileName: row?.fileName };
      const segs = getDecodedFlightsForRecord(raw);
      for (const s of segs || []) {
        if (s?.decodeLibraryName) usedLibraryNames.add(String(s.decodeLibraryName));
        if (s?.regNo) usedAircraftNos.add(String(s.regNo));
      }
    }
    return { usedLibraryNames, usedAircraftNos };
  }, [acquisitionRows]);

  const canWrite = isAdmin();
  const notifyReadOnly = () => alert("仅系统管理员可修改译码库配置");

  const getMissingReplacementAircraftNos = (library) => {
    const targets = (library?.aircraftNumbers || []).map(String).filter(Boolean);
    if (targets.length === 0) return [];
    const enabledOthers = list.filter((x) => x?.id !== library?.id && x?.status === "已启用");
    return targets.filter((tailNo) => {
      return !enabledOthers.some((x) => (x?.aircraftNumbers || []).map(String).includes(tailNo));
    });
  };

  const blockIfInUseWithoutReplacement = (library, actionLabel) => {
    const name = library?.libraryName || String(library?.id || "");
    const inUse = playbackUsage.usedLibraryNames.has(String(name));
    if (!inUse) return { ok: true };

    const missing = getMissingReplacementAircraftNos(library);
    if (missing.length === 0) return { ok: true };

    const affected = (library?.aircraftNumbers || []).filter((n) => playbackUsage.usedAircraftNos.has(String(n)));
    const missingText = missing.slice(0, 10).join("、") + (missing.length > 10 ? "…" : "");
    const affectedText = affected.slice(0, 10).join("、") + (affected.length > 10 ? "…" : "");

    alert(
      `该解析规则/译码库正在被历史回放数据使用，不能${actionLabel}。\n\n` +
        `规则：${name}\n` +
        `受影响飞机号（示例）：${affectedText || "—"}\n\n` +
        `请先为以下飞机号配置并启用新的解析规则后，再${actionLabel}原规则：\n` +
        `${missingText}`
    );
    addSystemLog("exception", `阻止${actionLabel}：规则被历史回放使用且缺少替代规则：${name}；缺少=${missingText}`);
    return { ok: false, missing };
  };

  const filteredList = useMemo(() => {
    return list.filter((lib) => {
      if (searchTerm && !String(lib.libraryName || "").toLowerCase().includes(searchTerm.toLowerCase()))
        return false;
      if (aircraftFilter !== "all" && lib.aircraftType !== aircraftFilter) return false;
      if (statusFilter !== "all") {
        if (statusFilter === "enabled" && lib.status !== "已启用") return false;
        if (statusFilter === "disabled" && lib.status !== "未启用") return false;
      }
      return true;
    });
  }, [list, searchTerm, aircraftFilter, statusFilter]);

  const handleViewParameters = (library) => {
    navigate("/data-parsing/parameters", { state: { library } });
  };

  const handleToggleStatus = (library) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (library.status === "已启用") {
      const guard = blockIfInUseWithoutReplacement(library, "禁用");
      if (!guard.ok) return;
      setList((prev) => prev.map((x) => (x.id === library.id ? { ...x, status: "未启用" } : x)));
      return;
    }
    setCurrentLibrary(library);
    setSelectedAircraftNumbers([]);
    setAircraftNumberInput("");
    setEnableDialogOpen(true);
  };

  const handleCopyLibrary = (library) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    const copied = {
      ...library,
      id: Date.now(),
      libraryName: `${library.libraryName}_copy`,
      status: "未启用",
      lastUpdated: nowTs(),
      aircraftNumbers: [...(library.aircraftNumbers || [])],
      zipRules: [...(library.zipRules || [])],
    };
    setList((prev) => [copied, ...prev]);
  };

  const handleDeleteLibrary = (library) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (library.status === "已启用") {
      alert("已启用的译码库不能删除，请先禁用后再删除");
      addSystemLog("exception", `尝试删除已启用译码库被拦截：${library.libraryName || library.id}`);
      return;
    }

    // 即使已禁用，如果历史回放仍引用它，也要求先有替代规则（强约束 B）
    const guard = blockIfInUseWithoutReplacement(library, "删除");
    if (!guard.ok) return;

    if (confirm(`确定要删除 "${library.libraryName}" 吗？`)) {
      try {
        setList((prev) => prev.filter((x) => x.id !== library.id));
        if (user) addDataAccessLog(user.name, "删除译码库", library.libraryName || String(library.id));
      } catch (e) {
        addSystemLog("exception", `删除译码库失败：${library.libraryName || library.id}；${String(e?.message || e)}`);
        throw e;
      }
    }
  };

  const handleConfirmEnable = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (currentLibrary && selectedAircraftNumbers.length > 0) {
      setList((prev) => prev.map((x) => (x.id === currentLibrary.id ? { ...x, status: "已启用" } : x)));
      setEnableDialogOpen(false);
      setCurrentLibrary(null);
      setSelectedAircraftNumbers([]);
    }
  };

  const handleAddAircraftNumber = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    const v = aircraftNumberInput.trim();
    if (!v) return;
    setSelectedAircraftNumbers((prev) => (prev.includes(v) ? prev : [...prev, v]));
    setAircraftNumberInput("");
  };

  const handleRemoveAircraftNumber = (number) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    setSelectedAircraftNumbers((prev) => prev.filter((x) => x !== number));
  };

  const handleAddNewAircraftNumber = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    const v = aircraftNumberInput.trim();
    if (!v || newAircraftNumbers.includes(v)) return;
    setNewAircraftNumbers((prev) => [...prev, v]);
    setAircraftNumberInput("");
  };

  const handleRemoveNewAircraftNumber = (number) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    setNewAircraftNumbers((prev) => prev.filter((n) => n !== number));
  };

  const handleAddNewZipRule = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    const v = newZipRuleInput.trim();
    if (!v || newZipRules.includes(v)) return;
    setNewZipRules((prev) => [...prev, v]);
    setNewZipRuleInput("");
  };

  const handleRemoveNewZipRule = (rule) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    setNewZipRules((prev) => prev.filter((r) => r !== rule));
  };

  const resetCreateForm = () => {
    setNewLibraryName("");
    setNewVersion("");
    setNewAircraftType("");
    setNewEngineType("");
    setNewReferenceVersion("");
    setNewWordSize("");
    setNewDescription("");
    setNewAircraftNumbers([]);
    setNewZipRules([]);
    setNewZipRuleInput("");
    setAircraftNumberInput("");
  };

  const handleCreateLibrary = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (!newLibraryName.trim()) return alert("请输入译码库名称");
    if (!newVersion.trim()) return alert("请输入版本号");
    if (!newAircraftType) return alert("请选择机型");

    const newLib = {
      id: Date.now(),
      libraryName: newLibraryName,
      version: newVersion,
      aircraftType: newAircraftType,
      engineType: newEngineType || "通用",
      referenceVersion: newReferenceVersion || "ARINC 429",
      wordSize: newWordSize || "1024字",
      parameterCount: 0,
      lastUpdated: nowTs(),
      lastModifiedBy: "当前用户",
      status: "未启用",
      description: newDescription,
      aircraftNumbers: [...newAircraftNumbers],
      zipRules: [...newZipRules],
    };

    setList((prev) => [newLib, ...prev]);
    setCreateDialogOpen(false);
    resetCreateForm();
  };

  const handleEditLibrary = (library) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    setEditingLibrary({ ...library });
    setTempAircraftNumber("");
    setTempZipRule("");
    setEditDialogOpen(true);
  };

  const resetEditDialogForm = () => {
    setEditingLibrary(null);
    setTempAircraftNumber("");
    setTempZipRule("");
  };

  const closeEditDialog = () => {
    setEditDialogOpen(false);
    resetEditDialogForm();
  };

  const handleSaveEdit = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (!editingLibrary) return;
    setList((prev) =>
      prev.map((x) =>
        x.id === editingLibrary.id ? { ...editingLibrary, lastUpdated: nowTs() } : x
      )
    );
    closeEditDialog();
  };

  const updateEditingLibrary = (field, value) => {
    setEditingLibrary((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const handleAddEditAircraftNumber = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    const v = tempAircraftNumber.trim();
    if (!v || !editingLibrary) return;
    if (editingLibrary.aircraftNumbers?.includes(v)) return;
    setEditingLibrary({
      ...editingLibrary,
      aircraftNumbers: [...(editingLibrary.aircraftNumbers || []), v],
    });
    setTempAircraftNumber("");
  };
  const handleRemoveEditAircraftNumber = (number) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (!editingLibrary) return;
    setEditingLibrary({
      ...editingLibrary,
      aircraftNumbers: (editingLibrary.aircraftNumbers || []).filter((n) => n !== number),
    });
  };

  const handleAddEditZipRule = () => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    const v = tempZipRule.trim();
    if (!v || !editingLibrary) return;
    if (editingLibrary.zipRules?.includes(v)) return;
    setEditingLibrary({
      ...editingLibrary,
      zipRules: [...(editingLibrary.zipRules || []), v],
    });
    setTempZipRule("");
  };
  const handleRemoveEditZipRule = (rule) => {
    if (!canWrite) {
      notifyReadOnly();
      return;
    }
    if (!editingLibrary) return;
    setEditingLibrary({
      ...editingLibrary,
      zipRules: (editingLibrary.zipRules || []).filter((r) => r !== rule),
    });
  };

  return (
    <div className="space-y-4">
      <Card className="p-6 bg-white border-gray-200">
        {!canWrite && (
          <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            当前为只读：仅系统管理员可新建、编辑、复制、启用/禁用或删除译码库。
          </p>
        )}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">名称:</span>
            <Input
              placeholder="搜索译码库"
              className="w-48 bg-white border-gray-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">机型:</span>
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
            <span className="text-sm text-gray-700">状态:</span>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40 bg-white border-gray-300">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="enabled">已启用</SelectItem>
                <SelectItem value="disabled">未启用</SelectItem>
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
              title={!canWrite ? "仅系统管理员可新建译码库" : undefined}
              onClick={() => {
                resetCreateForm();
                setCreateDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              新建译码库
            </Button>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50 [&_th]:!h-auto [&_th]:!px-3 [&_th]:!py-3 [&_th]:text-[13px] [&_th]:font-medium [&_th]:leading-normal">
              <TableRow className="border-gray-200 hover:bg-gray-50">
                <TableHead className="text-gray-700 text-center w-16">序号</TableHead>
                <TableHead className="text-gray-700">名称</TableHead>
                <TableHead className="text-gray-700 text-center">版本号</TableHead>
                <TableHead className="text-gray-700 text-center">机型</TableHead>
                <TableHead className="text-gray-700 text-center">引擎类型</TableHead>
                <TableHead className="text-gray-700 text-center">参照版本</TableHead>
                <TableHead className="text-gray-700 text-center">Word</TableHead>
                <TableHead className="text-gray-700 text-center">参数数量</TableHead>
                <TableHead className="text-gray-700 text-center min-w-[180px]">最后更新时间</TableHead>
                <TableHead className="text-gray-700 text-center">最后修改人</TableHead>
                <TableHead className="text-gray-700 text-center">状态</TableHead>
                <TableHead className="text-gray-700">说明</TableHead>
                <TableHead className="text-gray-700 text-center min-w-[260px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="text-[13px] [&_td]:!px-3 [&_td]:!py-3 [&_td]:leading-normal">
              {filteredList.map((library, index) => (
                <TableRow key={library.id} className="border-gray-200 hover:bg-gray-50">
                  <TableCell className="text-gray-700 text-center">{index + 1}</TableCell>
                  <TableCell className="text-gray-700">{library.libraryName}</TableCell>
                  <TableCell className="text-gray-700 text-center font-mono">{library.version}</TableCell>
                  <TableCell className="text-gray-700 text-center">{library.aircraftType}</TableCell>
                  <TableCell className="text-gray-700 text-center">{library.engineType}</TableCell>
                  <TableCell className="text-gray-700 text-center">{library.referenceVersion}</TableCell>
                  <TableCell className="text-gray-700 text-center">{library.wordSize}</TableCell>
                  <TableCell className="text-gray-700 text-center">{library.parameterCount}</TableCell>
                  <TableCell className="text-gray-700 text-center">{library.lastUpdated}</TableCell>
                  <TableCell className="text-gray-700 text-center">{library.lastModifiedBy}</TableCell>
                  <TableCell className="text-center">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded text-xs ${
                        library.status === "已启用"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {library.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-gray-700">{library.description}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex gap-1 justify-center flex-wrap">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-blue-600 hover:text-blue-700 hover:bg-gray-100"
                        onClick={() => handleViewParameters(library)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        参数表
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-purple-600 hover:text-purple-700 hover:bg-gray-100"
                        disabled={!canWrite}
                        title={!canWrite ? "仅系统管理员可编辑" : undefined}
                        onClick={() => handleEditLibrary(library)}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        编辑
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-cyan-600 hover:text-cyan-700 hover:bg-gray-100"
                        disabled={!canWrite}
                        title={!canWrite ? "仅系统管理员可复制译码库" : undefined}
                        onClick={() => handleCopyLibrary(library)}
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        复制
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={
                          library.status === "已启用"
                            ? "text-orange-600 hover:text-orange-700 hover:bg-gray-100"
                            : "text-green-600 hover:text-green-700 hover:bg-gray-100"
                        }
                        disabled={!canWrite}
                        title={!canWrite ? "仅系统管理员可启用/禁用译码库" : undefined}
                        onClick={() => handleToggleStatus(library)}
                      >
                        {library.status === "已启用" ? (
                          <>
                            <PowerOff className="h-4 w-4 mr-1" />
                            禁用
                          </>
                        ) : (
                          <>
                            <Power className="h-4 w-4 mr-1" />
                            启用
                          </>
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={
                          library.status === "已启用" || !canWrite
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-red-600 hover:text-red-700 hover:bg-gray-100"
                        }
                        onClick={() => handleDeleteLibrary(library)}
                        disabled={library.status === "已启用" || !canWrite}
                        title={!canWrite ? "仅系统管理员可删除译码库" : undefined}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredList.length === 0 && (
                <TableRow>
                  <TableCell colSpan={13} className="text-center text-gray-500 py-10">
                    暂无数据
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新建对话框 */}
      <Dialog
        open={createDialogOpen}
        onOpenChange={(open) => {
          setCreateDialogOpen(open);
          if (!open) resetCreateForm();
        }}
      >
        <DialogContent className="w-[min(900px,calc(100vw-2rem))] max-w-[900px] max-h-[90vh] bg-white border border-[#e8e8e8] p-5 shadow-[0_4px_24px_rgba(0,0,0,0.12)] [&>button]:hidden overflow-hidden sm:max-w-[900px]">
          <div className="flex max-h-[inherit] min-h-0 flex-col">
            <div className="flex shrink-0 items-center justify-between border-b border-[#f0f0f0] px-0 py-4">
              <DialogTitle className="text-[18px] font-semibold text-[#262626]">新建译码库</DialogTitle>
              <button
                type="button"
                onClick={() => setCreateDialogOpen(false)}
                className="h-8 w-8 grid place-items-center rounded text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-0">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">译码库基本信息</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-gray-700">译码库名称 *</Label>
                      <Input
                        value={newLibraryName}
                        onChange={(e) => setNewLibraryName(e.target.value)}
                        placeholder="例如: A320_ARINC429_Standard"
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">版本号 *</Label>
                      <Input
                        value={newVersion}
                        onChange={(e) => setNewVersion(e.target.value)}
                        placeholder="例如: v1.0.0"
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">机型 *</Label>
                      <Select value={newAircraftType} onValueChange={setNewAircraftType}>
                        <SelectTrigger className="mt-1.5 bg-white border-gray-300">
                          <SelectValue placeholder="请选择机型" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A319">A319</SelectItem>
                          <SelectItem value="A320">A320</SelectItem>
                          <SelectItem value="A321">A321</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-gray-700">引擎类型</Label>
                      <Input
                        value={newEngineType}
                        onChange={(e) => setNewEngineType(e.target.value)}
                        placeholder="例如: CFM56-5B"
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">参照版本</Label>
                      <Input
                        value={newReferenceVersion}
                        onChange={(e) => setNewReferenceVersion(e.target.value)}
                        placeholder="例如: ARINC 429-18"
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">Word</Label>
                      <Select value={newWordSize || undefined} onValueChange={setNewWordSize}>
                        <SelectTrigger className="mt-1.5 bg-white border-gray-300">
                          <SelectValue placeholder="请选择" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="256字">256字</SelectItem>
                          <SelectItem value="512字">512字</SelectItem>
                          <SelectItem value="768字">768字</SelectItem>
                          <SelectItem value="896字">896字</SelectItem>
                          <SelectItem value="1024字">1024字</SelectItem>
                          <SelectItem value="1536字">1536字</SelectItem>
                          <SelectItem value="1824字">1824字</SelectItem>
                          <SelectItem value="2048字">2048字</SelectItem>
                          <SelectItem value="-">-</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="sm:col-span-2">
                      <Label className="text-gray-700">说明</Label>
                      <Input
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        placeholder="译码库描述"
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">规则匹配</h3>
                  <div className="mb-4">
                    <Label className="text-gray-700 font-medium mb-2 block">适配飞机号</Label>
                    <div className="flex gap-2 mb-3">
                      <Input
                        value={aircraftNumberInput}
                        onChange={(e) => setAircraftNumberInput(e.target.value)}
                        placeholder="输入飞机号，例如: B-1234"
                        className="flex-1 bg-white border-gray-300"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddNewAircraftNumber();
                          }
                        }}
                      />
                      <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleAddNewAircraftNumber}>
                        <Plus className="h-4 w-4 mr-2" />
                        添加
                      </Button>
                    </div>
                    {newAircraftNumbers.length > 0 ? (
                      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-32 overflow-y-auto">
                        <div className="flex flex-wrap gap-2">
                          {newAircraftNumbers.map((number) => (
                            <div
                              key={number}
                              className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-gray-300 rounded text-sm"
                            >
                              <span className="text-gray-700">{number}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveNewAircraftNumber(number)}
                                className="text-gray-400 hover:text-red-600 transition-colors"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="border border-gray-200 rounded-lg p-4 text-center text-gray-500 text-sm">暂无适配飞机号</div>
                    )}
                  </div>
                  <div>
                    <Label className="text-gray-700 font-medium mb-2 block">压缩包规则</Label>
                    <div className="flex gap-2 mb-3">
                      <Input
                        value={newZipRuleInput}
                        onChange={(e) => setNewZipRuleInput(e.target.value)}
                        placeholder="输入规则，例如: raw.dat 或 .*.(dat|DAT)"
                        className="flex-1 bg-white border-gray-300 font-mono text-sm"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddNewZipRule();
                          }
                        }}
                      />
                      <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleAddNewZipRule}>
                        <Plus className="h-4 w-4 mr-2" />
                        添加
                      </Button>
                    </div>
                    {newZipRules.length > 0 ? (
                      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-40 overflow-y-auto">
                        <div className="space-y-2">
                          {newZipRules.map((rule) => (
                            <div
                              key={rule}
                              className="flex items-center justify-between px-3 py-2 bg-white border border-gray-300 rounded text-sm"
                            >
                              <span className="text-gray-700 font-mono flex-1">{rule}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveNewZipRule(rule)}
                                className="ml-2 text-gray-400 hover:text-red-600 transition-colors"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="border border-gray-200 rounded-lg p-4 text-center text-gray-500 text-sm">暂无压缩包规则</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 justify-end gap-3 border-t border-[#f0f0f0] px-0 py-4">
              <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)}>
                取消
              </Button>
              <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={!canWrite} onClick={handleCreateLibrary}>
                创建译码库
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 启用译码库对话框（dmc 样式） */}
      <Dialog open={enableDialogOpen} onOpenChange={setEnableDialogOpen}>
        <DialogContent className="w-[min(600px,calc(100vw-2rem))] max-w-[600px] bg-white border border-[#e8e8e8] p-5 shadow-[0_4px_24px_rgba(0,0,0,0.12)] [&>button]:hidden sm:max-w-[600px]">
          <div className="flex flex-col">
            <div className="flex shrink-0 items-center justify-between border-b border-[#f0f0f0] px-0 py-4">
              <DialogTitle className="text-[18px] font-semibold text-[#262626]">启用译码库</DialogTitle>
              <button
                type="button"
                onClick={() => setEnableDialogOpen(false)}
                className="h-8 w-8 grid place-items-center rounded text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-6 p-0">
              {currentLibrary && (
                <>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-600">译码库名称：</span>
                        <span className="text-gray-900 font-medium">{currentLibrary.libraryName}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">版本号：</span>
                        <span className="text-gray-900 font-medium">{currentLibrary.version}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">机型：</span>
                        <span className="text-gray-900 font-medium">{currentLibrary.aircraftType}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">参数数量：</span>
                        <span className="text-gray-900 font-medium">{currentLibrary.parameterCount}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-700 text-base font-semibold mb-3 block">选择关联的飞机号 *</Label>
                    <div className="flex gap-2 mb-4">
                      <Input
                        value={aircraftNumberInput}
                        onChange={(e) => setAircraftNumberInput(e.target.value)}
                        placeholder="输入飞机号，例如: B-1234"
                        className="flex-1 bg-white border-gray-300"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddAircraftNumber();
                          }
                        }}
                      />
                      <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleAddAircraftNumber}>
                        <Plus className="h-4 w-4 mr-2" />
                        添加
                      </Button>
                    </div>
                    {selectedAircraftNumbers.length > 0 ? (
                      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                        <p className="text-sm text-gray-600 mb-3">已选择 {selectedAircraftNumbers.length} 个飞机号：</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedAircraftNumbers.map((number) => (
                            <div
                              key={number}
                              className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 rounded-md text-sm"
                            >
                              <span className="text-gray-700 font-medium">{number}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveAircraftNumber(number)}
                                className="text-gray-400 hover:text-red-600 transition-colors"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="border border-gray-200 rounded-lg p-6 text-center text-gray-500">请添加至少一个飞机号</div>
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="flex shrink-0 justify-end gap-3 border-t border-[#f0f0f0] px-0 py-4">
              <Button type="button" variant="outline" onClick={() => setEnableDialogOpen(false)}>
                取消
              </Button>
              <Button
                type="button"
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={handleConfirmEnable}
                disabled={selectedAircraftNumbers.length === 0 || !canWrite}
              >
                <Power className="h-4 w-4 mr-2" />
                确认启用
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 编辑译码库对话框（dmc 译码库规则匹配） */}
      <Dialog
        open={editDialogOpen}
        onOpenChange={(open) => {
          setEditDialogOpen(open);
          if (!open) resetEditDialogForm();
        }}
      >
        <DialogContent className="w-[min(880px,calc(100vw-2rem))] max-w-[880px] max-h-[90vh] bg-white border border-[#e8e8e8] p-5 shadow-[0_4px_24px_rgba(0,0,0,0.12)] [&>button]:hidden overflow-hidden sm:max-w-[880px]">
          <div className="flex max-h-[inherit] min-h-0 flex-col">
            <div className="flex shrink-0 items-center justify-between border-b border-[#f0f0f0] px-0 py-4">
              <DialogTitle className="text-[18px] font-semibold text-[#262626]">译码库规则匹配</DialogTitle>
              <button type="button" onClick={closeEditDialog} className="h-8 w-8 grid place-items-center rounded text-[#595959] hover:bg-[#f5f5f5] hover:text-[#262626] transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-0">
              {editingLibrary && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-gray-700">译码库名称 *</Label>
                      <Input
                        value={editingLibrary.libraryName}
                        onChange={(e) => updateEditingLibrary("libraryName", e.target.value)}
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">版本号 *</Label>
                      <Input
                        value={editingLibrary.version}
                        onChange={(e) => updateEditingLibrary("version", e.target.value)}
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">机型 *</Label>
                      <Select value={editingLibrary.aircraftType} onValueChange={(v) => updateEditingLibrary("aircraftType", v)}>
                        <SelectTrigger className="mt-1.5 bg-white border-gray-300">
                          <SelectValue placeholder="请选择机型" />
                        </SelectTrigger>
                        <SelectContent>
                          {editingLibrary.aircraftType &&
                          !["A319", "A320", "A321"].includes(
                            editingLibrary.aircraftType
                          ) ? (
                            <SelectItem value={editingLibrary.aircraftType}>{editingLibrary.aircraftType}</SelectItem>
                          ) : null}
                          <SelectItem value="A319">A319</SelectItem>
                          <SelectItem value="A320">A320</SelectItem>
                          <SelectItem value="A321">A321</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-gray-700">引擎类型</Label>
                      <Input
                        value={editingLibrary.engineType}
                        onChange={(e) => updateEditingLibrary("engineType", e.target.value)}
                        placeholder="例如: CFM56-5B"
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">参照版本</Label>
                      <Input
                        value={editingLibrary.referenceVersion ?? ""}
                        onChange={(e) => updateEditingLibrary("referenceVersion", e.target.value)}
                        placeholder="例如: ARINC 429-18"
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">Word</Label>
                      <Select value={editingLibrary.wordSize || "-"} onValueChange={(v) => updateEditingLibrary("wordSize", v)}>
                        <SelectTrigger className="mt-1.5 bg-white border-gray-300">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {editingLibrary.wordSize &&
                          !["256字", "512字", "768字", "896字", "1024字", "1536字", "1824字", "2048字", "-"].includes(
                            editingLibrary.wordSize
                          ) ? (
                            <SelectItem value={editingLibrary.wordSize}>{editingLibrary.wordSize}</SelectItem>
                          ) : null}
                          <SelectItem value="256字">256字</SelectItem>
                          <SelectItem value="512字">512字</SelectItem>
                          <SelectItem value="768字">768字</SelectItem>
                          <SelectItem value="896字">896字</SelectItem>
                          <SelectItem value="1024字">1024字</SelectItem>
                          <SelectItem value="1536字">1536字</SelectItem>
                          <SelectItem value="1824字">1824字</SelectItem>
                          <SelectItem value="2048字">2048字</SelectItem>
                          <SelectItem value="-">-</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-gray-700">参数数量</Label>
                      <Input
                        type="number"
                        value={editingLibrary.parameterCount ?? 0}
                        onChange={(e) => updateEditingLibrary("parameterCount", Number.parseInt(e.target.value, 10) || 0)}
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">最后修改人</Label>
                      <Input
                        value={editingLibrary.lastModifiedBy ?? ""}
                        onChange={(e) => updateEditingLibrary("lastModifiedBy", e.target.value)}
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label className="text-gray-700">说明</Label>
                      <Input
                        value={editingLibrary.description ?? ""}
                        onChange={(e) => updateEditingLibrary("description", e.target.value)}
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                  </div>
                  <div className="mt-6">
                    <Label className="text-gray-700 text-base font-semibold mb-3 block">适配飞机号</Label>
                    <div className="flex gap-2 mb-3">
                      <Input
                        value={tempAircraftNumber}
                        onChange={(e) => setTempAircraftNumber(e.target.value)}
                        placeholder="输入飞机号，例如: B-1234"
                        className="flex-1 bg-white border-gray-300"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddEditAircraftNumber();
                          }
                        }}
                      />
                      <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleAddEditAircraftNumber}>
                        <Plus className="h-4 w-4 mr-2" />
                        添加
                      </Button>
                    </div>
                    {(editingLibrary.aircraftNumbers || []).length > 0 ? (
                      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-32 overflow-y-auto">
                        <div className="flex flex-wrap gap-2">
                          {(editingLibrary.aircraftNumbers || []).map((number) => (
                            <div
                              key={number}
                              className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-gray-300 rounded text-sm"
                            >
                              <span className="text-gray-700">{number}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveEditAircraftNumber(number)}
                                className="text-gray-400 hover:text-red-600 transition-colors"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="border border-gray-200 rounded-lg p-4 text-center text-gray-500 text-sm">暂无适配飞机号</div>
                    )}
                  </div>
                  <div className="mt-6">
                    <Label className="text-gray-700 text-base font-semibold mb-3 block">压缩包规则</Label>
                    <div className="flex gap-2 mb-3">
                      <Input
                        value={tempZipRule}
                        onChange={(e) => setTempZipRule(e.target.value)}
                        placeholder="输入规则，例如: raw.dat 或 .*.(dat|DAT)"
                        className="flex-1 bg-white border-gray-300 font-mono text-sm"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddEditZipRule();
                          }
                        }}
                      />
                      <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleAddEditZipRule}>
                        <Plus className="h-4 w-4 mr-2" />
                        添加
                      </Button>
                    </div>
                    {(editingLibrary.zipRules || []).length > 0 ? (
                      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-40 overflow-y-auto">
                        <div className="space-y-2">
                          {(editingLibrary.zipRules || []).map((rule) => (
                            <div
                              key={rule}
                              className="flex items-center justify-between px-3 py-2 bg-white border border-gray-300 rounded text-sm"
                            >
                              <span className="text-gray-700 font-mono flex-1">{rule}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveEditZipRule(rule)}
                                className="ml-2 text-gray-400 hover:text-red-600 transition-colors"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="border border-gray-200 rounded-lg p-4 text-center text-gray-500 text-sm">暂无压缩包规则</div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="flex shrink-0 justify-end gap-3 border-t border-[#f0f0f0] px-0 py-4">
              <Button type="button" variant="outline" onClick={closeEditDialog}>
                取消
              </Button>
              <Button type="button" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={!canWrite} onClick={handleSaveEdit}>
                保存修改
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

