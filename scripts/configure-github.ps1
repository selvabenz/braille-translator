$ErrorActionPreference = 'Stop'
$repo = 'selvabenz/braille-translator'
$milestones = @(
  @{title='v0.1 Alpha';description='Browser translation, Word files, public deployment and prerelease'},
  @{title='v0.2 Validated engine';description='Current Liblouis and expert-reviewed language fixtures'},
  @{title='v0.3 Word add-in';description='Office task-pane integration tested on Word Windows and web'},
  @{title='v0.4 Bridge integration';description='Native local Bridge export with preserved verse metadata'},
  @{title='v1.0 Publishing';description='Embosser output, accessibility and offline production workflow'}
)
$existing = gh api "repos/$repo/milestones?state=all" | ConvertFrom-Json
if ($LASTEXITCODE -ne 0) { throw 'Could not read milestones' }
foreach ($milestone in $milestones) {
  if ($existing.title -notcontains $milestone.title) {
    gh api "repos/$repo/milestones" -f "title=$($milestone.title)" -f "description=$($milestone.description)" --jq .number
    if ($LASTEXITCODE -ne 0) { throw 'Milestone creation failed' }
  }
}
$allMilestones = gh api "repos/$repo/milestones?state=all" | ConvertFrom-Json
$mapping = @{1='v0.1 Alpha';2='v0.2 Validated engine';3='v0.2 Validated engine';4='v0.3 Word add-in';5='v0.4 Bridge integration';6='v1.0 Publishing';7='v0.2 Validated engine';8='v1.0 Publishing'}
foreach ($number in 1..8) {
  $target = $allMilestones | Where-Object title -EQ $mapping[$number]
  gh api "repos/$repo/issues/$number" -X PATCH -F "milestone=$($target.number)" --jq .html_url
  if ($LASTEXITCODE -ne 0) { throw 'Issue milestone update failed' }
  gh project item-add 6 --owner selvabenz --url "https://github.com/$repo/issues/$number" --format json
  if ($LASTEXITCODE -ne 0) { throw 'Project item creation failed' }
}
