-- 将“图示X：……”这样的段落标为 Word Caption 样式，并居中（由 reference.docx 控制）
-- 同时可选：把“此处插入图片”也居中（不强制套 Caption）

local function is_figure_caption(text)
  return text:match("^图示%d+：")
end

local function is_image_placeholder(text)
  return text:match("^此处插入图片%s*$")
end

function Para(el)
  local t = pandoc.utils.stringify(el)
  if is_figure_caption(t) then
    -- 依赖 reference.custom.docx 的 Caption 样式（已设置为居中）
    return pandoc.Para(el.content, pandoc.Attr("", {}, { ["custom-style"] = "Caption" }))
  end

  if is_image_placeholder(t) then
    -- 仅做居中提示，更接近 Word 占位习惯；不套用 Caption
    return pandoc.Para(el.content, pandoc.Attr("", {}, { ["custom-style"] = "Centered" }))
  end

  return el
end

