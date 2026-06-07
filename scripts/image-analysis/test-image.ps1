$imagePath = "C:\Users\Carlos\Documents\proyectos\VideoMaker1\public\images\ava.png"
$base64 = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($imagePath))

$body = @{
    model = "llava"
    prompt = "Describe esta imagen en español"
    images = @($base64)
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:11434/api/generate" -Method Post -Body $body -ContentType "application/json"

Write-Output $response.response
