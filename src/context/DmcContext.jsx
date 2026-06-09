import React, { createContext, useContext, useMemo, useState } from "react";
import { getInitialAcquisitionData } from "../data/mockDataAcquisition";
import { decodingLibraryData, matchingRulesData } from "../data/mockDataParsing";
import { buildDefaultParameterRows } from "../data/dmcParametersSeed";

const DmcContext = createContext(null);

function mapAcquisitionRecordToDmcRow(r) {
  return {
    id: r.id,
    airline: r.airline,
    aircraftType: r.model,
    registration: r.regNo,
    flightNumber: r.flightNo,
    departureAirport: (r.route || "").split("-")[0] || "",
    arrivalAirport: (r.route || "").split("-")[1] || "",
    flightType: r.flightType,
    flightTime: `${r.flightDate} 00:00:00`,
    fileName: r.fileName,
    fileType: r.type || "DMC",
    fileSize: typeof r.size === "string" ? r.size : String(r.size ?? ""),
    segments: r.segments ?? 1,
    processingProgress: 100,
    processingStatus: "已完成",
    uploadTime: r.uploadTimePek,
    __raw: r,
  };
}

function mapLibraryItemToDmcLibrary(item) {
  return {
    id: item.id,
    libraryName: item.decodeVersion || `库-${item.id}`,
    version: item.decodeVersion || "",
    aircraftType: item.aircraftType || "A320",
    engineType: item.engineType || "",
    referenceVersion: item.refVersion || "-",
    wordSize: item.word ? `${item.word}字` : "-",
    parameterCount: 0,
    lastUpdated: item.createTime || "",
    lastModifiedBy: item.lastModifier || "",
    status: "未启用",
    description: "",
    aircraftNumbers: item.aircraftNo ? [item.aircraftNo] : [],
    zipRules: [],
    __raw: item,
  };
}

function mapRuleItemToDmcLibrary(item) {
  // 复用同一个结构，便于 DataParsing 复用一套表格逻辑
  return {
    id: 1000 + item.id,
    libraryName: item.decodeVersion || `规则-${item.id}`,
    version: item.decodeVersion || "",
    aircraftType: item.aircraftType || "A320",
    engineType: item.engineType || "",
    referenceVersion: "-",
    wordSize: "-",
    parameterCount: 0,
    lastUpdated: item.createTime || "",
    lastModifiedBy: "",
    status: "未启用",
    description: `dataFile=${item.dataFile || "-"}; packageRule=${item.packageRule || "-"}`,
    aircraftNumbers: item.aircraftNo ? [item.aircraftNo] : [],
    zipRules: item.packageRule ? [item.packageRule] : [],
    __raw: item,
  };
}

export function DmcProvider({ children }) {
  const [acquisitionRows, setAcquisitionRows] = useState(() =>
    getInitialAcquisitionData().map(mapAcquisitionRecordToDmcRow)
  );

  const [decodingLibraries, setDecodingLibraries] = useState(() =>
    decodingLibraryData.map(mapLibraryItemToDmcLibrary)
  );
  const [matchingRules, setMatchingRules] = useState(() =>
    matchingRulesData.map(mapRuleItemToDmcLibrary)
  );

  // 参数表：按库/规则 id 维护独立参数集合
  const [parametersByLibraryId, setParametersByLibraryId] = useState(() => {
    const byId = {};
    for (const lib of decodingLibraryData) {
      byId[lib.id] = buildDefaultParameterRows(120);
    }
    for (const rule of matchingRulesData) {
      byId[1000 + rule.id] = buildDefaultParameterRows(120);
    }
    return byId;
  });

  const value = useMemo(
    () => ({
      acquisitionRows,
      setAcquisitionRows,
      decodingLibraries,
      setDecodingLibraries,
      matchingRules,
      setMatchingRules,
      parametersByLibraryId,
      setParametersByLibraryId,
    }),
    [acquisitionRows, decodingLibraries, matchingRules, parametersByLibraryId]
  );

  return <DmcContext.Provider value={value}>{children}</DmcContext.Provider>;
}

export function useDmc() {
  const ctx = useContext(DmcContext);
  if (!ctx) throw new Error("useDmc must be used within DmcProvider");
  return ctx;
}

