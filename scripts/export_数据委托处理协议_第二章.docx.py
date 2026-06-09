from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Pt


def _set_cn_font(run, font_name: str = "宋体", size_pt: int | None = 11) -> None:
    rfonts = run._element.rPr.rFonts
    rfonts.set(qn("w:ascii"), font_name)
    rfonts.set(qn("w:hAnsi"), font_name)
    rfonts.set(qn("w:eastAsia"), font_name)
    rfonts.set(qn("w:cs"), font_name)
    if size_pt is not None:
        run.font.size = Pt(size_pt)


def _add_heading(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.bold = True
    _set_cn_font(run, "黑体", 16)


def _add_section_title(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = True
    _set_cn_font(run, "黑体", 12)


def _add_body_lines(doc: Document, lines: list[str]) -> None:
    for line in lines:
        p = doc.add_paragraph()
        run = p.add_run(line)
        _set_cn_font(run, "宋体", 11)


def _add_kv_table(doc: Document, title: str, rows: list[tuple[str, str]]) -> None:
    _add_section_title(doc, title)
    table = doc.add_table(rows=1, cols=3)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    hdr[0].text = "序号"
    hdr[1].text = "信息类型"
    hdr[2].text = "说明/示例"
    for i, (k, v) in enumerate(rows, start=1):
        r = table.add_row().cells
        r[0].text = str(i)
        r[1].text = k
        r[2].text = v
    doc.add_paragraph()


def main() -> None:
    out_dir = Path(r"c:\Users\Lida\ASL\06-开发\飞行数据运行管理系统\doc\需求文档")
    out_path = out_dir / "《数据委托处理协议》第二章（表格版）.docx"

    doc = Document()

    _add_heading(doc, "数据委托处理协议（第二章：表格版）")
    _add_body_lines(
        doc,
        [
            "说明：本文件根据《数据委托处理协议》第二章内容整理。",
            "其中 1.1 与 1.2 以表格呈现，1.3 与 1.4 以正文呈现。",
            "",
            "二、数据委托处理基本信息",
            "1. 甲方为本协议之目的委托乙方处理数据，乙方应严格按照本协议开展数据处理行为：",
        ],
    )

    personal_rows = [
        (
            "账号与身份信息",
            "用户账号（用户名/账号 ID）、角色（如系统管理员/业务用户）、模块授权信息（moduleIds）、登录状态信息（如会话标识、token 载荷中用户标识）。",
        ),
        (
            "操作与审计日志信息",
            "操作者账号/姓名（如有）、操作时间、操作对象与结果（成功/失败及原因）、来源 IP、终端标识（如浏览器/客户端信息）、必要的请求标识（request_id/job_id/record_id）。",
        ),
        (
            "联系方式与对接信息（如配置）",
            "联系人姓名、电话、邮箱（仅用于系统通知、告警与运维联络）。",
        ),
        (
            "运行维护过程中可能产生的个人信息",
            "工单/投诉/询问记录中包含的个人信息（如有）。",
        ),
    ]
    _add_kv_table(doc, "1.1 个人信息数据类型", personal_rows)
    _add_body_lines(
        doc,
        [
            "注：机载系统信息原则上不以识别自然人为目的；如在特定业务场景中机载数据、航班数据与其他数据结合后可能识别到自然人，双方应按适用数据保护法律对其进行个人信息/敏感个人信息识别与相应保护。",
            "",
        ],
    )

    other_rows = [
        (
            "机载系统信息",
            "DMC（显示管理计算机）等机载系统在运行过程中产生、采集或存储的信息，包括但不限于原始文件/报文、解析参数、状态量、离散量、联锁量、质量标记、采样与时间戳信息。",
        ),
        (
            "航班与航段业务信息",
            "航班号、航班日期、机号、机型、起降机场、航班状态（已执行等）、航段切分信息、是否有解析数据等用于检索/联动展示的信息。",
        ),
        (
            "接入与解析任务信息",
            "接入记录（上传/在线会话）的元数据（文件名、大小、校验和/摘要、接入方式、接入时间、处理状态、失败原因等）、解析任务（job_id、规则版本、起止时间、进度、耗时、重试次数、错误码与失败原因等）。",
        ),
        (
            "译码库/规则与参数配置数据",
            "译码库/规则版本信息（名称、版本、启用状态、适配机号范围、文件规则、参照版本、说明等）、参数定义信息（参数编码、LABEL、SDI、位域、类型、单位、换算规则等）。",
        ),
        (
            "对外接口交互数据",
            "为向上级系统（如空地一体化智慧指挥系统）提供查询/订阅/推送服务所产生的接口请求与响应数据（含必要的调用日志）。",
        ),
    ]
    _add_kv_table(doc, "1.2 其他信息数据类型", other_rows)

    _add_section_title(doc, "1.3 委托目的：")
    _add_body_lines(
        doc,
        [
            "为实现《主协议》项下“DMC 数据源处理与应用系统”相关服务目标，乙方受托开展必要的数据接入、存储、译码解析、数据治理与对外服务工作，包括但不限于：",
            "（1）完成 DMC 数据（离线文件/在线接入）的接入与校验，生成接入记录并进行状态监控；",
            "（2）依据甲方确认/配置的译码库、规则版本与参数库，对机载系统信息进行译码解析，形成可查询的结构化结果（如参数时间序列、SD 仪表驱动数据等）；",
            "（3）向甲方用户提供航班动态检索、数据可视化（曲线/明细/回放）、SD 仪表还原与联查等系统功能；",
            "（4）向上级业务系统提供标准化查询/订阅/推送接口服务；",
            "（5）提供必要的运行维护能力（告警、备份与恢复、日志审计与导出留痕等），以满足甲方对稳定性、可追溯性与合规审计的要求。",
            "",
        ],
    )

    _add_section_title(doc, "1.4 处理方式：")
    _add_body_lines(
        doc,
        [
            "乙方仅在实现上述委托目的所必需的范围内处理数据，并遵循最小必要、目的限定与访问控制原则。处理方式包括但不限于：",
            "（1）接收与采集：通过接口订阅/推送或由甲方用户上传等方式接收 DMC 数据；",
            "（2）校验与预处理：对文件类型/大小/完整性/合法性等进行校验，对异常数据进行隔离并记录失败原因；",
            "（3）存储与备份：将原始数据与解析结果按甲方要求存储于约定的存储介质/环境中，并按约定策略备份（如每日增量、每周全量）；",
            "（4）解析与转换：按甲方生效的规则版本进行译码解析与参数换算，生成衍生数据（如参数时间序列、SD 状态数据）；",
            "（5）查询与展示：在甲方授权范围内为甲方用户提供检索、查询、可视化展示与回放联动；",
            "（6）导出与交付（如主协议约定）：按权限控制提供数据/日志导出能力，导出应纳入审计并记录导出条件、条数与结果；",
            "（7）传输与接口服务：按主协议约定为甲方或其指定系统提供数据查询/订阅/推送；传输过程中采用加密等措施保护数据；",
            "（8）删除与销毁：在委托期限届满或甲方提出返还/删除要求时，按本协议第三章第 8 款及甲方指示执行删除、销毁或封存。",
        ],
    )

    doc.save(out_path)
    print(str(out_path))


if __name__ == "__main__":
    main()

