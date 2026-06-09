import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Search, Plus, Eye, Power, PowerOff, X, Upload, Trash2, Edit, Copy } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

interface DecodingLibrary {
  id: number;
  libraryName: string;
  version: string;
  aircraftType: string;
  engineType: string;
  referenceVersion: string;
  wordSize: string;
  parameterCount: number;
  lastUpdated: string;
  lastModifiedBy: string;
  status: string;
  description: string;
  aircraftNumbers: string[];
  zipRules: string[];
}

interface NewParameter {
  id: number;
  paramCode: string;
  paramName: string;
  dataCategory: string;
  label: string;
  sdi: string;
}

const generateLibraryData = (): DecodingLibrary[] => {
  return [
    {
      id: 1,
      libraryName: "A320_ARINC429_Standard",
      version: "v2.3.1",
      aircraftType: "A320",
      engineType: "CFM56-5B",
      referenceVersion: "ARINC 429-18",
      wordSize: "1024字",
      parameterCount: 1248,
      lastUpdated: "2026-03-17 14:23:15",
      lastModifiedBy: "张三",
      status: "已启用",
      description: "A320系列标准ARINC 429协议译码库",
      aircraftNumbers: ["B-1234", "B-5678"],
      zipRules: ["raw.dat", ".*.(dat|DAT)"]
    },
    {
      id: 2,
      libraryName: "A321_ARINC429_Standard",
      version: "v2.2.8",
      aircraftType: "A321",
      engineType: "CFM56-5B",
      referenceVersion: "ARINC 429-18",
      wordSize: "1024字",
      parameterCount: 1305,
      lastUpdated: "2026-03-10 09:15:22",
      lastModifiedBy: "李四",
      status: "已启用",
      description: "A321系列标准ARINC 429协议译码库",
      aircraftNumbers: ["B-2345"],
      zipRules: ["raw.dat", "([A-Z]{1}-[0-9a-zA-Z]{4})_([0-9]{1}"]
    },
    {
      id: 3,
      libraryName: "B737_ARINC429_Standard",
      version: "v2.1.5",
      aircraftType: "B737",
      engineType: "CFM56-7B",
      referenceVersion: "ARINC 429-17",
      wordSize: "512字",
      parameterCount: 1156,
      lastUpdated: "2026-02-28 16:42:38",
      lastModifiedBy: "王五",
      status: "未启用",
      description: "B737系列标准ARINC 429协议译码库",
      aircraftNumbers: [],
      zipRules: []
    },
    {
      id: 4,
      libraryName: "B738_ARINC429_Standard",
      version: "v2.1.3",
      aircraftType: "B738",
      engineType: "CFM56-7B",
      referenceVersion: "ARINC 429-17",
      wordSize: "512字",
      parameterCount: 1198,
      lastUpdated: "2026-02-25 11:30:45",
      lastModifiedBy: "赵六",
      status: "未启用",
      description: "B737-800标准ARINC 429协议译码库",
      aircraftNumbers: [],
      zipRules: []
    },
    {
      id: 5,
      libraryName: "A319_ARINC429_Standard",
      version: "v2.2.0",
      aircraftType: "A319",
      engineType: "V2500-A5",
      referenceVersion: "ARINC 429-18",
      wordSize: "256字",
      parameterCount: 1180,
      lastUpdated: "2026-02-20 13:28:17",
      lastModifiedBy: "钱七",
      status: "已启用",
      description: "A319系列标准ARINC 429协议译码库",
      aircraftNumbers: ["B-9999"],
      zipRules: ["raw.dat"]
    },
    {
      id: 6,
      libraryName: "CCA_Custom_Library",
      version: "v1.5.2",
      aircraftType: "通用",
      engineType: "通用",
      referenceVersion: "ARINC 429-16",
      wordSize: "1024字",
      parameterCount: 856,
      lastUpdated: "2026-01-15 10:12:33",
      lastModifiedBy: "管理员",
      status: "已启用",
      description: "中国国航自定义参数库",
      aircraftNumbers: ["B-1111", "B-2222", "B-3333"],
      zipRules: ["raw.dat", ".*.(dat|DAT)", "([A-Z]{1}-[0-9a-zA-Z]{4})_([0-9]{1}"]
    }
  ];
};

export default function DataParsing() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [aircraftFilter, setAircraftFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newLibraryName, setNewLibraryName] = useState("");
  const [newVersion, setNewVersion] = useState("");
  const [newAircraftType, setNewAircraftType] = useState("");
  const [newEngineType, setNewEngineType] = useState("");
  const [newReferenceVersion, setNewReferenceVersion] = useState("");
  const [newWordSize, setNewWordSize] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newAircraftNumbers, setNewAircraftNumbers] = useState<string[]>([]);
  const [newZipRules, setNewZipRules] = useState<string[]>([]);
  const [manualParameters, setManualParameters] = useState<NewParameter[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [libraryList, setLibraryList] = useState<DecodingLibrary[]>(generateLibraryData());
  const [enableDialogOpen, setEnableDialogOpen] = useState(false);
  const [currentLibrary, setCurrentLibrary] = useState<DecodingLibrary | null>(null);
  const [selectedAircraftNumbers, setSelectedAircraftNumbers] = useState<string[]>([]);
  const [aircraftNumberInput, setAircraftNumberInput] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingLibrary, setEditingLibrary] = useState<DecodingLibrary | null>(null);
  const [tempAircraftNumber, setTempAircraftNumber] = useState("");
  const [tempZipRule, setTempZipRule] = useState("");

  const handleViewParameters = (library: DecodingLibrary) => {
    navigate("/data-parsing/parameters", { state: { library } });
  };

  const handleToggleStatus = (library: DecodingLibrary) => {
    if (library.status === "已启用") {
      // 直接禁用
      setLibraryList(prevList =>
        prevList.map(lib =>
          lib.id === library.id ? { ...lib, status: "未启用" } : lib
        )
      );
    } else {
      // 启用时需要选择飞机号
      setCurrentLibrary(library);
      setSelectedAircraftNumbers([]);
      setAircraftNumberInput("");
      setEnableDialogOpen(true);
    }
  };

  const handleCopyLibrary = (library: DecodingLibrary) => {
    // 创建副本
    const copiedLibrary: DecodingLibrary = {
      ...library,
      id: Date.now(), // 生成新的ID
      libraryName: `${library.libraryName}_copy`,
      status: "未启用", // 复制的译码库默认为未启用状态
      lastUpdated: new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).replace(/\//g, '-'),
      aircraftNumbers: [...library.aircraftNumbers], // 复制数组
      zipRules: [...library.zipRules] // 复制数组
    };

    // 添加到列表开头
    setLibraryList([copiedLibrary, ...libraryList]);
  };

  const handleConfirmEnable = () => {
    if (currentLibrary && selectedAircraftNumbers.length > 0) {
      setLibraryList(prevList =>
        prevList.map(lib =>
          lib.id === currentLibrary.id ? { ...lib, status: "已启用" } : lib
        )
      );
      setEnableDialogOpen(false);
      setCurrentLibrary(null);
      setSelectedAircraftNumbers([]);
    }
  };

  const handleDeleteLibrary = (library: DecodingLibrary) => {
    // 检查状态
    if (library.status === "已启用") {
      alert("已启用的译码库不能删除，请先禁用后再删除");
      return;
    }

    // 确认删除
    if (confirm(`确定要删除译码库"${library.libraryName}"吗？`)) {
      setLibraryList(libraryList.filter(lib => lib.id !== library.id));
    }
  };

  const handleAddAircraftNumber = () => {
    if (aircraftNumberInput.trim() && !selectedAircraftNumbers.includes(aircraftNumberInput.trim())) {
      setSelectedAircraftNumbers([...selectedAircraftNumbers, aircraftNumberInput.trim()]);
      setAircraftNumberInput("");
    }
  };

  const handleRemoveAircraftNumber = (number: string) => {
    setSelectedAircraftNumbers(selectedAircraftNumbers.filter(n => n !== number));
  };

  const handleAddParameter = () => {
    const newParam: NewParameter = {
      id: Date.now(),
      paramCode: "",
      paramName: "",
      dataCategory: "DIS",
      label: "",
      sdi: ""
    };
    setManualParameters([...manualParameters, newParam]);
  };

  const handleRemoveParameter = (paramId: number) => {
    setManualParameters(manualParameters.filter(p => p.id !== paramId));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles(Array.from(e.target.files));
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const handleCreateLibrary = () => {
    // 验证必填项
    if (!newLibraryName.trim()) {
      alert("请输入译码库名称");
      return;
    }
    if (!newVersion.trim()) {
      alert("请输入版本号");
      return;
    }
    if (!newAircraftType) {
      alert("请选择机型");
      return;
    }

    // 创建新的译码库
    const newLibrary: DecodingLibrary = {
      id: Date.now(),
      libraryName: newLibraryName,
      version: newVersion,
      aircraftType: newAircraftType,
      engineType: newEngineType || "通用",
      referenceVersion: newReferenceVersion || "ARINC 429",
      wordSize: newWordSize || "1024字",
      parameterCount: manualParameters.length,
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 19),
      lastModifiedBy: "当前用户",
      status: "未启用",
      description: newDescription,
      aircraftNumbers: newAircraftNumbers,
      zipRules: newZipRules
    };

    // 添加到列表开头
    setLibraryList([newLibrary, ...libraryList]);

    // 关闭对话框并重置表单
    setCreateDialogOpen(false);
    setNewLibraryName("");
    setNewVersion("");
    setNewAircraftType("");
    setNewEngineType("");
    setNewReferenceVersion("");
    setNewWordSize("");
    setNewDescription("");
    setNewAircraftNumbers([]);
    setNewZipRules([]);
    setManualParameters([]);
    setSelectedFiles([]);
  };

  const handleEditLibrary = (library: DecodingLibrary) => {
    setEditingLibrary({ ...library });
    setEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (editingLibrary) {
      setLibraryList(prevList =>
        prevList.map(lib =>
          lib.id === editingLibrary.id ? { ...editingLibrary, lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 19) } : lib
        )
      );
      setEditDialogOpen(false);
      setEditingLibrary(null);
    }
  };

  const updateEditingLibrary = (field: keyof DecodingLibrary, value: string | number) => {
    if (editingLibrary) {
      setEditingLibrary({ ...editingLibrary, [field]: value });
    }
  };

  // 编辑弹窗 - 飞机号管理
  const handleAddEditAircraftNumber = () => {
    if (tempAircraftNumber.trim() && editingLibrary && !editingLibrary.aircraftNumbers.includes(tempAircraftNumber.trim())) {
      setEditingLibrary({
        ...editingLibrary,
        aircraftNumbers: [...editingLibrary.aircraftNumbers, tempAircraftNumber.trim()]
      });
      setTempAircraftNumber("");
    }
  };

  const handleRemoveEditAircraftNumber = (number: string) => {
    if (editingLibrary) {
      setEditingLibrary({
        ...editingLibrary,
        aircraftNumbers: editingLibrary.aircraftNumbers.filter(n => n !== number)
      });
    }
  };

  // 编辑弹窗 - 压缩包规则管理
  const handleAddEditZipRule = () => {
    if (tempZipRule.trim() && editingLibrary && !editingLibrary.zipRules.includes(tempZipRule.trim())) {
      setEditingLibrary({
        ...editingLibrary,
        zipRules: [...editingLibrary.zipRules, tempZipRule.trim()]
      });
      setTempZipRule("");
    }
  };

  const handleRemoveEditZipRule = (rule: string) => {
    if (editingLibrary) {
      setEditingLibrary({
        ...editingLibrary,
        zipRules: editingLibrary.zipRules.filter(r => r !== rule)
      });
    }
  };

  // 新建弹窗 - 飞机号管理
  const handleAddNewAircraftNumber = () => {
    if (aircraftNumberInput.trim() && !newAircraftNumbers.includes(aircraftNumberInput.trim())) {
      setNewAircraftNumbers([...newAircraftNumbers, aircraftNumberInput.trim()]);
      setAircraftNumberInput("");
    }
  };

  const handleRemoveNewAircraftNumber = (number: string) => {
    setNewAircraftNumbers(newAircraftNumbers.filter(n => n !== number));
  };

  // 新建弹窗 - 压缩包规则管理
  const handleAddNewZipRule = () => {
    if (tempZipRule.trim() && !newZipRules.includes(tempZipRule.trim())) {
      setNewZipRules([...newZipRules, tempZipRule.trim()]);
      setTempZipRule("");
    }
  };

  const handleRemoveNewZipRule = (rule: string) => {
    setNewZipRules(newZipRules.filter(r => r !== rule));
  };

  return (
    <div className="space-y-4">
      <Card className="p-6 bg-white border-gray-200">
        {/* 筛选控件区域 */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">译码库名称:</span>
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
              onClick={() => setCreateDialogOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              新建译码库
            </Button>
          </div>
        </div>

        {/* 译码库列表表格 */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow className="border-gray-200 hover:bg-gray-50">
                <TableHead className="text-gray-700 text-center w-16">序号</TableHead>
                <TableHead className="text-gray-700">译码库名称</TableHead>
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
                <TableHead className="text-gray-700 text-center min-w-[200px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {libraryList.map((library, index) => (
                <TableRow key={library.id} className="border-gray-200 hover:bg-gray-50">
                  <TableCell className="text-gray-700 text-center">{index + 1}</TableCell>
                  <TableCell className="text-gray-700">{library.libraryName}</TableCell>
                  <TableCell className="text-gray-700 text-center font-mono text-sm">{library.version}</TableCell>
                  <TableCell className="text-gray-700 text-center">{library.aircraftType}</TableCell>
                  <TableCell className="text-gray-700 text-center">{library.engineType}</TableCell>
                  <TableCell className="text-gray-700 text-center text-sm">{library.referenceVersion}</TableCell>
                  <TableCell className="text-gray-700 text-center">{library.wordSize}</TableCell>
                  <TableCell className="text-gray-700 text-center">{library.parameterCount}</TableCell>
                  <TableCell className="text-gray-700 text-center text-sm">{library.lastUpdated}</TableCell>
                  <TableCell className="text-gray-700 text-center">{library.lastModifiedBy}</TableCell>
                  <TableCell className="text-center">
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs ${
                      library.status === '已启用' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {library.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-gray-700 text-sm">{library.description}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex gap-1 justify-center flex-wrap">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-blue-600 hover:text-blue-700 hover:bg-gray-100"
                        onClick={() => handleViewParameters(library)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        查看参数库
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-purple-600 hover:text-purple-700 hover:bg-gray-100"
                        onClick={() => handleEditLibrary(library)}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        编辑
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-cyan-600 hover:text-cyan-700 hover:bg-gray-100"
                        onClick={() => handleCopyLibrary(library)}
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        复制
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={library.status === '已启用'
                          ? "text-orange-600 hover:text-orange-700 hover:bg-gray-100"
                          : "text-green-600 hover:text-green-700 hover:bg-gray-100"}
                        onClick={() => handleToggleStatus(library)}
                      >
                        {library.status === '已启用' ? (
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
                        className={library.status === '已启用'
                          ? "text-gray-400 cursor-not-allowed"
                          : "text-red-600 hover:text-red-700 hover:bg-gray-100"}
                        onClick={() => handleDeleteLibrary(library)}
                        disabled={library.status === '已启用'}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新建译码库对话框 */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-[900px] max-h-[90vh] bg-white border-gray-200 p-0 [&>button]:hidden overflow-hidden">
          <div className="flex flex-col h-full">
            {/* 标题栏 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
              <DialogTitle className="text-xl text-gray-800">新建译码库</DialogTitle>
              <button
                onClick={() => setCreateDialogOpen(false)}
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 内容区域 */}
            <div className="flex-1 px-6 py-4 overflow-y-auto">
              <div className="space-y-6">
                {/* 译码库基本信息 */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">译码库基本信息</h3>
                  <div className="grid grid-cols-2 gap-4">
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
                      <Select value={newWordSize} onValueChange={setNewWordSize}>
                        <SelectTrigger className="mt-1.5 bg-white border-gray-300">
                          <SelectValue placeholder="请选择" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="256字">256字</SelectItem>
                          <SelectItem value="512字">512字</SelectItem>
                          <SelectItem value="1024字">1024字</SelectItem>
                          <SelectItem value="2048字">2048字</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2">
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

                {/* 规则匹配 */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">规则匹配</h3>

                  {/* 适配飞机号 */}
                  <div className="mb-4">
                    <Label className="text-gray-700 font-medium mb-2 block">适配飞机号</Label>
                    <div className="flex gap-2 mb-3">
                      <Input
                        value={aircraftNumberInput}
                        onChange={(e) => setAircraftNumberInput(e.target.value)}
                        placeholder="输入飞机号，例如: B-1234"
                        className="flex-1 bg-white border-gray-300"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleAddNewAircraftNumber();
                          }
                        }}
                      />
                      <Button
                        type="button"
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={handleAddNewAircraftNumber}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        添加
                      </Button>
                    </div>
                    {newAircraftNumbers.length > 0 ? (
                      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-32 overflow-y-auto">
                        <div className="flex flex-wrap gap-2">
                          {newAircraftNumbers.map((number, index) => (
                            <div
                              key={index}
                              className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-gray-300 rounded text-sm"
                            >
                              <span className="text-gray-700">{number}</span>
                              <button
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
                      <div className="border border-gray-200 rounded-lg p-4 text-center text-gray-500 text-sm">
                        暂无适配飞机号
                      </div>
                    )}
                  </div>

                  {/* 压缩包规则 */}
                  <div>
                    <Label className="text-gray-700 font-medium mb-2 block">压缩包规则</Label>
                    <div className="flex gap-2 mb-3">
                      <Input
                        value={tempZipRule}
                        onChange={(e) => setTempZipRule(e.target.value)}
                        placeholder="输入规则，例如: raw.dat 或 .*.(dat|DAT)"
                        className="flex-1 bg-white border-gray-300 font-mono text-sm"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleAddNewZipRule();
                          }
                        }}
                      />
                      <Button
                        type="button"
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={handleAddNewZipRule}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        添加
                      </Button>
                    </div>
                    {newZipRules.length > 0 ? (
                      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-40 overflow-y-auto">
                        <div className="space-y-2">
                          {newZipRules.map((rule, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between px-3 py-2 bg-white border border-gray-300 rounded text-sm"
                            >
                              <span className="text-gray-700 font-mono flex-1">{rule}</span>
                              <button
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
                      <div className="border border-gray-200 rounded-lg p-4 text-center text-gray-500 text-sm">
                        暂无压缩包规则
                      </div>
                    )}
                  </div>
                </div>

                {/* 参数配置方式选择 */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">参数配置</h3>
                  <Tabs defaultValue="manual" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="manual">手动添加参数</TabsTrigger>
                      <TabsTrigger value="import">导入文件</TabsTrigger>
                    </TabsList>

                    {/* 手动添加参数 */}
                    <TabsContent value="manual" className="space-y-4 mt-4">
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-600">手动添加译码参数（可添加多条）</p>
                        <Button
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                          onClick={handleAddParameter}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          添加参数
                        </Button>
                      </div>

                      {manualParameters.length === 0 ? (
                        <div className="border border-gray-200 rounded-lg p-8 text-center text-gray-500">
                          暂无参数，点击"添加参数"按钮开始添加
                        </div>
                      ) : (
                        <div className="border border-gray-200 rounded-lg overflow-hidden">
                          <Table>
                            <TableHeader className="bg-gray-50">
                              <TableRow className="border-gray-200">
                                <TableHead className="text-gray-700 text-center">参数命名</TableHead>
                                <TableHead className="text-gray-700 text-center">参数全称</TableHead>
                                <TableHead className="text-gray-700 text-center">数据类型</TableHead>
                                <TableHead className="text-gray-700 text-center">Label</TableHead>
                                <TableHead className="text-gray-700 text-center">SDI</TableHead>
                                <TableHead className="text-gray-700 text-center">操作</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {manualParameters.map((param) => (
                                <TableRow key={param.id} className="border-gray-200">
                                  <TableCell className="text-center">
                                    <Input
                                      value={param.paramCode}
                                      onChange={(e) => {
                                        setManualParameters(manualParameters.map(p =>
                                          p.id === param.id ? { ...p, paramCode: e.target.value } : p
                                        ));
                                      }}
                                      className="h-8 bg-white"
                                      placeholder="参数命名"
                                    />
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <Input
                                      value={param.paramName}
                                      onChange={(e) => {
                                        setManualParameters(manualParameters.map(p =>
                                          p.id === param.id ? { ...p, paramName: e.target.value } : p
                                        ));
                                      }}
                                      className="h-8 bg-white"
                                      placeholder="参数全称"
                                    />
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <Select
                                      value={param.dataCategory}
                                      onValueChange={(value) => {
                                        setManualParameters(manualParameters.map(p =>
                                          p.id === param.id ? { ...p, dataCategory: value } : p
                                        ));
                                      }}
                                    >
                                      <SelectTrigger className="h-8">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="DIS">DIS</SelectItem>
                                        <SelectItem value="BNR">BNR</SelectItem>
                                        <SelectItem value="BCD">BCD</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <Input
                                      value={param.label}
                                      onChange={(e) => {
                                        setManualParameters(manualParameters.map(p =>
                                          p.id === param.id ? { ...p, label: e.target.value } : p
                                        ));
                                      }}
                                      className="h-8 bg-white"
                                      placeholder="Label"
                                    />
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <Input
                                      value={param.sdi}
                                      onChange={(e) => {
                                        setManualParameters(manualParameters.map(p =>
                                          p.id === param.id ? { ...p, sdi: e.target.value } : p
                                        ));
                                      }}
                                      className="h-8 bg-white"
                                      placeholder="SDI"
                                    />
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleRemoveParameter(param.id)}
                                      className="h-8 text-red-600 hover:text-red-700"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </TabsContent>

                    {/* 导入文件 */}
                    <TabsContent value="import" className="space-y-4 mt-4">
                      <div>
                        <p className="text-sm text-gray-600 mb-4">
                          支持导入CSV、Excel等格式的参数文件
                        </p>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                          <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <label className="cursor-pointer">
                            <span className="text-blue-600 hover:text-blue-700">点击选择文件</span>
                            <span className="text-gray-500"> 或拖拽文件到此处</span>
                            <input
                              type="file"
                              multiple
                              accept=".csv,.xlsx,.xls"
                              className="hidden"
                              onChange={handleFileSelect}
                            />
                          </label>
                          <p className="text-xs text-gray-500 mt-2">支持CSV, Excel格式</p>
                        </div>
                      </div>

                      {selectedFiles.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-gray-700">已选择文件:</p>
                          {selectedFiles.map((file, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-3 border border-gray-200 rounded bg-gray-50"
                            >
                              <div className="flex items-center gap-2">
                                <Upload className="h-4 w-4 text-gray-500" />
                                <span className="text-sm text-gray-700">{file.name}</span>
                                <span className="text-xs text-gray-500">
                                  ({(file.size / 1024).toFixed(2)} KB)
                                </span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveFile(index)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </div>
              </div>
            </div>

            {/* 底部按钮 */}
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <Button
                variant="outline"
                onClick={() => setCreateDialogOpen(false)}
              >
                取消
              </Button>
              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={handleCreateLibrary}
              >
                创建译码库
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 启用译码库对话框 */}
      <Dialog open={enableDialogOpen} onOpenChange={setEnableDialogOpen}>
        <DialogContent className="max-w-[600px] bg-white border-gray-200 p-0 [&>button]:hidden">
          <div className="flex flex-col">
            {/* 标题栏 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
              <DialogTitle className="text-xl text-gray-800">启用译码库</DialogTitle>
              <button
                onClick={() => setEnableDialogOpen(false)}
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 内容区域 */}
            <div className="px-6 py-6 space-y-6">
              {currentLibrary && (
                <>
                  {/* 译码库信息 */}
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

                  {/* 飞机号选择 */}
                  <div>
                    <Label className="text-gray-700 text-base font-semibold mb-3 block">
                      选择关联的飞机号 *
                    </Label>
                    <div className="flex gap-2 mb-4">
                      <Input
                        value={aircraftNumberInput}
                        onChange={(e) => setAircraftNumberInput(e.target.value)}
                        placeholder="输入飞机号，例如: B-1234"
                        className="flex-1 bg-white border-gray-300"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleAddAircraftNumber();
                          }
                        }}
                      />
                      <Button
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={handleAddAircraftNumber}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        添加
                      </Button>
                    </div>

                    {/* 已选择的飞机号列表 */}
                    {selectedAircraftNumbers.length > 0 ? (
                      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                        <p className="text-sm text-gray-600 mb-3">
                          已选择 {selectedAircraftNumbers.length} 个飞机号：
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {selectedAircraftNumbers.map((number) => (
                            <div
                              key={number}
                              className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 rounded-md text-sm"
                            >
                              <span className="text-gray-700 font-medium">{number}</span>
                              <button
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
                      <div className="border border-gray-200 rounded-lg p-6 text-center text-gray-500">
                        请添加至少一个飞机号
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* 底部按钮 */}
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <Button
                variant="outline"
                onClick={() => setEnableDialogOpen(false)}
              >
                取消
              </Button>
              <Button
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={handleConfirmEnable}
                disabled={selectedAircraftNumbers.length === 0}
              >
                <Power className="h-4 w-4 mr-2" />
                确认启用
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 编辑译码库对话框 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-[800px] max-h-[90vh] bg-white border-gray-200 p-0 [&>button]:hidden overflow-hidden">
          <div className="flex flex-col h-full">
            {/* 标题栏 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
              <DialogTitle className="text-xl text-gray-800">译码库规则匹配</DialogTitle>
              <button
                onClick={() => setEditDialogOpen(false)}
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 内容区域 */}
            <div className="flex-1 px-6 py-6 overflow-y-auto">
              {editingLibrary && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-gray-700">译码库名称 *</Label>
                      <Input
                        value={editingLibrary.libraryName}
                        onChange={(e) => updateEditingLibrary('libraryName', e.target.value)}
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">版本号 *</Label>
                      <Input
                        value={editingLibrary.version}
                        onChange={(e) => updateEditingLibrary('version', e.target.value)}
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">机型 *</Label>
                      <Select
                        value={editingLibrary.aircraftType}
                        onValueChange={(value) => updateEditingLibrary('aircraftType', value)}
                      >
                        <SelectTrigger className="mt-1.5 bg-white border-gray-300">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A320">A320</SelectItem>
                          <SelectItem value="A321">A321</SelectItem>
                          <SelectItem value="A319">A319</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-gray-700">引擎类型</Label>
                      <Input
                        value={editingLibrary.engineType}
                        onChange={(e) => updateEditingLibrary('engineType', e.target.value)}
                        placeholder="例如: CFM56-5B"
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">参照版本</Label>
                      <Input
                        value={editingLibrary.referenceVersion}
                        onChange={(e) => updateEditingLibrary('referenceVersion', e.target.value)}
                        placeholder="例如: ARINC 429-18"
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">Word</Label>
                      <Select
                        value={editingLibrary.wordSize}
                        onValueChange={(value) => updateEditingLibrary('wordSize', value)}
                      >
                        <SelectTrigger className="mt-1.5 bg-white border-gray-300">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="256字">256字</SelectItem>
                          <SelectItem value="512字">512字</SelectItem>
                          <SelectItem value="1024字">1024字</SelectItem>
                          <SelectItem value="2048字">2048字</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-gray-700">参数数量</Label>
                      <Input
                        type="number"
                        value={editingLibrary.parameterCount}
                        onChange={(e) => updateEditingLibrary('parameterCount', parseInt(e.target.value) || 0)}
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-700">最后修改人</Label>
                      <Input
                        value={editingLibrary.lastModifiedBy}
                        onChange={(e) => updateEditingLibrary('lastModifiedBy', e.target.value)}
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label className="text-gray-700">说明</Label>
                      <Input
                        value={editingLibrary.description}
                        onChange={(e) => updateEditingLibrary('description', e.target.value)}
                        className="mt-1.5 bg-white border-gray-300"
                      />
                    </div>
                  </div>

                  {/* 适配飞机号 */}
                  <div className="mt-6">
                    <Label className="text-gray-700 text-base font-semibold mb-3 block">适配飞机号</Label>
                    <div className="flex gap-2 mb-3">
                      <Input
                        value={tempAircraftNumber}
                        onChange={(e) => setTempAircraftNumber(e.target.value)}
                        placeholder="输入飞机号，例如: B-1234"
                        className="flex-1 bg-white border-gray-300"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleAddEditAircraftNumber();
                          }
                        }}
                      />
                      <Button
                        type="button"
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={handleAddEditAircraftNumber}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        添加
                      </Button>
                    </div>
                    {editingLibrary.aircraftNumbers.length > 0 ? (
                      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-32 overflow-y-auto">
                        <div className="flex flex-wrap gap-2">
                          {editingLibrary.aircraftNumbers.map((number, index) => (
                            <div
                              key={index}
                              className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-gray-300 rounded text-sm"
                            >
                              <span className="text-gray-700">{number}</span>
                              <button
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
                      <div className="border border-gray-200 rounded-lg p-4 text-center text-gray-500 text-sm">
                        暂无适配飞机号
                      </div>
                    )}
                  </div>

                  {/* 压缩包规则 */}
                  <div className="mt-6">
                    <Label className="text-gray-700 text-base font-semibold mb-3 block">压缩包规则</Label>
                    <div className="flex gap-2 mb-3">
                      <Input
                        value={tempZipRule}
                        onChange={(e) => setTempZipRule(e.target.value)}
                        placeholder="输入规则，例如: raw.dat 或 .*.(dat|DAT)"
                        className="flex-1 bg-white border-gray-300 font-mono text-sm"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleAddEditZipRule();
                          }
                        }}
                      />
                      <Button
                        type="button"
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={handleAddEditZipRule}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        添加
                      </Button>
                    </div>
                    {editingLibrary.zipRules.length > 0 ? (
                      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-40 overflow-y-auto">
                        <div className="space-y-2">
                          {editingLibrary.zipRules.map((rule, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between px-3 py-2 bg-white border border-gray-300 rounded text-sm"
                            >
                              <span className="text-gray-700 font-mono flex-1">{rule}</span>
                              <button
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
                      <div className="border border-gray-200 rounded-lg p-4 text-center text-gray-500 text-sm">
                        暂无压缩包规则
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 底部按钮 */}
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <Button
                variant="outline"
                onClick={() => setEditDialogOpen(false)}
              >
                取消
              </Button>
              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={handleSaveEdit}
              >
                保存修改
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
