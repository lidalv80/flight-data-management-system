import arinc429Params from "./arinc429Params.json";

function flattenArinc429Params() {
  const rows = [];
  for (const inst of arinc429Params?.instruments ?? []) {
    for (const p of inst?.params ?? []) {
      if (!p?.paramEn && !p?.paramCn) continue;
      rows.push({
        paramEn: p.paramEn ?? "",
        paramCn: p.paramCn ?? "",
        groupName: inst?.name ?? "",
      });
    }
  }
  return rows;
}

const DEFAULT_ROW = {
  序号: "",
  参数名称: "",
  单位: "-",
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
};

/**
 * 为参数页生成“可编辑的表格行”初始数据。
 * 约束：仍然基于现有系统数据（arinc429Params.json），其余字段给默认值。
 */
export function buildDefaultParameterRows(limit = 200) {
  const flat = flattenArinc429Params().slice(0, limit);
  return flat.map((p, idx) => ({
    ...DEFAULT_ROW,
    /** 列表增删改依赖稳定 id；未设置时删除会把 undefined 当作目标 id 从而清空整表 */
    id: idx + 1,
    序号: String(idx + 1),
    参数名称: p.paramEn || p.paramCn || `PARAM_${idx + 1}`,
    参数描述: p.paramCn ? `${p.groupName ? `[${p.groupName}] ` : ""}${p.paramCn}` : p.groupName || "",
    displayConfigs: [],
    displayCharacters: [],
  }));
}

