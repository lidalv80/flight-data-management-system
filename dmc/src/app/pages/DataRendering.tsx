import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Plus, X, ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useState, useEffect } from "react";

// 航班数据接口
interface FlightData {
  id: number;
  flightNumber: string;
  aircraftNumber: string;
  route: string;
  date: string;
}

// SD仪表接口
interface SDInstrument {
  id: string;
  name: string;
  count: number;
}

// 参数接口
interface Parameter {
  id: string;
  englishName: string;
  chineseName: string;
}

// 航段接口
interface Segment {
  id: string;
  name: string;
}

// 模拟航班数据
const mockFlights: FlightData[] = [
  { id: 1, flightNumber: 'KL2430', aircraftNumber: 'KL2430', route: 'WNS', date: '2026-03-19' },
  { id: 2, flightNumber: 'KL9118', aircraftNumber: 'KL2430', route: 'WNS', date: '2026-03-19' },
  { id: 3, flightNumber: 'B-4729', aircraftNumber: 'KL9012', route: 'WAMT', date: '2026-03-19' },
  { id: 4, flightNumber: 'B-9112', aircraftNumber: 'KL2611', route: 'DOGG', date: '2026-03-19' },
  { id: 5, flightNumber: 'B-9847', aircraftNumber: 'KL2094', route: 'WAMT', date: '2026-03-19' },
  { id: 6, flightNumber: 'B-2642', aircraftNumber: 'KL2682', route: 'WAMT', date: '2026-03-19' },
  { id: 7, flightNumber: 'B-1714', aircraftNumber: 'CA8145', route: 'ZBAA', date: '2026-03-19' },
  { id: 8, flightNumber: 'B-4289', aircraftNumber: 'KA1152', route: 'ZBAD', date: '2026-03-19' },
  { id: 9, flightNumber: 'B-5196', aircraftNumber: 'CZ1421', route: 'ZGGG', date: '2026-03-19' },
  { id: 10, flightNumber: 'B-9801', aircraftNumber: 'MU7180', route: 'ZGHA', date: '2026-03-19' }
];

// SD仪表列表
const sdInstruments: SDInstrument[] = [
  { id: 'SD-APU', name: 'SD-APU', count: 1 },
  { id: 'SD-发动机', name: 'SD-发动机', count: 0 },
  { id: 'SD-常用', name: 'SD-常用', count: 0 },
  { id: 'SD-座舱压力', name: 'SD-座舱压力', count: 0 },
  { id: 'SD-引气', name: 'SD-引气', count: 0 },
  { id: 'SD-液压', name: 'SD-液压', count: 0 },
  { id: 'SD-燃油', name: 'SD-燃油', count: 0 },
  { id: 'SD-电源', name: 'SD-电源', count: 0 },
  { id: 'SD-空调', name: 'SD-空调', count: 0 },
  { id: 'SD-轮页面', name: 'SD-轮页面', count: 0 },
  { id: 'SD-门/氧气', name: 'SD-门/氧气', count: 0 },
  { id: 'SD-飞控', name: 'SD-飞控', count: 0 }
];

// APU参数列表
const apuParameters: Parameter[] = [
  { id: '1', englishName: 'APU page', chineseName: '辅助动力装置页面' },
  { id: '2', englishName: 'APU GEN LINE CNTOR', chineseName: 'APU发电机线性连接器' },
  { id: '3', englishName: 'APU MASTER SW P/B OFF', chineseName: 'APU主开关 按钮关断' },
  { id: '4', englishName: 'FUEL APU FIRE VALVE FC', chineseName: 'APU火警阀门关全关闭' },
  { id: '5', englishName: 'FUEL APU FIRE VALVE F0', chineseName: 'APU火警阀门关全打开' },
  { id: '6', englishName: 'APU FUEL NO LOW PRESSURE', chineseName: 'APU燃油未低压' },
  { id: '7', englishName: 'APU AIR INTAKE FLAP NFO', chineseName: 'APU进气折流板未完全打开' },
  { id: '8', englishName: 'APU AIR INTAKE FLAP NFC', chineseName: 'APU进气折流板未完全关闭' },
  { id: '9', englishName: 'APU NOT AVAILABLE', chineseName: 'APU不可用' },
  { id: '10', englishName: 'APU OIL LOW LEVEL', chineseName: 'APU低油油量' },
  { id: '11', englishName: 'APU SPEED (NA)', chineseName: '辅助动力装置速度' },
  { id: '12', englishName: 'APU OIL TEMPERATURE', chineseName: 'APU滑油温度' },
  { id: '13', englishName: 'APU BLEED', chineseName: 'APU引气' },
  { id: '14', englishName: 'APU EGT', chineseName: 'APU排气温度' }
];

// 航段列表
const segments: Segment[] = [
  { id: '1', name: 'B-7385' },
  { id: '2', name: 'B-4291' },
  { id: '3', name: 'B-5186' },
  { id: '4', name: 'B-4627' },
  { id: '5', name: 'B-2620' }
];

// 模拟参数趋势数据
const generateParameterData = () => {
  const data = [];
  for (let i = 0; i <= 60; i += 5) {
    data.push({
      time: `${i}`,
      altitude: 8000 + Math.sin(i / 10) * 1000 + Math.random() * 200,
      temperature: 15 + Math.cos(i / 8) * 5 + Math.random() * 2
    });
  }
  return data;
};

export default function DataRendering() {
  const [flights, setFlights] = useState<FlightData[]>(mockFlights);
  const [selectedFlight, setSelectedFlight] = useState<FlightData | null>(null);
  const [flightSelectorOpen, setFlightSelectorOpen] = useState(false);
  const [instrumentDialogOpen, setInstrumentDialogOpen] = useState(false);
  const [segmentDialogOpen, setSegmentDialogOpen] = useState(false);
  const [selectedInstrument, setSelectedInstrument] = useState<string>('');
  const [searchEnglish, setSearchEnglish] = useState('');
  const [searchChinese, setSearchChinese] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSegmentTab, setSelectedSegmentTab] = useState('guide');
  const [parameterData] = useState(generateParameterData());
  const [flightSearchKeyword, setFlightSearchKeyword] = useState('');

  // 页面加载时选择第一个航班
  useEffect(() => {
    if (mockFlights.length > 0) {
      setSelectedFlight(mockFlights[0]);
    }
  }, []);

  // 过滤航班
  const filteredFlights = flights.filter(flight =>
    flight.flightNumber.toLowerCase().includes(flightSearchKeyword.toLowerCase()) ||
    flight.aircraftNumber.toLowerCase().includes(flightSearchKeyword.toLowerCase()) ||
    flight.route.toLowerCase().includes(flightSearchKeyword.toLowerCase()) ||
    flight.date.includes(flightSearchKeyword)
  );

  // 过滤参数
  const filteredParameters = apuParameters.filter(param =>
    param.englishName.toLowerCase().includes(searchEnglish.toLowerCase()) &&
    param.chineseName.includes(searchChinese)
  );

  const parametersPerPage = 10;
  const totalPages = Math.ceil(filteredParameters.length / parametersPerPage);
  const paginatedParameters = filteredParameters.slice(
    (currentPage - 1) * parametersPerPage,
    currentPage * parametersPerPage
  );

  const handleSelectFlight = (flight: FlightData) => {
    setSelectedFlight(flight);
    setFlightSelectorOpen(false);
  };

  const handleOpenInstrumentDialog = () => {
    setSelectedInstrument('');
    setSearchEnglish('');
    setSearchChinese('');
    setCurrentPage(1);
    setInstrumentDialogOpen(true);
  };

  if (!selectedFlight) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">加载中...</p>
      </div>
    );
  }

  return (
    <div className="flex gap-4 h-[calc(100vh-120px)]">
      {/* 左侧边栏 */}
      <div className="w-64 flex-shrink-0 space-y-4">
        {/* SD仪表列表 */}
        <Card className="p-4 bg-white border-gray-200">
          {sdInstruments.map((instrument) => (
            <div
              key={instrument.id}
              className="flex items-center justify-between py-2 px-3 mb-2 rounded hover:bg-gray-50 cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ChevronDown className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-700">{instrument.name}</span>
              </div>
              {instrument.count > 0 && (
                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 text-xs">
                  {instrument.count}
                </Badge>
              )}
            </div>
          ))}
        </Card>

        {/* 添加仪表及参数按钮 */}
        <Button
          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          onClick={handleOpenInstrumentDialog}
        >
          添加仪表及参数
        </Button>
      </div>

      {/* 主内容区域 */}
      <div className="flex-1 space-y-4 overflow-auto">
        {/* 航班信息头部 */}
        <Card className="p-4 bg-white border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div>
                <span className="text-sm text-gray-500">航班号</span>
                <p className="text-lg font-semibold text-gray-800">{selectedFlight.flightNumber}</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">机型</span>
                <p className="text-lg font-semibold text-gray-800">B 737-9 MAX</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">航段</span>
                <p className="text-lg font-semibold text-gray-800">WNS - ZJTW</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">日期</span>
                <p className="text-lg font-semibold text-gray-800">{selectedFlight.date}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => setFlightSelectorOpen(true)}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSegmentDialogOpen(true)}
              >
                自维修
              </Button>
            </div>
          </div>
        </Card>

        {/* 主内容标签页 */}
        <Card className="p-6 bg-white border-gray-200">
          <Tabs defaultValue="data" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-6">
              <TabsTrigger value="info">航班信息</TabsTrigger>
              <TabsTrigger value="data">数据</TabsTrigger>
              <TabsTrigger value="chart">结论</TabsTrigger>
              <TabsTrigger value="report">报告</TabsTrigger>
            </TabsList>

            {/* 航班信息 */}
            <TabsContent value="info" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">基本信息</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">航班号：</span>
                      <span className="text-sm font-medium text-gray-800">{selectedFlight.flightNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">机型：</span>
                      <span className="text-sm font-medium text-gray-800">B 737-9 MAX</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">航段：</span>
                      <span className="text-sm font-medium text-gray-800">WNS - ZJTW</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">日期：</span>
                      <span className="text-sm font-medium text-gray-800">{selectedFlight.date}</span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* 数据 */}
            <TabsContent value="data" className="space-y-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-700">参数趋势</h3>
                  <Select defaultValue="1h">
                    <SelectTrigger className="w-24 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1h">1小时</SelectItem>
                      <SelectItem value="2h">2小时</SelectItem>
                      <SelectItem value="all">全程</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={parameterData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="time" stroke="#6b7280" fontSize={12} />
                    <YAxis yAxisId="left" stroke="#10b981" fontSize={12} />
                    <YAxis yAxisId="right" orientation="right" stroke="#3b82f6" fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="altitude" stroke="#10b981" strokeWidth={2} name="高度" dot={false} />
                    <Line yAxisId="right" type="monotone" dataKey="temperature" stroke="#3b82f6" strokeWidth={2} name="温度" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            {/* 结论 */}
            <TabsContent value="chart" className="space-y-4">
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-4">飞行分析结论</h3>
                <p className="text-sm text-gray-600">暂无结论数据</p>
              </div>
            </TabsContent>

            {/* 报告 */}
            <TabsContent value="report" className="space-y-4">
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-4">飞行报告</h3>
                <p className="text-sm text-gray-600">暂无报告数据</p>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>

      {/* 添加航班对话框 */}
      <Dialog open={flightSelectorOpen} onOpenChange={setFlightSelectorOpen}>
        <DialogContent className="max-w-[600px] bg-white border-gray-200 p-0 [&>button]:hidden">
          <div className="flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
              <DialogTitle className="text-xl text-gray-800">添加航班</DialogTitle>
              <button onClick={() => setFlightSelectorOpen(false)} className="text-gray-600 hover:text-gray-900">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-6 py-4">
              <div className="flex gap-2 mb-4">
                <Input
                  placeholder="航班号/机号/航段/日期"
                  value={flightSearchKeyword}
                  onChange={(e) => setFlightSearchKeyword(e.target.value)}
                  className="flex-1"
                />
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Search className="h-4 w-4" />
                </Button>
              </div>

              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow className="border-gray-200">
                      <TableHead className="text-gray-700 text-center">航班号</TableHead>
                      <TableHead className="text-gray-700 text-center">机号</TableHead>
                      <TableHead className="text-gray-700 text-center">航段</TableHead>
                      <TableHead className="text-gray-700 text-center">日期</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredFlights.map((flight) => (
                      <TableRow
                        key={flight.id}
                        className={`border-gray-200 hover:bg-gray-50 cursor-pointer ${selectedFlight?.id === flight.id ? 'bg-blue-50' : ''}`}
                        onClick={() => handleSelectFlight(flight)}
                      >
                        <TableCell className="text-gray-700 text-center">{flight.flightNumber}</TableCell>
                        <TableCell className="text-gray-700 text-center">{flight.aircraftNumber}</TableCell>
                        <TableCell className="text-gray-700 text-center">{flight.route}</TableCell>
                        <TableCell className="text-gray-700 text-center">{flight.date}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex items-center justify-between mt-4">
                <span className="text-sm text-gray-600">共 {filteredFlights.length} 条</span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setFlightSelectorOpen(false)}>取消</Button>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white" size="sm">确定</Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 自维修选择对话框 */}
      <Dialog open={segmentDialogOpen} onOpenChange={setSegmentDialogOpen}>
        <DialogContent className="max-w-[500px] bg-white border-gray-200 p-0 [&>button]:hidden">
          <div className="flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
              <DialogTitle className="text-xl text-gray-800">自维修选</DialogTitle>
              <button onClick={() => setSegmentDialogOpen(false)} className="text-gray-600 hover:text-gray-900">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-6 py-4">
              <Tabs value={selectedSegmentTab} onValueChange={setSelectedSegmentTab}>
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="guide">维修指引</TabsTrigger>
                  <TabsTrigger value="segment">添加航段</TabsTrigger>
                </TabsList>

                <TabsContent value="guide" className="space-y-4">
                  <p className="text-sm text-gray-600">暂无维修指引</p>
                </TabsContent>

                <TabsContent value="segment" className="space-y-4">
                  <div className="space-y-2">
                    {segments.map((segment) => (
                      <div key={segment.id} className="border border-gray-200 rounded p-3 hover:bg-gray-50 cursor-pointer">
                        <span className="text-sm text-gray-700">{segment.name}</span>
                      </div>
                    ))}
                  </div>
                  <div className="text-sm text-gray-600 mt-4">共 {segments.length} 条</div>
                </TabsContent>
              </Tabs>

              <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-gray-200">
                <Button variant="outline" size="sm" onClick={() => setSegmentDialogOpen(false)}>取消</Button>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white" size="sm">确定</Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 添加仪表及参数对话框 */}
      <Dialog open={instrumentDialogOpen} onOpenChange={setInstrumentDialogOpen}>
        <DialogContent className="max-w-[1000px] bg-white border-gray-200 p-0 [&>button]:hidden">
          <div className="flex flex-col max-h-[80vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
              <DialogTitle className="text-xl text-gray-800">添加仪表及参数</DialogTitle>
              <button onClick={() => setInstrumentDialogOpen(false)} className="text-gray-600 hover:text-gray-900">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-6 py-6 flex-1 overflow-y-auto">
              <div className="space-y-6">
                {/* 第一步：选择仪表名称 */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">1. 选择仪表名称</h3>
                  <Select value={selectedInstrument} onValueChange={setSelectedInstrument}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="请选择仪表" />
                    </SelectTrigger>
                    <SelectContent>
                      {sdInstruments.map((instrument) => (
                        <SelectItem key={instrument.id} value={instrument.id}>{instrument.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* 第二步：选择参数 */}
                {selectedInstrument && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">2. 选择参数（含中文/英文名称）</h3>

                    <div className="flex gap-2 mb-4">
                      <Input
                        placeholder="参数英文名"
                        value={searchEnglish}
                        onChange={(e) => setSearchEnglish(e.target.value)}
                        className="flex-1"
                      />
                      <Input
                        placeholder="请输入"
                        value={searchChinese}
                        onChange={(e) => setSearchChinese(e.target.value)}
                        className="flex-1"
                      />
                      <Button className="bg-blue-600 hover:bg-blue-700 text-white">查询</Button>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-gray-600">共 {filteredParameters.length} 条</span>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                          disabled={currentPage === 1}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-sm text-gray-700">{currentPage}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                          disabled={currentPage === totalPages}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {paginatedParameters.map((param) => (
                        <div
                          key={param.id}
                          className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                          <p className="text-sm font-medium text-gray-800 mb-1">{param.englishName}</p>
                          <p className="text-xs text-gray-600">{param.chineseName}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <Button variant="outline" onClick={() => setInstrumentDialogOpen(false)}>关闭</Button>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">确定</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
