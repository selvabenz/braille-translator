$ErrorActionPreference = 'Stop'
$project = gh project view 6 --owner selvabenz --format json | ConvertFrom-Json
$fields = gh project field-list 6 --owner selvabenz --format json | ConvertFrom-Json
$statusField = $fields.fields | Where-Object name -EQ 'Status'
$items = gh project item-list 6 --owner selvabenz --format json | ConvertFrom-Json
foreach ($item in $items.items) {
  $stateName = if ($item.content.number -eq 1) { 'In Progress' } else { 'Todo' }
  $option = $statusField.options | Where-Object name -EQ $stateName
  gh project item-edit --id $item.id --project-id $project.id --field-id $statusField.id --single-select-option-id $option.id
  if ($LASTEXITCODE -ne 0) { throw 'Could not update project status' }
}
$request = @{query='query { user(login:"selvabenz") { projectV2(number:6) { views(first:10) { nodes { id name layout } } } } }'}
New-Item -ItemType Directory -Force test-results | Out-Null
$request | ConvertTo-Json -Depth 5 | Set-Content -Encoding ascii test-results/project-query.json
gh api graphql --input test-results/project-query.json
