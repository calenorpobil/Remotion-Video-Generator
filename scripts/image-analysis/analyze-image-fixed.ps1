# Script para analizar imágenes con LLaVA via Ollama
# Uso: powershell -ExecutionPolicy Bypass -File analyze-image-fixed.ps1

param(
    [string]$ImagePath = "C:\Users\Carlos\Documents\proyectos\VideoMaker1\public\images\ava.png",
    [string]$Prompt = "Describe esta imagen en español"
)

# Convertir imagen a base64
$base64Image = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($ImagePath))

# Crear el JSON payload manualmente
$jsonPayload = @"
{
  "model": "moondream",
  "prompt": "$Prompt",
  "images": ["$base64Image"],
  "stream": false
}
"@

# Llamar a la API de Ollama
try {
    $response = Invoke-RestMethod -Uri "http://localhost:11434/api/generate" `
        -Method Post `
        -Body $jsonPayload `
        -ContentType "application/json" `
        -TimeoutSec 180

    Write-Host "=== ANALISIS DE IMAGEN ==="
    Write-Host "Imagen: $ImagePath"
    Write-Host "---"
    Write-Host $response.response
    Write-Host "---"
    Write-Host "Modelo: $($response.model)"
} catch {
    Write-Host "ERROR: $_"
    Write-Host "Detalles: $($_.Exception.Message)"
}
