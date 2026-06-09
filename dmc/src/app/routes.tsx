import { createBrowserRouter, redirect } from "react-router";
import { MainLayout } from "./layout/MainLayout";
import Dashboard from "./pages/Dashboard";
import DataAccess from "./pages/DataAccess";
import DataAccessDetail from "./pages/DataAccessDetail";
import DataAccessUpload from "./pages/DataAccessUpload";
import DataParsing from "./pages/DataParsing";
import DataParsingParameters from "./pages/DataParsingParameters";
import DataRendering from "./pages/DataRendering";
import SystemManagement from "./pages/SystemManagement";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: MainLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: "data-access", Component: DataAccess },
      { path: "data-access/detail", Component: DataAccessDetail },
      { path: "data-access/upload", Component: DataAccessUpload },
      { path: "data-parsing", Component: DataParsing },
      { path: "data-parsing/parameters", Component: DataParsingParameters },
      { path: "data-rendering", Component: DataRendering },
      { path: "system-management", Component: SystemManagement },
      {
        path: "instrument-drive",
        loader: () => redirect("/data-rendering")
      },
    ],
  },
]);