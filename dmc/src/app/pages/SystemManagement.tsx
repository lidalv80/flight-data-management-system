import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Checkbox } from "../components/ui/checkbox";
import { UserPlus, Shield, Database, FileText, Download, Search, Edit, Trash2, Eye } from "lucide-react";
import { useState } from "react";

type UserStatus = "active" | "inactive";
type UserRole = "系统管理员" | "数据工程师" | "签派/分析用户" | "运维人员";

interface UserRow {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  email: string;
  status: UserStatus;
  lastLogin: string;
  allowedModules?: string[];
}

const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: "系统管理员", label: "系统管理员" },
  { value: "数据工程师", label: "数据工程师" },
  { value: "签派/分析用户", label: "签派/分析用户" },
  { value: "运维人员", label: "运维人员" },
];

const INITIAL_USERS: UserRow[] = [
  { id: 1, username: "admin", name: "管理员", role: "系统管理员", email: "admin@dmc.com", status: "active", lastLogin: "2026-03-17 14:32" },
  { id: 2, username: "de01", name: "数据工程师A", role: "数据工程师", email: "de01@dmc.com", status: "active", lastLogin: "2026-03-17 14:15" },
  { id: 3, username: "dispatch01", name: "分析用户A", role: "签派/分析用户", email: "dispatch01@dmc.com", status: "active", lastLogin: "2026-03-17 13:45" },
  { id: 4, username: "ops01", name: "运维A", role: "运维人员", email: "ops01@dmc.com", status: "inactive", lastLogin: "2026-03-16 18:20" },
];

type PermissionKey = "read" | "write" | "delete" | "admin";
interface PermissionRow {
  module: string;
  read: boolean;
  write: boolean;
  delete: boolean;
  admin: boolean;
}

const MODULES: string[] = ["航班动态", "DMC数据源接入", "数据可视化", "译码库管理", "个人中心"];

function buildPermissionsForRole(role: UserRole): PermissionRow[] {
  const base: PermissionRow[] = MODULES.map((m) => ({
    module: m,
    read: true,
    write: false,
    delete: false,
    admin: false,
  }));

  const allow = (module: string, perms: Partial<PermissionRow>) => {
    const idx = base.findIndex((x) => x.module === module);
    if (idx >= 0) base[idx] = { ...base[idx], ...perms };
  };

  // 简单的默认模板（后续可按真实权限模型细化）
  if (role === "系统管理员") {
    for (const m of MODULES) {
      allow(m, { read: true, write: true, delete: true, admin: true });
    }
  } else if (role === "数据工程师") {
    allow("航班动态", { read: true });
    allow("DMC数据源接入", { read: true, write: true, delete: true });
    allow("译码库管理", { read: true, write: true, delete: false });
    allow("数据可视化", { read: true });
    allow("个人中心", { read: true });
  } else if (role === "签派/分析用户") {
    allow("航班动态", { read: true });
    allow("数据可视化", { read: true });
    allow("个人中心", { read: true });
    // 其它模块默认无写删
  } else if (role === "运维人员") {
    allow("航班动态", { read: true });
    allow("DMC数据源接入", { read: true });
    allow("个人中心", { read: true });
  }

  return base;
}

const dataIsolation = [
  { project: "项目A - A320系列", users: 5, dataSize: "24.5 GB", lastAccess: "2026-03-17 14:30" },
  { project: "项目B - B737系列", users: 3, dataSize: "18.2 GB", lastAccess: "2026-03-17 12:15" },
  { project: "项目C - 测试环境", users: 2, dataSize: "5.8 GB", lastAccess: "2026-03-17 10:45" },
];

const systemLogs = [
  { time: "2026-03-17 14:32:15", type: "user", user: "admin", action: "登录系统", ip: "192.168.1.100", status: "success" },
  { time: "2026-03-17 14:30:42", type: "data", user: "tech01", action: "修改参数配置", ip: "192.168.1.105", status: "success" },
  { time: "2026-03-17 14:28:19", type: "access", user: "operator01", action: "查看DMC数据", ip: "192.168.1.110", status: "success" },
  { time: "2026-03-17 14:25:33", type: "system", user: "system", action: "数据自动备份", ip: "-", status: "success" },
  { time: "2026-03-17 14:20:08", type: "user", user: "viewer01", action: "尝试登录", ip: "192.168.1.120", status: "failed" },
];

const auditLogs = [
  { time: "2026-03-17 14:30:42", user: "tech01", operation: "更新", resource: "参数配置/LABEL-275", before: "Linear", after: "Polynomial" },
  { time: "2026-03-17 14:15:20", user: "admin", operation: "创建", resource: "用户/tech02", before: "-", after: "技术员" },
  { time: "2026-03-17 13:45:15", user: "operator01", operation: "删除", resource: "数据记录/DMC-20260316-089", before: "存在", after: "已删除" },
  { time: "2026-03-17 12:30:10", user: "admin", operation: "修改", resource: "权限/tech01", before: "查看", after: "编辑" },
];

export default function SystemManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [userList, setUserList] = useState<UserRow[]>(INITIAL_USERS);
  const [permissionRole, setPermissionRole] = useState<UserRole>("系统管理员");
  const [permissionsByRole, setPermissionsByRole] = useState<Record<UserRole, PermissionRow[]>>(() => ({
    系统管理员: buildPermissionsForRole("系统管理员"),
    数据工程师: buildPermissionsForRole("数据工程师"),
    "签派/分析用户": buildPermissionsForRole("签派/分析用户"),
    运维人员: buildPermissionsForRole("运维人员"),
  }));

  const [createOpen, setCreateOpen] = useState(false);
  const defaultAllowedByRole = (role: UserRole) =>
    (permissionsByRole[role] || []).filter((p) => p.read).map((p) => p.module);
  const [touchedAllowed, setTouchedAllowed] = useState(false);
  const [newUser, setNewUser] = useState<{
    username: string;
    name: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    allowedModules: string[];
  }>({
    username: "",
    name: "",
    email: "",
    role: "签派/分析用户",
    status: "active",
    allowedModules: [],
  });

  // 打开弹窗时根据默认角色初始化可查看页面
  const openCreateDialog = () => {
    const role = newUser.role || "签派/分析用户";
    setTouchedAllowed(false);
    setNewUser((p) => ({
      ...p,
      role,
      allowedModules: defaultAllowedByRole(role),
    }));
    setCreateOpen(true);
  };

  const filteredUsers = userList.filter((u) => {
    const q = searchTerm.trim().toLowerCase();
    if (q) {
      const hit =
        u.username.toLowerCase().includes(q) ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      if (!hit) return false;
    }
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
    return true;
  });

  const handleCreateUser = () => {
    const username = newUser.username.trim();
    const name = newUser.name.trim();
    const email = newUser.email.trim();
    if (!username || !name || !email) return;
    const exists = userList.some((u) => u.username.toLowerCase() === username.toLowerCase());
    if (exists) return;

    const now = new Date();
    const ts = now.toISOString().slice(0, 16).replace("T", " ");
    const nextId = Math.max(0, ...userList.map((u) => u.id)) + 1;
    setUserList((prev) => [
      {
        id: nextId,
        username,
        name,
        email,
        role: newUser.role,
        status: newUser.status,
        lastLogin: "-",
        allowedModules: [...newUser.allowedModules],
      },
      ...prev,
    ]);
    setCreateOpen(false);
    setTouchedAllowed(false);
    setNewUser({ username: "", name: "", email: "", role: "签派/分析用户", status: "active", allowedModules: [] });
    // ts 预留：后续可把创建操作写入审计日志
    void ts;
  };

  const permissionsForCurrentRole = permissionsByRole[permissionRole] || [];
  const updatePerm = (module: string, key: PermissionKey, value: boolean) => {
    setPermissionsByRole((prev) => ({
      ...prev,
      [permissionRole]: (prev[permissionRole] || []).map((p) =>
        p.module === module ? { ...p, [key]: value } : p
      ),
    }));
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="users">用户与权限</TabsTrigger>
          <TabsTrigger value="isolation">数据隔离</TabsTrigger>
          <TabsTrigger value="logs">运行日志</TabsTrigger>
          <TabsTrigger value="audit">审计日志</TabsTrigger>
        </TabsList>

        {/* Users and Permissions Tab */}
        <TabsContent value="users" className="space-y-4 mt-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold">用户管理</h3>
                <p className="text-sm text-gray-500 mt-1">用户身份认证与权限分级管理</p>
              </div>
              <Button onClick={openCreateDialog}>
                <UserPlus className="h-4 w-4 mr-2" />
                新增用户
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="p-4 bg-blue-50 border-blue-200">
                <p className="text-sm text-blue-600 mb-1">总用户数</p>
                <p className="text-2xl font-semibold text-blue-900">24</p>
              </Card>
              <Card className="p-4 bg-green-50 border-green-200">
                <p className="text-sm text-green-600 mb-1">活跃用户</p>
                <p className="text-2xl font-semibold text-green-900">18</p>
              </Card>
              <Card className="p-4 bg-orange-50 border-orange-200">
                <p className="text-sm text-orange-600 mb-1">停用用户</p>
                <p className="text-2xl font-semibold text-orange-900">6</p>
              </Card>
              <Card className="p-4 bg-purple-50 border-purple-200">
                <p className="text-sm text-purple-600 mb-1">在线用户</p>
                <p className="text-2xl font-semibold text-purple-900">12</p>
              </Card>
            </div>

            <div className="flex gap-4 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="搜索用户名、姓名、邮箱..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as any)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部角色</SelectItem>
                  {ROLE_OPTIONS.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>用户名</TableHead>
                    <TableHead>姓名</TableHead>
                    <TableHead>角色</TableHead>
                    <TableHead>邮箱</TableHead>
                    <TableHead>可查看页面</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>最后登录</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-semibold">{user.username}</TableCell>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{user.role}</Badge>
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {(user.allowedModules || defaultAllowedByRole(user.role)).join("、")}
                      </TableCell>
                      <TableCell>
                        {user.status === "active" ? (
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">启用</Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">停用</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">{user.lastLogin}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="查看该角色权限配置"
                            onClick={() => setPermissionRole(user.role)}
                          >
                            <Shield className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>新增用户</DialogTitle>
              </DialogHeader>

              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label>用户名</Label>
                  <Input
                    placeholder="例如：dispatch02"
                    value={newUser.username}
                    onChange={(e) => setNewUser((p) => ({ ...p, username: e.target.value }))}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>姓名</Label>
                  <Input
                    placeholder="例如：张三"
                    value={newUser.name}
                    onChange={(e) => setNewUser((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>邮箱</Label>
                  <Input
                    placeholder="例如：dispatch02@dmc.com"
                    value={newUser.email}
                    onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>角色</Label>
                  <Select
                    value={newUser.role}
                    onValueChange={(v) => {
                      const role = v as UserRole;
                      setNewUser((p) => ({
                        ...p,
                        role,
                        allowedModules: touchedAllowed ? p.allowedModules : defaultAllowedByRole(role),
                      }));
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLE_OPTIONS.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label>可查看页面</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setTouchedAllowed(false);
                        setNewUser((p) => ({ ...p, allowedModules: defaultAllowedByRole(p.role) }));
                      }}
                    >
                      按角色重置
                    </Button>
                  </div>
                  <div className="rounded-lg border p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {MODULES.map((m) => {
                      const checked = newUser.allowedModules.includes(m);
                      return (
                        <label key={m} className="flex items-center gap-2 text-sm select-none">
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(v) => {
                              setTouchedAllowed(true);
                              const on = Boolean(v);
                              setNewUser((p) => {
                                const set = new Set(p.allowedModules);
                                if (on) set.add(m);
                                else set.delete(m);
                                return { ...p, allowedModules: Array.from(set) };
                              });
                            }}
                          />
                          <span>{m}</span>
                        </label>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    默认值来自该角色的“查看”权限；你也可以在这里按需微调。
                  </p>
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium">账号状态</p>
                    <p className="text-sm text-muted-foreground">停用后将无法登录</p>
                  </div>
                  <Switch
                    checked={newUser.status === "active"}
                    onCheckedChange={(checked) =>
                      setNewUser((p) => ({ ...p, status: checked ? "active" : "inactive" }))
                    }
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateOpen(false)}>
                  取消
                </Button>
                <Button
                  onClick={handleCreateUser}
                  disabled={!newUser.username.trim() || !newUser.name.trim() || !newUser.email.trim()}
                >
                  创建
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Card className="p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Shield className="h-5 w-5" />
                权限配置
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">角色</span>
                <Select value={permissionRole} onValueChange={(v) => setPermissionRole(v as UserRole)}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>功能模块</TableHead>
                    <TableHead>查看</TableHead>
                    <TableHead>编辑</TableHead>
                    <TableHead>删除</TableHead>
                    <TableHead>管理</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {permissionsForCurrentRole.map((perm, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-semibold">{perm.module}</TableCell>
                      <TableCell>
                        <Switch checked={perm.read} onCheckedChange={(v) => updatePerm(perm.module, "read", Boolean(v))} />
                      </TableCell>
                      <TableCell>
                        <Switch checked={perm.write} onCheckedChange={(v) => updatePerm(perm.module, "write", Boolean(v))} />
                      </TableCell>
                      <TableCell>
                        <Switch checked={perm.delete} onCheckedChange={(v) => updatePerm(perm.module, "delete", Boolean(v))} />
                      </TableCell>
                      <TableCell>
                        <Switch checked={perm.admin} onCheckedChange={(v) => updatePerm(perm.module, "admin", Boolean(v))} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button
                variant="outline"
                onClick={() =>
                  setPermissionsByRole((prev) => ({
                    ...prev,
                    [permissionRole]: buildPermissionsForRole(permissionRole),
                  }))
                }
              >
                重置
              </Button>
              <Button onClick={() => alert(`已保存：${permissionRole} 权限配置（mock）`)}>保存权限配置</Button>
            </div>
          </Card>
        </TabsContent>

        {/* Data Isolation Tab */}
        <TabsContent value="isolation" className="space-y-4 mt-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold">数据隔离管理</h3>
                <p className="text-sm text-gray-500 mt-1">按项目或业务系统进行数据访问隔离</p>
              </div>
              <Button>
                <Database className="h-4 w-4 mr-2" />
                新建隔离空间
              </Button>
            </div>

            <div className="space-y-4">
              {dataIsolation.map((project, index) => (
                <Card key={index} className="p-6 border-l-4 border-l-blue-500">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-lg">{project.project}</h4>
                      <p className="text-sm text-gray-500 mt-1">最后访问: {project.lastAccess}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        查看详情
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-2" />
                        编辑
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="p-4 bg-blue-50 border-blue-200">
                      <p className="text-sm text-blue-600 mb-1">授权用户数</p>
                      <p className="text-2xl font-semibold text-blue-900">{project.users}</p>
                    </Card>
                    <Card className="p-4 bg-green-50 border-green-200">
                      <p className="text-sm text-green-600 mb-1">数据存储量</p>
                      <p className="text-2xl font-semibold text-green-900">{project.dataSize}</p>
                    </Card>
                    <Card className="p-4 bg-purple-50 border-purple-200">
                      <p className="text-sm text-purple-600 mb-1">访问权限</p>
                      <p className="text-lg font-semibold text-purple-900">读写</p>
                    </Card>
                  </div>
                </Card>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">数据访问控制策略</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold">用户级别隔离</p>
                  <p className="text-sm text-gray-600 mt-1">不同用户只能访问被授权的数据集</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold">项目级别隔离</p>
                  <p className="text-sm text-gray-600 mt-1">按项目划分数据空间，项目间数据完全隔离</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold">业务系统隔离</p>
                  <p className="text-sm text-gray-600 mt-1">不同业务系统的数据相互独立</p>
                </div>
                <Switch defaultChecked />
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* System Logs Tab */}
        <TabsContent value="logs" className="space-y-4 mt-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold">系统运行日志</h3>
                <p className="text-sm text-gray-500 mt-1">记录用户操作、数据访问、系统运行和异常信息</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  导出日志
                </Button>
                <Select defaultValue="all">
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部类型</SelectItem>
                    <SelectItem value="user">用户操作</SelectItem>
                    <SelectItem value="data">数据访问</SelectItem>
                    <SelectItem value="system">系统运行</SelectItem>
                    <SelectItem value="error">异常日志</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="p-4 bg-blue-50 border-blue-200">
                <p className="text-sm text-blue-600 mb-1">今日日志数</p>
                <p className="text-2xl font-semibold text-blue-900">1,248</p>
              </Card>
              <Card className="p-4 bg-green-50 border-green-200">
                <p className="text-sm text-green-600 mb-1">用户操作</p>
                <p className="text-2xl font-semibold text-green-900">456</p>
              </Card>
              <Card className="p-4 bg-orange-50 border-orange-200">
                <p className="text-sm text-orange-600 mb-1">数据访问</p>
                <p className="text-2xl font-semibold text-orange-900">678</p>
              </Card>
              <Card className="p-4 bg-red-50 border-red-200">
                <p className="text-sm text-red-600 mb-1">异常记录</p>
                <p className="text-2xl font-semibold text-red-900">3</p>
              </Card>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>时间</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>用户</TableHead>
                    <TableHead>操作</TableHead>
                    <TableHead>IP地址</TableHead>
                    <TableHead>状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {systemLogs.map((log, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-mono text-sm">{log.time}</TableCell>
                      <TableCell>
                        {log.type === "user" && <Badge variant="outline">用户</Badge>}
                        {log.type === "data" && <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">数据</Badge>}
                        {log.type === "access" && <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100">访问</Badge>}
                        {log.type === "system" && <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">系统</Badge>}
                      </TableCell>
                      <TableCell className="font-semibold">{log.user}</TableCell>
                      <TableCell>{log.action}</TableCell>
                      <TableCell className="font-mono text-sm">{log.ip}</TableCell>
                      <TableCell>
                        {log.status === "success" ? (
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">成功</Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-700 hover:bg-red-100">失败</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* Audit Logs Tab */}
        <TabsContent value="audit" className="space-y-4 mt-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold">用户行为审计</h3>
                <p className="text-sm text-gray-500 mt-1">详细记录用户对数据的修改操作，支持审计和追溯</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  导出审计报告
                </Button>
              </div>
            </div>

            <div className="flex gap-4 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input placeholder="搜索用户、操作、资源..." className="pl-10" />
              </div>
              <Select defaultValue="all">
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部操作</SelectItem>
                  <SelectItem value="create">创建</SelectItem>
                  <SelectItem value="update">更新</SelectItem>
                  <SelectItem value="delete">删除</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>时间</TableHead>
                    <TableHead>用户</TableHead>
                    <TableHead>操作类型</TableHead>
                    <TableHead>资源</TableHead>
                    <TableHead>修改前</TableHead>
                    <TableHead>修改后</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLogs.map((log, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-mono text-sm">{log.time}</TableCell>
                      <TableCell className="font-semibold">{log.user}</TableCell>
                      <TableCell>
                        {log.operation === "创建" && <Badge className="bg-green-100 text-green-700 hover:bg-green-100">创建</Badge>}
                        {log.operation === "更新" && <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">更新</Badge>}
                        {log.operation === "删除" && <Badge className="bg-red-100 text-red-700 hover:bg-red-100">删除</Badge>}
                        {log.operation === "修改" && <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100">修改</Badge>}
                      </TableCell>
                      <TableCell className="font-mono text-sm">{log.resource}</TableCell>
                      <TableCell className="text-gray-600">{log.before}</TableCell>
                      <TableCell className="font-semibold text-blue-600">{log.after}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          <Card className="p-6 bg-blue-50 border-blue-200">
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-semibold text-blue-900 mb-1">审计日志说明</h4>
                <p className="text-sm text-blue-700">
                  系统自动记录所有用户对数据的修改操作，包括创建、更新和删除。审计日志保留180天，
                  支持按用户、操作类型、时间范围等条件查询和导出。所有审计记录不可篡改，确保数据追溯的完整性和可靠性。
                </p>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
