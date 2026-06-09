import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { ArrowLeft, Search } from "lucide-react";
import { useNavigate, useLocation } from "react-router";

export default function DataAccessDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const record = location.state?.record;

  if (!record) {
    return (
      <div className="p-6">
        <Button onClick={() => navigate("/data-access")} className="mb-4">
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
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button
          onClick={() => navigate("/data-access")}
          variant="outline"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回
        </Button>
        <h2 className="text-xl text-gray-800">数据详情</h2>
      </div>

      <Card className="p-6 bg-white border-gray-200">
        {/* 基本信息区域 */}
        <div className="mb-6 w-full">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-gray-600">上传: #{record.id}</div>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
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
              <span className="text-gray-900">00:00:{String(Math.floor(Math.random() * 60)).padStart(2, '0')}</span>
            </div>
            <div>
              <span className="text-gray-600">状态: </span>
              <span className="text-gray-900">{record.processingStatus === '已完成' ? '正常' : record.processingStatus}</span>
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
              <span className="text-gray-900">online</span>
            </div>
            <div>
              <span className="text-gray-600">所属航司: </span>
              <span className="text-gray-900">{record.airline}</span>
            </div>
          </div>
        </div>

        {/* Tab切换 */}
        <Tabs defaultValue="flights" className="w-full">
          <TabsList className="grid grid-cols-2 bg-gray-100 border border-gray-300 w-auto">
            <TabsTrigger value="flights" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              航班详情
            </TabsTrigger>
            <TabsTrigger value="logs" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              处理日志
            </TabsTrigger>
          </TabsList>

          {/* 航班详情Tab */}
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
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">1</TableCell>
                    <TableCell className="text-gray-700 text-center text-sm">2026-01-30 14:03:15</TableCell>
                    <TableCell className="text-gray-700 text-center text-sm">2025-12-26 00:00:00</TableCell>
                    <TableCell className="text-blue-600 text-center">{record.registration}</TableCell>
                    <TableCell className="text-gray-700 text-center">00:00:03</TableCell>
                    <TableCell className="text-gray-700 text-center">{record.departureAirport} - {record.arrivalAirport}</TableCell>
                    <TableCell className="text-gray-700 text-center text-sm">{record.fileName}</TableCell>
                    <TableCell className="text-gray-700 text-center">{Math.floor(Math.random() * 90000000) + 10000000}</TableCell>
                    <TableCell className="text-gray-700 text-center">正常航班</TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-blue-600 hover:text-blue-700 hover:bg-gray-100"
                      >
                        <Search className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* 处理日志Tab */}
          <TabsContent value="logs" className="mt-4">
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableHead className="text-gray-700 text-center">序号</TableHead>
                    <TableHead className="text-gray-700 text-center">ip地址</TableHead>
                    <TableHead className="text-gray-700 text-center">操作事件</TableHead>
                    <TableHead className="text-gray-700 text-center">详情</TableHead>
                    <TableHead className="text-gray-700 text-center">耗时 (s)</TableHead>
                    <TableHead className="text-gray-700 text-center">时间</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">20</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">统计航班：开启航延数据集</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.016</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-24 11:00:55</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">21</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">参数计算：数据结构完整性检测</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.016</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-24 11:00:55</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">22</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">参数计算：上传文件内容</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.013</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-24 11:00:55</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">23</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">参数计算：开始上传文件</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.012</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-24 11:00:55</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">24</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">参数计算：生成数据IPO文件类型</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.019</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-24 11:00:55</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">25</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">参数计算：数据计算前检</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.014</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-24 11:00:55</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">26</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">参数计算：数据计算前处</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.017</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-24 11:00:55</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">27</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">参数计算：执行Java数据完整</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.014</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-24 11:00:55</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">28</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">参数计算：执行上传到项目配置</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.015</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-24 11:00:55</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">29</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">参数计算：数据节点审核阶段</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.018</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-24 11:00:55</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">30</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">统计航班：执行航班数据上传项目加载行打开请求</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.019</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-24 11:00:55</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">31</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">统计航班：节点数据收集成功输入数据</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.023</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-24 11:00:55</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">41</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">统计航班：航延数据收集成功输入数据</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.039</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-23 07:05:33</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">42</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">统计航班：航延txt文件完成数据录入</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.023</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-23 07:05:33</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">43</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">统计航班：工作csv产品协作</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.009</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-23 07:05:33</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">44</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">统计航班：数据解析完成</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.042</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-23 07:05:33</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">45</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">统计航班：开启航延行放批顺流</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.016</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-23 07:05:33</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">46</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">统计航班：解析航班获取当前活完整性功能实现前</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.007</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-23 07:05:32</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">47</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">统计航班：解析航延数据，校验载数据相同</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.17</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-23 07:05:32</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">48</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">统计航班：下载过行测算期检</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.42</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-23 07:05:32</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">49</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">统计航班：数据节点审核标，开启统计行打印</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.019</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-23 07:05:32</TableCell>
                  </TableRow>
                  <TableRow className="border-gray-200 hover:bg-gray-50">
                    <TableCell className="text-gray-700 text-center">50</TableCell>
                    <TableCell className="text-gray-700 text-center">188.189.0.13</TableCell>
                    <TableCell className="text-gray-700">数据提取：开始航班过程完载数据全过程处理</TableCell>
                    <TableCell className="text-gray-700 text-center">-</TableCell>
                    <TableCell className="text-gray-700 text-center">0.003</TableCell>
                    <TableCell className="text-gray-700 text-center">2025-12-23 07:05:32</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
