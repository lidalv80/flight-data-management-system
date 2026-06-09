import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Checkbox } from "../components/ui/checkbox";
import { ArrowLeft, Search, Plus, Minus, X, Trash2, ChevronUp, ChevronDown, Maximize2, Upload, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router";
import { Resizable } from "re-resizable";
import { csvParametersData, ParameterData } from "../data/parametersData";

interface DisplayCharacter {
  id: number;
  sequence: number;
  value: string;
  displayChar: string;
}

interface Parameter extends ParameterData {
  id: number;
  displayConfigs: Array<{
    sequence: number;
    group: number;
    groupSeq: number;
    letter: string;
    highBit: number;
    lowBit: number;
    charLength: number;
    radix: string;
    offset: number;
    value: number;
    reserved: string;
    displayChar: string;
  }>;
  displayCharacters: DisplayCharacter[];
}

export default function DataParsingParameters() {
  const navigate = useNavigate();
  const location = useLocation();
  const library = location.state?.library;

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedParameter, setSelectedParameter] = useState<Parameter | null>(null);
  const [originalParameter, setOriginalParameter] = useState<Parameter | null>(null);
  const [dialogSize, setDialogSize] = useState({ width: 1600, height: 800 });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [newParam, setNewParam] = useState<Partial<ParameterData>>({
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
    group: "1"
  });

  // 从CSV文件加载参数数据
  const [parameters, setParameters] = useState<Parameter[]>(() => {
    return csvParametersData.map((param, index) => ({
      ...param,
      id: index + 1,
      displayConfigs: [],
      displayCharacters: []
    }));
  });

  const handleEdit = (param: Parameter) => {
    // 深拷贝参数对象，避免直接修改原数据
    const paramCopy = JSON.parse(JSON.stringify(param));
    setSelectedParameter(paramCopy);
    setOriginalParameter(JSON.parse(JSON.stringify(param)));
    setEditDialogOpen(true);
  };

  // 检查是否有修改
  const hasChanges = () => {
    if (!selectedParameter || !originalParameter) return false;
    return JSON.stringify(selectedParameter) !== JSON.stringify(originalParameter);
  };

  // 保存修改
  const handleSaveParameter = () => {
    if (!selectedParameter) return;

    // 更新参数列表
    const updatedParameters = parameters.map(param =>
      param.id === selectedParameter.id ? selectedParameter : param
    );
    setParameters(updatedParameters);

    // 关闭对话框
    setEditDialogOpen(false);
    setSelectedParameter(null);
    setOriginalParameter(null);
  };

  const handleAddDisplayConfig = () => {
    if (selectedParameter) {
      const newConfig = {
        sequence: (selectedParameter.displayConfigs.length + 1),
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
        displayChar: ""
      };
      setSelectedParameter({
        ...selectedParameter,
        displayConfigs: [...selectedParameter.displayConfigs, newConfig]
      });
    }
  };

  const handleRemoveDisplayConfig = (index: number) => {
    if (selectedParameter) {
      const newConfigs = selectedParameter.displayConfigs.filter((_, i) => i !== index);
      setSelectedParameter({
        ...selectedParameter,
        displayConfigs: newConfigs
      });
    }
  };

  const handleAddDisplayCharacter = () => {
    if (selectedParameter) {
      const newChar: DisplayCharacter = {
        id: Date.now(),
        sequence: selectedParameter.displayCharacters.length + 1,
        value: "",
        displayChar: ""
      };
      setSelectedParameter({
        ...selectedParameter,
        displayCharacters: [...selectedParameter.displayCharacters, newChar]
      });
    }
  };

  const handleRemoveDisplayCharacter = (id: number) => {
    if (selectedParameter) {
      const newChars = selectedParameter.displayCharacters.filter(char => char.id !== id);
      setSelectedParameter({
        ...selectedParameter,
        displayCharacters: newChars
      });
    }
  };

  // 选择参数
  const handleSelectParameter = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // 全选/取消全选
  const handleSelectAll = () => {
    if (selectedIds.length === currentParameters.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(currentParameters.map(p => p.id));
    }
  };

  // 删除单个参数
  const handleDeleteParameter = (id: number) => {
    if (confirm("确定要删除这个参数吗？")) {
      setParameters(parameters.filter(p => p.id !== id));
      setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
    }
  };

  // 批量删除参数
  const handleBatchDelete = () => {
    if (selectedIds.length === 0) {
      alert("请先选择要删除的参数");
      return;
    }
    if (confirm(`确定要删除选中的 ${selectedIds.length} 个参数吗？`)) {
      setParameters(parameters.filter(p => !selectedIds.includes(p.id)));
      setSelectedIds([]);
    }
  };

  // 导出CSV
  const handleExportCSV = () => {
    const headers = ['序号', '参数名称', '单位', '数据类型', '参数描述', 'word', 'bitEnd', 'bitStart', '副帧', '系数', '符号位', 'PART', '频率', 'group'];
    const csvContent = [
      headers.join(','),
      ...parameters.map((param) => [
        param.序号,
        param.参数名称,
        param.单位,
        param.数据类型,
        param.参数描述,
        param.word,
        param.bitEnd,
        param.bitStart,
        param.副帧,
        param.系数,
        param.符号位,
        param.PART,
        param.频率,
        param.group
      ].join(','))
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `参数表_${library?.libraryName || 'export'}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 导入CSV
  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim());

      // 跳过标题行
      const dataLines = lines.slice(1);

      const newParams: Parameter[] = dataLines.map((line, index) => {
        const values = line.split(',').map(v => v.trim());
        return {
          id: Date.now() + index,
          序号: values[0] || '',
          参数名称: values[1] || '',
          单位: values[2] || '',
          数据类型: values[3] || 'DIS',
          参数描述: values[4] || '',
          word: values[5] || '',
          bitEnd: values[6] || '',
          bitStart: values[7] || '',
          副帧: values[8] || '',
          系数: values[9] || '',
          符号位: values[10] || '',
          PART: values[11] || '',
          频率: values[12] || '',
          group: values[13] || '',
          displayConfigs: [],
          displayCharacters: []
        };
      });

      setParameters([...parameters, ...newParams]);
    };
    reader.readAsText(file);

    // 清空input值以便可以重复导入同一个文件
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 分页计算
  const totalPages = Math.ceil(parameters.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentParameters = parameters.slice(startIndex, endIndex);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleAddParameter = () => {
    // 验证必填项
    if (!newParam.参数名称?.trim()) {
      alert("请输入参数名称");
      return;
    }
    if (!newParam.数据类型?.trim()) {
      alert("请选择数据类型");
      return;
    }

    // 创建新参数
    const parameter: Parameter = {
      id: Date.now(),
      序号: String(parameters.length + 1),
      参数名称: newParam.参数名称 || "",
      单位: newParam.单位 || "",
      数据类型: newParam.数据类型 || "DIS",
      参数描述: newParam.参数描述 || "",
      word: newParam.word || "",
      bitEnd: newParam.bitEnd || "",
      bitStart: newParam.bitStart || "",
      副帧: newParam.副帧 || "ALL",
      系数: newParam.系数 || "1.0",
      符号位: newParam.符号位 || "0",
      PART: newParam.PART || "1",
      频率: newParam.频率 || "1.000",
      group: newParam.group || "1",
      displayConfigs: [],
      displayCharacters: []
    };

    // 添加到参数列表
    setParameters([...parameters, parameter]);

    // 关闭对话框并重置表单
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
      group: "1"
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
        <Button
          onClick={() => navigate("/data-parsing")}
          variant="outline"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
        <h2 className="text-xl text-gray-800">译码库参数表 - {library.libraryName}</h2>
      </div>

      <Card className="p-6 bg-white border-gray-200">
        {/* 筛选控件 */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">参数名称:</span>
            <Input
              placeholder="搜索参数"
              className="w-48 bg-white border-gray-300"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">数据类型:</span>
            <Select>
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
              onClick={() => setAddDialogOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              新增参数
            </Button>
            {selectedIds.length > 0 && (
              <Button
                size="sm"
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={handleBatchDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                批量删除 ({selectedIds.length})
              </Button>
            )}
            <Button
              size="sm"
              className="bg-purple-600 hover:bg-purple-700 text-white"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4 mr-2" />
              导入CSV
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleImportCSV}
            />
            <Button
              size="sm"
              className="bg-orange-600 hover:bg-orange-700 text-white"
              onClick={handleExportCSV}
            >
              <Download className="h-4 w-4 mr-2" />
              导出CSV
            </Button>
          </div>
        </div>

        {/* 参数表格 */}
        <div className="border border-gray-200 rounded-lg overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow className="border-gray-200 hover:bg-gray-50">
                <TableHead className="text-gray-700 text-center w-12">
                  <Checkbox
                    checked={selectedIds.length === currentParameters.length && currentParameters.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead className="text-gray-700 text-center w-16">序号</TableHead>
                <TableHead className="text-gray-700 text-center">参数名称</TableHead>
                <TableHead className="text-gray-700 text-center">单位</TableHead>
                <TableHead className="text-gray-700 text-center">数据类型</TableHead>
                <TableHead className="text-gray-700 text-center">参数描述</TableHead>
                <TableHead className="text-gray-700 text-center">word</TableHead>
                <TableHead className="text-gray-700 text-center">bitEnd</TableHead>
                <TableHead className="text-gray-700 text-center">bitStart</TableHead>
                <TableHead className="text-gray-700 text-center">副帧</TableHead>
                <TableHead className="text-gray-700 text-center">系数</TableHead>
                <TableHead className="text-gray-700 text-center">符号位</TableHead>
                <TableHead className="text-gray-700 text-center">PART</TableHead>
                <TableHead className="text-gray-700 text-center">频率</TableHead>
                <TableHead className="text-gray-700 text-center">group</TableHead>
                <TableHead className="text-gray-700 text-center">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentParameters.map((param, index) => (
                <TableRow key={param.id} className="border-gray-200 hover:bg-gray-50">
                  <TableCell className="text-center">
                    <Checkbox
                      checked={selectedIds.includes(param.id)}
                      onCheckedChange={() => handleSelectParameter(param.id)}
                    />
                  </TableCell>
                  <TableCell className="text-gray-700 text-center">{param.序号}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.参数名称}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.单位}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.数据类型}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.参数描述}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.word}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.bitEnd}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.bitStart}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.副帧}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.系数}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.符号位}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.PART}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.频率}</TableCell>
                  <TableCell className="text-gray-700 text-center">{param.group}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-blue-600 hover:text-blue-700 hover:bg-gray-100"
                        onClick={() => handleEdit(param)}
                      >
                        编辑
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-gray-100"
                        onClick={() => handleDeleteParameter(param.id)}
                      >
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* 分页控件 */}
        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-gray-600">
            共 <span className="font-semibold text-gray-900">{parameters.length}</span> 条记录，
            当前第 <span className="font-semibold text-gray-900">{currentPage}</span> / {totalPages} 页，
            显示第 <span className="font-semibold text-gray-900">{startIndex + 1}</span> - <span className="font-semibold text-gray-900">{Math.min(endIndex, parameters.length)}</span> 条
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className="disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              上一页
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                // 只显示当前页附近的页码
                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 2 && page <= currentPage + 2)
                ) {
                  return (
                    <Button
                      key={page}
                      variant={page === currentPage ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className={page === currentPage ? "bg-blue-600 text-white hover:bg-blue-700" : ""}
                    >
                      {page}
                    </Button>
                  );
                } else if (page === currentPage - 3 || page === currentPage + 3) {
                  return <span key={page} className="px-2 text-gray-500">...</span>;
                }
                return null;
              })}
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

      {/* 参数编辑弹窗 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="!max-w-none !w-auto bg-white border-gray-200 p-0 gap-0 [&>button]:hidden overflow-hidden">
          <Resizable
            size={{ width: dialogSize.width, height: dialogSize.height }}
            onResizeStop={(e, direction, ref, d) => {
              setDialogSize({
                width: dialogSize.width + d.width,
                height: dialogSize.height + d.height
              });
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
              )
            }}
          >
            <div className="flex flex-col h-full overflow-hidden">
              {/* 自定义标题栏 */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
                <DialogTitle className="text-xl text-gray-800">查看采集参数</DialogTitle>
                <button
                  onClick={() => setEditDialogOpen(false)}
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* 参数编辑内容 */}
              <div className="flex-1 px-6 py-4 overflow-y-auto">
                {selectedParameter && (
              <div className="space-y-6">
                {/* 基本信息 */}
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label className="text-gray-700">序号</Label>
                    <Input
                      value={selectedParameter.序号}
                      className="mt-1.5 bg-white border-gray-300"
                      readOnly
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700">参数名称</Label>
                    <Input
                      value={selectedParameter.参数名称}
                      onChange={(e) => setSelectedParameter({ ...selectedParameter, 参数名称: e.target.value })}
                      className="mt-1.5 bg-white border-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700">单位</Label>
                    <Input
                      value={selectedParameter.单位}
                      onChange={(e) => setSelectedParameter({ ...selectedParameter, 单位: e.target.value })}
                      className="mt-1.5 bg-white border-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700">数据类型</Label>
                    <Select
                      value={selectedParameter.数据类型}
                      onValueChange={(value) => setSelectedParameter({ ...selectedParameter, 数据类型: value })}
                    >
                      <SelectTrigger className="mt-1.5">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DIS">DIS</SelectItem>
                        <SelectItem value="BNR">BNR</SelectItem>
                        <SelectItem value="BCD">BCD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-gray-700">参数描述</Label>
                    <Input
                      value={selectedParameter.参数描述}
                      onChange={(e) => setSelectedParameter({ ...selectedParameter, 参数描述: e.target.value })}
                      className="mt-1.5 bg-white border-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700">word</Label>
                    <Input
                      value={selectedParameter.word}
                      onChange={(e) => setSelectedParameter({ ...selectedParameter, word: e.target.value })}
                      className="mt-1.5 bg-white border-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700">bitEnd</Label>
                    <Input
                      value={selectedParameter.bitEnd}
                      onChange={(e) => setSelectedParameter({ ...selectedParameter, bitEnd: e.target.value })}
                      className="mt-1.5 bg-white border-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700">bitStart</Label>
                    <Input
                      value={selectedParameter.bitStart}
                      onChange={(e) => setSelectedParameter({ ...selectedParameter, bitStart: e.target.value })}
                      className="mt-1.5 bg-white border-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700">副帧</Label>
                    <Input
                      value={selectedParameter.副帧}
                      onChange={(e) => setSelectedParameter({ ...selectedParameter, 副帧: e.target.value })}
                      className="mt-1.5 bg-white border-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700">系数</Label>
                    <Input
                      value={selectedParameter.系数}
                      onChange={(e) => setSelectedParameter({ ...selectedParameter, 系数: e.target.value })}
                      className="mt-1.5 bg-white border-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700">符号位</Label>
                    <Input
                      value={selectedParameter.符号位}
                      onChange={(e) => setSelectedParameter({ ...selectedParameter, 符号位: e.target.value })}
                      className="mt-1.5 bg-white border-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700">PART</Label>
                    <Input
                      value={selectedParameter.PART}
                      onChange={(e) => setSelectedParameter({ ...selectedParameter, PART: e.target.value })}
                      className="mt-1.5 bg-white border-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700">频率</Label>
                    <Input
                      value={selectedParameter.频率}
                      onChange={(e) => setSelectedParameter({ ...selectedParameter, 频率: e.target.value })}
                      className="mt-1.5 bg-white border-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-700">group</Label>
                    <Input
                      value={selectedParameter.group}
                      onChange={(e) => setSelectedParameter({ ...selectedParameter, group: e.target.value })}
                      className="mt-1.5 bg-white border-gray-300"
                    />
                  </div>
                </div>

                {/* 添加记录 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-gray-700">添加记录</Label>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={handleAddDisplayConfig}>
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (selectedParameter && selectedParameter.displayConfigs.length > 0) {
                            handleRemoveDisplayConfig(selectedParameter.displayConfigs.length - 1);
                          }
                        }}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* 显示配置表格 */}
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader className="bg-gray-50">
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
                          <TableHead className="text-gray-700 text-center">偏检</TableHead>
                          <TableHead className="text-gray-700 text-center">显示字符</TableHead>
                          <TableHead className="text-gray-700 text-center">操作</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedParameter.displayConfigs.map((config, index) => (
                          <TableRow key={index} className="border-gray-200">
                            <TableCell className="text-gray-700 text-center">{config.sequence}</TableCell>
                            <TableCell className="text-center">
                              <Input value={config.group} className="h-8 w-16 text-center" />
                            </TableCell>
                            <TableCell className="text-center">
                              <Input value={config.groupSeq} className="h-8 w-16 text-center" />
                            </TableCell>
                            <TableCell className="text-center">
                              <Input value={config.letter} className="h-8 w-20 text-center" />
                            </TableCell>
                            <TableCell className="text-center">
                              <Input value={config.highBit} className="h-8 w-16 text-center" />
                            </TableCell>
                            <TableCell className="text-center">
                              <Input value={config.lowBit} className="h-8 w-16 text-center" />
                            </TableCell>
                            <TableCell className="text-center">
                              <Input value={config.charLength} className="h-8 w-16 text-center" />
                            </TableCell>
                            <TableCell className="text-center">
                              <Select
                                value={config.radix}
                                onValueChange={(value) => {
                                  const newConfigs = selectedParameter.displayConfigs.map((c, i) =>
                                    i === index ? { ...c, radix: value } : c
                                  );
                                  setSelectedParameter({
                                    ...selectedParameter,
                                    displayConfigs: newConfigs
                                  });
                                }}
                              >
                                <SelectTrigger className="h-8 w-20">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="ALL">ALL</SelectItem>
                                  <SelectItem value="1,3">1,3</SelectItem>
                                  <SelectItem value="2,4">2,4</SelectItem>
                                  <SelectItem value="1">1</SelectItem>
                                  <SelectItem value="2">2</SelectItem>
                                  <SelectItem value="3">3</SelectItem>
                                  <SelectItem value="4">4</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="text-center">
                              <Input value={config.offset} className="h-8 w-16 text-center" />
                            </TableCell>
                            <TableCell className="text-center">
                              <Input value={config.value} className="h-8 w-16 text-center" />
                            </TableCell>
                            <TableCell className="text-center">
                              <Input
                                value={config.displayChar}
                                className="h-8 w-24 text-center"
                                onChange={(e) => {
                                  const newConfigs = selectedParameter.displayConfigs.map((c, i) =>
                                    i === index ? { ...c, displayChar: e.target.value } : c
                                  );
                                  setSelectedParameter({
                                    ...selectedParameter,
                                    displayConfigs: newConfigs
                                  });
                                }}
                              />
                            </TableCell>
                            <TableCell className="text-center">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveDisplayConfig(index)}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                {/* 显示配置 */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-gray-700">显示配置</Label>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={handleAddDisplayCharacter}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded p-4 bg-gray-50">
                    {selectedParameter.displayCharacters.length === 0 ? (
                      <div className="text-center text-gray-500 py-4">
                        <p>暂无数据</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selectedParameter.displayCharacters.map((char) => (
                          <div key={char.id} className="flex items-center gap-2">
                            <Label className="text-gray-700 min-w-[60px]">序号</Label>
                            <Input
                              value={char.sequence}
                              className="w-20 bg-white"
                              onChange={(e) => {
                                const updated = selectedParameter.displayCharacters.map(c =>
                                  c.id === char.id ? { ...c, sequence: parseInt(e.target.value) || 0 } : c
                                );
                                setSelectedParameter({
                                  ...selectedParameter,
                                  displayCharacters: updated
                                });
                              }}
                            />
                            <Label className="text-gray-700 min-w-[40px]">值</Label>
                            <Input
                              value={char.value}
                              className="flex-1 bg-white"
                              onChange={(e) => {
                                const updated = selectedParameter.displayCharacters.map(c =>
                                  c.id === char.id ? { ...c, value: e.target.value } : c
                                );
                                setSelectedParameter({
                                  ...selectedParameter,
                                  displayCharacters: updated
                                });
                              }}
                            />
                            <Label className="text-gray-700 min-w-[80px]">显示字符</Label>
                            <Input
                              value={char.displayChar}
                              className="flex-1 bg-white"
                              onChange={(e) => {
                                const updated = selectedParameter.displayCharacters.map(c =>
                                  c.id === char.id ? { ...c, displayChar: e.target.value } : c
                                );
                                setSelectedParameter({
                                  ...selectedParameter,
                                  displayCharacters: updated
                                });
                              }}
                            />
                            <Button
                              variant="ghost"
                              size="sm"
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

                {/* 底部按钮 */}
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
                  {hasChanges() && (
                    <Button
                      className="px-8 bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={handleSaveParameter}
                    >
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

      {/* 新增参数对话框 */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-[700px] bg-white border-gray-200 p-0 [&>button]:hidden">
          <div className="flex flex-col">
            {/* 标题栏 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
              <DialogTitle className="text-xl text-gray-800">新增参数</DialogTitle>
              <button
                onClick={() => setAddDialogOpen(false)}
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 内容区域 */}
            <div className="px-6 py-6 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-700">参数名称 *</Label>
                  <Input
                    value={newParam.参数名称 || ""}
                    onChange={(e) => setNewParam({ ...newParam, 参数名称: e.target.value })}
                    placeholder="请输入参数名称"
                    className="mt-1.5 bg-white border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700">单位</Label>
                  <Input
                    value={newParam.单位 || ""}
                    onChange={(e) => setNewParam({ ...newParam, 单位: e.target.value })}
                    placeholder="请输入单位"
                    className="mt-1.5 bg-white border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700">数据类型 *</Label>
                  <Select value={newParam.数据类型} onValueChange={(value) => setNewParam({ ...newParam, 数据类型: value })}>
                    <SelectTrigger className="mt-1.5 bg-white border-gray-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DIS">DIS</SelectItem>
                      <SelectItem value="BNR">BNR</SelectItem>
                      <SelectItem value="BCD">BCD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-gray-700">参数描述</Label>
                  <Input
                    value={newParam.参数描述 || ""}
                    onChange={(e) => setNewParam({ ...newParam, 参数描述: e.target.value })}
                    placeholder="请输入参数描述"
                    className="mt-1.5 bg-white border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700">word</Label>
                  <Input
                    value={newParam.word || ""}
                    onChange={(e) => setNewParam({ ...newParam, word: e.target.value })}
                    placeholder="请输入word"
                    className="mt-1.5 bg-white border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700">bitEnd</Label>
                  <Input
                    value={newParam.bitEnd || ""}
                    onChange={(e) => setNewParam({ ...newParam, bitEnd: e.target.value })}
                    placeholder="请输入bitEnd"
                    className="mt-1.5 bg-white border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700">bitStart</Label>
                  <Input
                    value={newParam.bitStart || ""}
                    onChange={(e) => setNewParam({ ...newParam, bitStart: e.target.value })}
                    placeholder="请输入bitStart"
                    className="mt-1.5 bg-white border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700">副帧</Label>
                  <Select value={newParam.副帧} onValueChange={(value) => setNewParam({ ...newParam, 副帧: value })}>
                    <SelectTrigger className="mt-1.5 bg-white border-gray-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">ALL</SelectItem>
                      <SelectItem value="1,3">1,3</SelectItem>
                      <SelectItem value="2,4">2,4</SelectItem>
                      <SelectItem value="1">1</SelectItem>
                      <SelectItem value="2">2</SelectItem>
                      <SelectItem value="3">3</SelectItem>
                      <SelectItem value="4">4</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-gray-700">系数</Label>
                  <Input
                    value={newParam.系数 || ""}
                    onChange={(e) => setNewParam({ ...newParam, 系数: e.target.value })}
                    placeholder="请输入系数"
                    className="mt-1.5 bg-white border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700">符号位</Label>
                  <Input
                    value={newParam.符号位 || ""}
                    onChange={(e) => setNewParam({ ...newParam, 符号位: e.target.value })}
                    placeholder="请输入符号位"
                    className="mt-1.5 bg-white border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700">PART</Label>
                  <Input
                    value={newParam.PART || ""}
                    onChange={(e) => setNewParam({ ...newParam, PART: e.target.value })}
                    placeholder="请输入PART"
                    className="mt-1.5 bg-white border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700">频率</Label>
                  <Input
                    value={newParam.频率 || ""}
                    onChange={(e) => setNewParam({ ...newParam, 频率: e.target.value })}
                    placeholder="请输入频率"
                    className="mt-1.5 bg-white border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-gray-700">group</Label>
                  <Input
                    value={newParam.group || ""}
                    onChange={(e) => setNewParam({ ...newParam, group: e.target.value })}
                    placeholder="请输入group"
                    className="mt-1.5 bg-white border-gray-300"
                  />
                </div>
              </div>
            </div>

            {/* 底部按钮 */}
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <Button
                variant="outline"
                onClick={() => setAddDialogOpen(false)}
              >
                取消
              </Button>
              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={handleAddParameter}
              >
                确认添加
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
