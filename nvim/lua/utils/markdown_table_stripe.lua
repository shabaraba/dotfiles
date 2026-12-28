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

function M.define_highlight()
  vim.api.nvim_set_hl(0, STRIPE, { bg = '#2a2f3a' })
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
