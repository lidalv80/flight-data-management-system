-- Pandoc Lua filter: force DOCX table style + autofit-friendly defaults.
-- Usage:
--   pandoc input.md -o out.docx --reference-doc pandoc/reference.docx -M tablestyle:TableGrid -L pandoc/table-docx.lua
--
-- Notes:
-- - Requires Pandoc with DOCX table `custom-style` support (Pandoc 3.4+; this repo uses 3.1.13+).
-- - Style id must exist in the output/reference DOCX. We default to Word built-in table style id **TableGrid** ("Table Grid").

local function table_style_from_meta(meta)
  local v = meta and meta["tablestyle"]
  if type(v) == "table" and v.t == "MetaString" then
    return v.text
  elseif type(v) == "table" and v.t == "MetaInlines" then
    return pandoc.utils.stringify(v)
  end
  return "TableGrid"
end

local chosen_style = nil

function Meta(meta)
  chosen_style = table_style_from_meta(meta)
  return meta
end

function Table(tbl)
  chosen_style = chosen_style or "TableGrid"

  tbl.attr = tbl.attr or { classes = {}, attributes = {}, identifier = "" }
  tbl.attr.attributes = tbl.attr.attributes or {}
  -- Do not override if author already set a custom table style explicitly.
  if tbl.attr.attributes["custom-style"] == nil or tbl.attr.attributes["custom-style"] == "" then
    tbl.attr.attributes["custom-style"] = chosen_style
  end

  return tbl
end
