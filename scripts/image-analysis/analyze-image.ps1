$imagePath = "C:\Users\Carlos\Documents\proyectos\VideoMaker1\public\images\ava.png"
$base64Image = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($imagePath))

# Call Ollama API directly
$body = @{
    model = "llava"
    prompt = "Describe esta imagen en español en una o dos frases cortas"
    images = @($base64Image)
    stream = $false
} | ConvertTo-Json -Depth 3

$response = Invoke-RestMethod -Uri "http://localhost:11434/api/generate" -Method Post -Body $body -ContentType "application/json" -TimeoutSec 120

Write-Host "=== DESCRIPCION DE LA IMAGEN ==="
Write-Host $response.response
