local M = {}

local STRIPE = 'RenderMarkdownTableStripe'

local table_query

local function cell_mark(line, start_col, end_col)
  return {
    conceal = false,
    start_row = line,
    start_col = start_col,
    opts = { end_col = end_col, hl_group = STRIPE },
  }
end

local function border_mark(line, col)
  return {
    conceal = false,
    start_row = line,
    start_col = col,
    opts = {
      priority = 5000,
      virt_text = { { '│', { 'RenderMarkdownTableRow', STRIPE } } },
      virt_text_pos = 'overlay',
    },
  }
end

local function stripe_row(marks, row)
  local line, start_col, _, end_col = row:range()
  table.insert(marks, cell_mark(line, start_col, end_col))
  for child in row:iter_children() do
    if child:type() == '|' then
      local _, col = child:range()
      table.insert(marks, border_mark(line, col))
    end
  end
end

local function is_striped(renderer, row)
  for index, candidate in ipairs(renderer.data.rows) do
    if candidate == row then
      local data_row = index - 1
      return data_row > 0 and data_row % 2 == 0
    end
  end
  return false
end

local function striped_shift(renderer, node, side, amount)
  local Table = getmetatable(renderer).__index
  if amount <= 0 then
    return Table.shift(renderer, node, side, amount)
  end
  renderer.marks:add(renderer.config, true, node.start_row, side == 'left' and node.start_col or node.end_col, {
    priority = 0,
    virt_text = renderer:line():pad(amount, STRIPE):get(),
    virt_text_pos = 'inline',
  })
end

local function add_stripe(lines)
  for _, line in ipairs(lines) do
    for _, chunk in ipairs(line) do
      chunk[2] = vim.iter({ chunk[2] or {}, STRIPE }):flatten():totable()
    end
  end
  return lines
end

local function paint_plugin_padding()
  local Table = require('render-markdown.render.markdown.table')
  local render_row, render_wrapped_row = Table.row, Table.wrapped_row

  function Table:row(row)
    self.shift = is_striped(self, row) and striped_shift or nil
    render_row(self, row)
    self.shift = nil
  end

  function Table:wrapped_row(row)
    local lines = render_wrapped_row(self, row)
    return is_striped(self, row) and add_stripe(lines) or lines
  end
end

function M.setup()
  vim.api.nvim_set_hl(0, STRIPE, { bg = '#454f66' })
  paint_plugin_padding()
end

function M.parse(ctx)
  table_query = table_query or vim.treesitter.query.parse('markdown', '(pipe_table) @table')
  local marks = {}
  for _, node in table_query:iter_captures(ctx.root, ctx.buf) do
    local data_row = 0
    for row in node:iter_children() do
      if row:type() == 'pipe_table_row' then
        data_row = data_row + 1
        if data_row % 2 == 0 then
          stripe_row(marks, row)
        end
      end
    end
  end
  return marks
end

return M
