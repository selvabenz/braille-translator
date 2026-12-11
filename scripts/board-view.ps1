$request = @{query='mutation { updateProjectV2View(input:{viewId:"PVTV_lAHOBz6Tgc4Bvc7OzgM9eHY",name:"Delivery board",layout:BOARD_LAYOUT}) { projectV2View { id name layout } } }'}
$request | ConvertTo-Json -Depth 5 | Set-Content -Encoding ascii test-results/project-query.json
gh api graphql --input test-results/project-query.json
